const BREAK_TYPES = {
  eye: {
    name: 'Eye Break',
    icon: '👁️',
    defaultInterval: 20,
    description: 'Look away from the screen, 20 feet away for 20 seconds.'
  },
  water: {
    name: 'Water Break',
    icon: '💧',
    defaultInterval: 60,
    description: 'Grab water and take a few sips. Staying hydrated keeps you sharp.'
  },
  walk: {
    name: 'Walk Break',
    icon: '🚶',
    defaultInterval: 60,
    description: 'Stand up and stretch your legs. A short walk resets body and mind.'
  },
  posture: {
    name: 'Posture Check',
    icon: '🧘',
    defaultInterval: 30,
    description: 'Pause and realign your posture. Small corrections can prevent neck and back pain.'
  },
  hand: {
    name: 'Hand & Wrist Break',
    icon: '✋',
    defaultInterval: 30,
    description: 'Flex your wrists and spread your fingers. Keep those hands happy and healthy.'
  },
  mental: {
    name: 'Mental Reset',
    icon: '🧠',
    defaultInterval: 90,
    description: 'Close your eyes for a minute. Give your brain a quick refresh.'
  },
  breathing: {
    name: 'Deep Breathing',
    icon: '🌬️',
    defaultInterval: 60,
    description: 'Take a minute to breathe deeply. Inhale calm, exhale tension.'
  }
};

const DEFAULT_SETTINGS = {
  theme: 'light',
  autoPauseIdle: true,
  idleDetectionSeconds: 300,
  workSchedule: {
    enabled: false,
    start: '09:00',
    end: '18:00'
  }
};

function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const match = timeStr.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return null;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

function isWithinWorkSchedule(workSchedule, now = new Date()) {
  if (!workSchedule || !workSchedule.enabled) return true;
  const startMin = parseTimeToMinutes(workSchedule.start);
  const endMin = parseTimeToMinutes(workSchedule.end);
  if (startMin === null || endMin === null || startMin === endMin) return true;

  const currentMin = now.getHours() * 60 + now.getMinutes();
  if (startMin < endMin) {
    return currentMin >= startMin && currentMin < endMin;
  }
  // Overnight schedule (e.g. 22:00 to 06:00)
  return currentMin >= startMin || currentMin < endMin;
}

function getNextWorkWindowStart(workSchedule, now = new Date()) {
  const startMin = parseTimeToMinutes(workSchedule?.start);
  if (startMin === null) return now.getTime();
  const candidate = new Date(now.getTime());
  candidate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate.getTime();
}

async function getSettings() {
  const stored = await chrome.storage.local.get('settings');
  const raw = stored.settings || {};
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    workSchedule: {
      ...DEFAULT_SETTINGS.workSchedule,
      ...(raw.workSchedule || {})
    }
  };
}

async function getDailyStats(now = new Date()) {
  const today = getTodayKey(now);
  const stored = await chrome.storage.local.get('dailyStats');
  if (stored.dailyStats && stored.dailyStats.date === today) {
    return stored.dailyStats;
  }
  return { date: today, count: 0 };
}

async function incrementDailyStats(now = new Date()) {
  const stats = await getDailyStats(now);
  const updated = { date: stats.date, count: stats.count + 1 };
  await chrome.storage.local.set({ dailyStats: updated });
  return updated;
}

async function clearNotificationsForBreak(breakType) {
  if (!chrome.notifications?.getAll) return;
  await new Promise((resolve) => {
    chrome.notifications.getAll((notifications) => {
      if (notifications) {
        const prefix = `notification-${breakType}-`;
        Object.keys(notifications).forEach((id) => {
          if (id.startsWith(prefix)) {
            chrome.notifications.clear(id);
          }
        });
      }
      resolve();
    });
  });
}

// Initialize storage with defaults (all disabled) and restore alarms
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(['breaks', 'settings', 'dailyStats']);
  const initialBreaks = existing.breaks || {};

  // Add any missing break types (handles updates for existing users)
  Object.keys(BREAK_TYPES).forEach(key => {
    if (!initialBreaks[key]) {
      initialBreaks[key] = {
        enabled: false,
        interval: BREAK_TYPES[key].defaultInterval,
        status: 'paused',
        snoozeUntil: null,
        lastTriggered: null,
        waitingSince: null
      };
    }
  });

  const mergedSettings = {
    ...DEFAULT_SETTINGS,
    ...(existing.settings || {}),
    workSchedule: {
      ...DEFAULT_SETTINGS.workSchedule,
      ...(existing.settings?.workSchedule || {})
    }
  };

  const today = getTodayKey();
  const dailyStats = existing.dailyStats?.date === today
    ? existing.dailyStats
    : { date: today, count: 0 };

  await chrome.storage.local.set({
    breaks: initialBreaks,
    masterInterval: null,
    settings: mergedSettings,
    dailyStats,
    idlePausedBreaks: []
  });

  if (chrome.idle?.setDetectionInterval) {
    chrome.idle.setDetectionInterval(mergedSettings.idleDetectionSeconds);
  }

  await restoreAlarms();
});

// Alarm names follow pattern: "break-{type}"
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name.startsWith('break-')) {
    const breakType = alarm.name.replace('break-', '');
    await handleBreakTrigger(breakType);
  } else if (alarm.name.startsWith('snooze-')) {
    const breakType = alarm.name.replace('snooze-', '');
    await handleSnoozeEnd(breakType);
  }
});

// Track in-flight triggers to prevent duplicate notifications when alarm & catch-up overlap
const triggerInProgress = new Set();

function createBreakNotification(breakType, notificationId) {
  return new Promise((resolve) => {
    const baseOptions = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('src/icons/icon128.png'),
      title: `${BREAK_TYPES[breakType].name}`,
      message: BREAK_TYPES[breakType].description,
      priority: 2
    };

    try {
      chrome.notifications.create(notificationId, {
        ...baseOptions,
        requireInteraction: true,
        buttons: [
          { title: 'Done' },
          { title: 'Snooze 5m' }
        ]
      }, (createdId) => {
        if (chrome.runtime.lastError) {
          console.error(`Notification error for ${breakType}:`, chrome.runtime.lastError.message);
          // Fallback without buttons/requireInteraction if platform rejects them
          chrome.notifications.create(`${notificationId}-fallback`, baseOptions, () => {
            resolve(false);
          });
          return;
        }
        resolve(Boolean(createdId));
      });
    } catch (error) {
      console.error(`Failed to create notification for ${breakType}:`, error);
      resolve(false);
    }
  });
}

function getNotificationPermissionLevel() {
  if (!chrome.notifications?.getPermissionLevel) {
    return Promise.resolve('granted');
  }
  return new Promise((resolve) => {
    chrome.notifications.getPermissionLevel((level) => {
      resolve(level || 'granted');
    });
  });
}

async function handleBreakTrigger(breakType, now = new Date()) {
  if (triggerInProgress.has(breakType)) return;
  triggerInProgress.add(breakType);

  try {
    const data = await chrome.storage.local.get('breaks');
    const breakData = data.breaks?.[breakType];
    
    if (!breakData || !breakData.enabled || breakData.status === 'paused' || breakData.status === 'waiting') {
      return;
    }

    // Respect Quiet Hours / Work Schedule: silently reschedule for next work window
    const settings = await getSettings();
    if (!isWithinWorkSchedule(settings.workSchedule, now)) {
      const nextStart = getNextWorkWindowStart(settings.workSchedule, now);
      const nextFireAt = nextStart + (breakData.interval * 60 * 1000);
      breakData.status = 'active';
      breakData.snoozeUntil = null;
      breakData.waitingSince = null;
      breakData.pausedRemainingMs = null;
      breakData.pausedAt = null;
      breakData.lastTriggered = nextStart;
      await chrome.storage.local.set({ breaks: data.breaks });

      await chrome.alarms.clear(`break-${breakType}`);
      await chrome.alarms.clear(`snooze-${breakType}`);
      await chrome.alarms.create(`break-${breakType}`, { when: nextFireAt });
      await updateBadge(data.breaks);
      return;
    }
    
    // Set waiting state - timer will NOT auto-restart
    breakData.status = 'waiting';
    breakData.waitingSince = now.getTime();
    breakData.snoozeUntil = null;
    breakData.pausedRemainingMs = null;
    breakData.pausedAt = null;
    await chrome.storage.local.set({ breaks: data.breaks });

    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.clear(`snooze-${breakType}`);

    // Show notification before badge update so badge errors can never block alerts
    const notificationId = `notification-${breakType}-${now.getTime()}`;
    await createBreakNotification(breakType, notificationId);
    await updateBadge(data.breaks);
  } finally {
    triggerInProgress.delete(breakType);
  }
}

async function checkOverdueBreaks(now = new Date()) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;

  const nowMs = now.getTime();
  for (const [breakType, breakData] of Object.entries(data.breaks)) {
    if (!BREAK_TYPES[breakType] || !breakData || !breakData.enabled) continue;

    if (breakData.status === 'active' && breakData.lastTriggered) {
      const dueAt = breakData.lastTriggered + (breakData.interval * 60 * 1000);
      if (nowMs >= dueAt) {
        await handleBreakTrigger(breakType, now);
      }
    } else if (breakData.status === 'snoozed' && breakData.snoozeUntil) {
      if (nowMs >= breakData.snoozeUntil) {
        await handleBreakTrigger(breakType, now);
      }
    }
  }
}

async function handleSnoozeEnd(breakType) {
  // Show notification again - loop continues until user clicks Done
  await handleBreakTrigger(breakType);
}

// Track in-flight notification actions to prevent race conditions with onClosed
const snoozeInProgress = new Set();
const notificationActionInProgress = new Set();

// Handle notification button clicks
chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  // Extract break type from notification ID (format: notification-{breakType}-{timestamp})
  const match = notificationId.match(/notification-(\w+)-\d+/);
  if (!match) return;

  const breakType = match[1];

  if (buttonIndex === 0) {
    // Done - dismiss notification, record completion, and reset timer
    if (notificationActionInProgress.has(breakType)) return;
    notificationActionInProgress.add(breakType);
    try {
      chrome.notifications.clear(notificationId);
      await completeBreak(breakType);
    } finally {
      notificationActionInProgress.delete(breakType);
    }
  } else if (buttonIndex === 1) {
    // Snooze 5m - snooze this specific break
    snoozeInProgress.add(breakType);
    try {
      chrome.notifications.clear(notificationId);
      await snoozeBreak(breakType, 5);
    } finally {
      snoozeInProgress.delete(breakType);
    }
  }
});

// Handle clicking the notification banner body (treat as Done)
if (chrome.notifications?.onClicked) {
  chrome.notifications.onClicked.addListener(async (notificationId) => {
    const match = notificationId.match(/notification-(\w+)-\d+/);
    if (!match) return;

    const breakType = match[1];
    if (notificationActionInProgress.has(breakType)) return;
    notificationActionInProgress.add(breakType);
    try {
      chrome.notifications.clear(notificationId);
      await completeBreak(breakType);
    } finally {
      notificationActionInProgress.delete(breakType);
    }
  });
}

// Handle notification close (user dismissed it without clicking buttons)
chrome.notifications.onClosed.addListener(async (notificationId, byUser) => {
  // Extract break type from notification ID (format: notification-{breakType}-{timestamp})
  const match = notificationId.match(/notification-(\w+)-\d+/);
  if (!match) return;

  const breakType = match[1];

  // Don't reset if snooze or completion is already in progress (prevents race condition)
  if (snoozeInProgress.has(breakType) || notificationActionInProgress.has(breakType)) {
    return;
  }

  const data = await chrome.storage.local.get('breaks');

  // If closed by user and still in waiting state, reset the timer (without counting as completed)
  if (byUser && data.breaks?.[breakType]?.status === 'waiting') {
    await resetTimer(breakType);
  }
});

async function snoozeBreak(breakType, minutes) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType] || !data.breaks[breakType].enabled) return;

  data.breaks[breakType].snoozeUntil = Date.now() + (minutes * 60 * 1000);
  data.breaks[breakType].status = 'snoozed';
  data.breaks[breakType].waitingSince = null;
  data.breaks[breakType].pausedRemainingMs = null;
  data.breaks[breakType].pausedAt = null;
  await chrome.storage.local.set({ breaks: data.breaks });

  // Clear existing alarm and create snooze alarm
  await chrome.alarms.clear(`break-${breakType}`);
  await chrome.alarms.clear(`snooze-${breakType}`);
  await chrome.alarms.create(`snooze-${breakType}`, {
    when: data.breaks[breakType].snoozeUntil
  });
  await updateBadge(data.breaks);
}

async function updateBadge(breaksData = null) {
  if (!chrome.action?.setBadgeText) return;
  try {
    const breaks = breaksData || (await chrome.storage.local.get('breaks')).breaks;
    if (!breaks) {
      await chrome.action.setBadgeText({ text: '' });
      return;
    }

    const enabledBreaks = Object.values(breaks).filter(b => b && b.enabled);
    const dueCount = enabledBreaks.filter(b => b.status === 'waiting').length;
    const activeCount = enabledBreaks.filter(b => b.status === 'active' || b.status === 'snoozed').length;

    if (dueCount > 0) {
      await chrome.action.setBadgeText({ text: '!' });
      await chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: '#ffffff' });
      }
    } else if (activeCount > 0) {
      await chrome.action.setBadgeText({ text: String(activeCount) });
      await chrome.action.setBadgeBackgroundColor({ color: '#22C55E' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: '#ffffff' });
      }
    } else {
      await chrome.action.setBadgeText({ text: '' });
    }
  } catch (error) {
    console.error('Failed to update badge:', error);
  }
}

// Configure idle detection and auto-pause when away / screen locked
if (chrome.idle?.setDetectionInterval) {
  chrome.idle.setDetectionInterval(DEFAULT_SETTINGS.idleDetectionSeconds);
}

async function handleIdleStateChange(newState) {
  const settings = await getSettings();

  if (newState === 'idle' || newState === 'locked') {
    if (!settings.autoPauseIdle) return;

    const stored = await chrome.storage.local.get(['breaks', 'idlePausedBreaks']);
    if (!stored.breaks) return;

    const alreadyIdlePaused = new Set(stored.idlePausedBreaks || []);
    const toPause = [];

    for (const [breakType, breakData] of Object.entries(stored.breaks)) {
      if (breakData.enabled && (breakData.status === 'active' || breakData.status === 'snoozed')) {
        toPause.push(breakType);
        alreadyIdlePaused.add(breakType);
      }
    }

    if (toPause.length === 0) return;

    await chrome.storage.local.set({ idlePausedBreaks: Array.from(alreadyIdlePaused) });
    for (const breakType of toPause) {
      await pauseBreak(breakType);
    }
  } else if (newState === 'active') {
    const stored = await chrome.storage.local.get('idlePausedBreaks');
    const idlePausedBreaks = stored.idlePausedBreaks || [];
    if (idlePausedBreaks.length === 0) return;

    await chrome.storage.local.set({ idlePausedBreaks: [] });
    for (const breakType of idlePausedBreaks) {
      await resumeBreak(breakType);
    }
  }
}

if (chrome.idle?.onStateChanged) {
  chrome.idle.onStateChanged.addListener(handleIdleStateChange);
}

// Restore alarms when service worker starts (browser restart)
chrome.runtime.onStartup.addListener(restoreAlarms);

async function restoreAlarms() {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;

  await chrome.storage.local.set({ idlePausedBreaks: [] });

  for (const [breakType, breakData] of Object.entries(data.breaks)) {
    // Skip if break type no longer exists (defensive)
    if (!BREAK_TYPES[breakType]) continue;

    if (!breakData.enabled) continue;

    // Paused breaks stay frozen - resume later from popup with stored remaining time
    if (breakData.status === 'paused') continue;

    // Fresh session: restart every enabled break from a full interval.
    // Time spent with the browser closed doesn't count as screen time,
    // so don't fire missed-trigger or stale notifications on startup.
    breakData.status = 'active';
    breakData.snoozeUntil = null;
    breakData.waitingSince = null;
    breakData.pausedRemainingMs = null;
    breakData.pausedAt = null;
    breakData.lastTriggered = Date.now();
    await chrome.storage.local.set({ breaks: data.breaks });

    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.clear(`snooze-${breakType}`);
    await chrome.alarms.create(`break-${breakType}`, {
      when: breakData.lastTriggered + (breakData.interval * 60 * 1000)
    });
  }

  await updateBadge(data.breaks);
}

// Message handler for popup controls
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      switch (request.action) {
        case 'toggleBreak':
          await toggleBreak(request.breakType, request.enabled);
          sendResponse({ success: true });
          break;
        case 'updateInterval':
          await updateInterval(request.breakType, request.interval);
          sendResponse({ success: true });
          break;
        case 'resetTimer':
          await resetTimer(request.breakType);
          sendResponse({ success: true });
          break;
        case 'completeBreak': {
          const dailyStats = await completeBreak(request.breakType);
          sendResponse({ success: true, dailyStats });
          break;
        }
        case 'snoozeBreak':
          await snoozeBreak(request.breakType, request.minutes);
          sendResponse({ success: true });
          break;
        case 'pauseBreak':
          await pauseBreak(request.breakType);
          sendResponse({ success: true });
          break;
        case 'resumeBreak':
          await resumeBreak(request.breakType);
          sendResponse({ success: true });
          break;
        case 'resetAll':
          await resetAll();
          sendResponse({ success: true });
          break;
        case 'snoozeAll':
          await snoozeAll(request.minutes);
          sendResponse({ success: true });
          break;
        case 'pauseAll':
          await pauseAll();
          sendResponse({ success: true });
          break;
        case 'resumeAll':
          await resumeAll();
          sendResponse({ success: true });
          break;
        case 'setMasterInterval':
          await setMasterInterval(request.interval);
          sendResponse({ success: true });
          break;
        case 'updateSettings': {
          const settings = await updateSettings(request.settings);
          sendResponse({
            success: true,
            settings,
            withinWorkSchedule: isWithinWorkSchedule(settings.workSchedule)
          });
          break;
        }
        case 'getState':
        case 'getBreaks': {
          await checkOverdueBreaks();
          const data = await chrome.storage.local.get('breaks');
          const settings = await getSettings();
          const dailyStats = await getDailyStats();
          const notificationPermission = await getNotificationPermissionLevel();
          sendResponse({
            success: true,
            breaks: data.breaks,
            settings,
            dailyStats,
            withinWorkSchedule: isWithinWorkSchedule(settings.workSchedule),
            notificationPermission
          });
          break;
        }
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  })();
  return true; // Keep channel open for async
});

async function toggleBreak(breakType, enabled) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType]) return;

  data.breaks[breakType].enabled = enabled;
  data.breaks[breakType].status = enabled ? 'active' : 'paused';
  data.breaks[breakType].waitingSince = null;
  data.breaks[breakType].snoozeUntil = null;
  data.breaks[breakType].pausedRemainingMs = null;
  data.breaks[breakType].pausedAt = null;

  if (enabled) {
    data.breaks[breakType].lastTriggered = Date.now();
    await chrome.storage.local.set({ breaks: data.breaks });
    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.clear(`snooze-${breakType}`);
    await chrome.alarms.create(`break-${breakType}`, {
      when: data.breaks[breakType].lastTriggered + (data.breaks[breakType].interval * 60 * 1000)
    });
  } else {
    await chrome.storage.local.set({ breaks: data.breaks });
    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.clear(`snooze-${breakType}`);
  }
  await updateBadge(data.breaks);
}

async function updateInterval(breakType, interval) {
  if (!Number.isInteger(interval) || interval < 1 || interval > 180) {
    throw new Error('Interval must be an integer between 1 and 180 minutes');
  }

  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType]) return;

  const breakData = data.breaks[breakType];
  breakData.interval = interval;
  // Reset timer to start from full new interval (regardless of current state)
  breakData.lastTriggered = Date.now();
  breakData.snoozeUntil = null;
  breakData.waitingSince = null;
  breakData.pausedRemainingMs = null;
  breakData.pausedAt = null;

  if (breakData.enabled && breakData.status !== 'paused') {
    breakData.status = 'active';
  }

  await chrome.storage.local.set({ breaks: data.breaks });

  // Restart alarm with new interval if active
  if (breakData.enabled && breakData.status === 'active') {
    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.clear(`snooze-${breakType}`);
    await chrome.alarms.create(`break-${breakType}`, {
      when: breakData.lastTriggered + (interval * 60 * 1000)
    });
  }
  await updateBadge(data.breaks);
}

async function resetTimer(breakType) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType] || !data.breaks[breakType].enabled) return;
  
  data.breaks[breakType].status = 'active';
  data.breaks[breakType].snoozeUntil = null;
  data.breaks[breakType].waitingSince = null;
  data.breaks[breakType].pausedRemainingMs = null;
  data.breaks[breakType].pausedAt = null;
  data.breaks[breakType].lastTriggered = Date.now();
  await chrome.storage.local.set({ breaks: data.breaks });
  
  await chrome.alarms.clear(`break-${breakType}`);
  await chrome.alarms.clear(`snooze-${breakType}`);
  await chrome.alarms.create(`break-${breakType}`, {
    when: data.breaks[breakType].lastTriggered + (data.breaks[breakType].interval * 60 * 1000)
  });
  await updateBadge(data.breaks);
}

async function pauseBreak(breakType) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType] || !data.breaks[breakType].enabled || data.breaks[breakType].status === 'paused') return;

  // Calculate remaining time before pausing
  // Use lastTriggered + interval (same as popup display) instead of alarm.scheduledTime
  // This ensures consistency - alarm.scheduledTime can diverge due to minute rounding
  let remainingMs;

  if (data.breaks[breakType].status === 'snoozed' && data.breaks[breakType].snoozeUntil) {
    // Snoozed: calculate from snoozeUntil (e.g., 5:00 snooze timer)
    remainingMs = Math.max(0, data.breaks[breakType].snoozeUntil - Date.now());
  } else {
    // Normal: calculate from lastTriggered + interval
    remainingMs = data.breaks[breakType].interval * 60 * 1000; // Default to full interval
    if (data.breaks[breakType].lastTriggered) {
      const intervalMs = data.breaks[breakType].interval * 60 * 1000;
      remainingMs = Math.max(0, (data.breaks[breakType].lastTriggered + intervalMs) - Date.now());
    }
  }

  data.breaks[breakType].status = 'paused';
  data.breaks[breakType].waitingSince = null;
  data.breaks[breakType].pausedRemainingMs = remainingMs; // Store remaining time
  data.breaks[breakType].pausedAt = Date.now(); // Store when paused
  await chrome.storage.local.set({ breaks: data.breaks });

  await chrome.alarms.clear(`break-${breakType}`);
  await chrome.alarms.clear(`snooze-${breakType}`);
  await updateBadge(data.breaks);
}

async function resetAll() {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;
  for (const breakType of Object.keys(data.breaks)) {
    if (data.breaks[breakType].enabled) {
      await resetTimer(breakType);
    }
  }
}

async function snoozeAll(minutes) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;
  for (const breakType of Object.keys(data.breaks)) {
    // Snooze active, waiting (due), and already-snoozed breaks (resets snooze timer)
    if (data.breaks[breakType].enabled &&
        (data.breaks[breakType].status === 'active' ||
         data.breaks[breakType].status === 'snoozed' ||
         data.breaks[breakType].status === 'waiting')) {
      await snoozeBreak(breakType, minutes);
    }
  }
}

async function pauseAll() {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;
  for (const breakType of Object.keys(data.breaks)) {
    if (data.breaks[breakType].enabled) {
      await pauseBreak(breakType);
    }
  }
}

async function resumeBreak(breakType) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType] || !data.breaks[breakType].enabled || data.breaks[breakType].status !== 'paused') return;

  // Hard pause: resume from exact paused point, completely frozen (ignore elapsed pause time)
  const pausedRemainingMs = data.breaks[breakType].pausedRemainingMs;
  const intervalMs = data.breaks[breakType].interval * 60 * 1000;
  const remainingMs = (typeof pausedRemainingMs === 'number' && pausedRemainingMs > 0)
    ? pausedRemainingMs
    : intervalMs;

  // Check if this was a snoozed break before pausing
  const wasSnoozed = data.breaks[breakType].snoozeUntil != null;

  if (wasSnoozed) {
    // Restore snooze timer
    const targetTime = Date.now() + remainingMs;
    data.breaks[breakType].status = 'snoozed';
    data.breaks[breakType].snoozeUntil = targetTime;
    data.breaks[breakType].pausedRemainingMs = null;
    data.breaks[breakType].pausedAt = null;
    await chrome.storage.local.set({ breaks: data.breaks });

    // Create snooze alarm at exact remaining time
    await chrome.alarms.clear(`snooze-${breakType}`);
    await chrome.alarms.create(`snooze-${breakType}`, {
      when: targetTime
    });
  } else {
    // Normal resume to regular interval
    const targetTime = Date.now() + remainingMs;
    const elapsedMs = intervalMs - remainingMs;

    data.breaks[breakType].status = 'active';
    data.breaks[breakType].lastTriggered = Date.now() - elapsedMs;
    data.breaks[breakType].pausedRemainingMs = null;
    data.breaks[breakType].pausedAt = null;
    await chrome.storage.local.set({ breaks: data.breaks });

    await chrome.alarms.clear(`break-${breakType}`);
    await chrome.alarms.create(`break-${breakType}`, {
      when: targetTime
    });
  }
  await updateBadge(data.breaks);
}

async function resumeAll() {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;
  for (const breakType of Object.keys(data.breaks)) {
    if (data.breaks[breakType].enabled && data.breaks[breakType].status === 'paused') {
      await resumeBreak(breakType);
    }
  }
}

async function completeBreak(breakType, now = new Date()) {
  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks?.[breakType] || !data.breaks[breakType].enabled) {
    return getDailyStats(now);
  }

  await clearNotificationsForBreak(breakType);
  const dailyStats = await incrementDailyStats(now);
  await resetTimer(breakType);
  return dailyStats;
}

async function updateSettings(partialSettings = {}, now = new Date()) {
  const current = await getSettings();
  const next = {
    ...current,
    workSchedule: { ...current.workSchedule }
  };

  if (partialSettings.theme !== undefined) {
    if (partialSettings.theme !== 'light' && partialSettings.theme !== 'dark') {
      throw new Error('Theme must be "light" or "dark"');
    }
    next.theme = partialSettings.theme;
  }

  if (partialSettings.autoPauseIdle !== undefined) {
    next.autoPauseIdle = Boolean(partialSettings.autoPauseIdle);
  }

  if (partialSettings.workSchedule) {
    const ws = partialSettings.workSchedule;
    if (ws.enabled !== undefined) {
      next.workSchedule.enabled = Boolean(ws.enabled);
    }
    if (ws.start !== undefined) {
      if (parseTimeToMinutes(ws.start) === null) {
        throw new Error('Invalid work schedule start time');
      }
      next.workSchedule.start = ws.start;
    }
    if (ws.end !== undefined) {
      if (parseTimeToMinutes(ws.end) === null) {
        throw new Error('Invalid work schedule end time');
      }
      next.workSchedule.end = ws.end;
    }
  }

  await chrome.storage.local.set({ settings: next });

  // If leaving Quiet Hours (disabled or current time is now inside work hours),
  // reset any active break whose timer was deferred into a future work window.
  if (partialSettings.workSchedule && isWithinWorkSchedule(next.workSchedule, now)) {
    const storedBreaks = await chrome.storage.local.get('breaks');
    if (storedBreaks.breaks) {
      const nowMs = now.getTime();
      const rescheduled = [];

      for (const [breakType, breakData] of Object.entries(storedBreaks.breaks)) {
        if (
          breakData &&
          breakData.enabled &&
          breakData.status === 'active' &&
          typeof breakData.lastTriggered === 'number' &&
          breakData.lastTriggered > nowMs
        ) {
          breakData.lastTriggered = nowMs;
          breakData.snoozeUntil = null;
          breakData.waitingSince = null;
          rescheduled.push([breakType, breakData.interval]);
        }
      }

      if (rescheduled.length > 0) {
        await chrome.storage.local.set({ breaks: storedBreaks.breaks });
        for (const [breakType, interval] of rescheduled) {
          await chrome.alarms.clear(`break-${breakType}`);
          await chrome.alarms.clear(`snooze-${breakType}`);
          await chrome.alarms.create(`break-${breakType}`, {
            when: nowMs + (interval * 60 * 1000)
          });
        }
      }
    }
  }

  // If auto-pause on idle was turned off while breaks were auto-paused, resume them
  if (!next.autoPauseIdle) {
    const stored = await chrome.storage.local.get('idlePausedBreaks');
    const idlePausedBreaks = stored.idlePausedBreaks || [];
    if (idlePausedBreaks.length > 0) {
      await chrome.storage.local.set({ idlePausedBreaks: [] });
      for (const breakType of idlePausedBreaks) {
        await resumeBreak(breakType);
      }
    }
  }

  await updateBadge();
  return next;
}

async function setMasterInterval(interval) {
  if (!Number.isInteger(interval) || interval < 1 || interval > 180) {
    throw new Error('Interval must be an integer between 1 and 180 minutes');
  }

  const data = await chrome.storage.local.get('breaks');
  if (!data.breaks) return;
  const now = Date.now();

  for (const breakType of Object.keys(data.breaks)) {
    data.breaks[breakType].interval = interval;
    data.breaks[breakType].lastTriggered = now;
    data.breaks[breakType].snoozeUntil = null;
    data.breaks[breakType].waitingSince = null;
    data.breaks[breakType].pausedRemainingMs = null;
    data.breaks[breakType].pausedAt = null;
    if (data.breaks[breakType].enabled && data.breaks[breakType].status !== 'paused') {
      data.breaks[breakType].status = 'active';
    }
  }

  await chrome.storage.local.set({
    masterInterval: interval,
    breaks: data.breaks
  });

  for (const breakType of Object.keys(data.breaks)) {
    if (data.breaks[breakType].enabled && data.breaks[breakType].status === 'active') {
      await chrome.alarms.clear(`break-${breakType}`);
      await chrome.alarms.clear(`snooze-${breakType}`);
      await chrome.alarms.create(`break-${breakType}`, {
        when: now + (interval * 60 * 1000)
      });
    }
  }
  await updateBadge(data.breaks);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    BREAK_TYPES,
    DEFAULT_SETTINGS,
    getTodayKey,
    parseTimeToMinutes,
    isWithinWorkSchedule,
    getNextWorkWindowStart,
    getSettings,
    getDailyStats,
    incrementDailyStats,
    handleBreakTrigger,
    handleSnoozeEnd,
    checkOverdueBreaks,
    handleIdleStateChange,
    snoozeBreak,
    updateBadge,
    restoreAlarms,
    toggleBreak,
    updateInterval,
    resetTimer,
    completeBreak,
    pauseBreak,
    resumeBreak,
    resetAll,
    snoozeAll,
    pauseAll,
    resumeAll,
    updateSettings,
    setMasterInterval
  };
}