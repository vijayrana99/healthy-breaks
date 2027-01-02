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
    end: '18:00',
    days: [0, 1, 2, 3, 4, 5, 6]
  }
};

const REMINDER_LABELS = new Set(['none', 'health', 'work', 'personal']);
const REMINDER_REPEAT_TYPES = new Set(['none', 'daily', 'weekdays', 'weekly', 'monthly', 'custom']);
const PAST_REMINDER_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;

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

function normalizeWorkDays(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return [0, 1, 2, 3, 4, 5, 6];
  }
  const unique = Array.from(new Set(
    days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6)
  )).sort((a, b) => a - b);
  return unique.length > 0 ? unique : [0, 1, 2, 3, 4, 5, 6];
}

function isWithinWorkSchedule(workSchedule, now = new Date()) {
  if (!workSchedule || !workSchedule.enabled) return true;
  const startMin = parseTimeToMinutes(workSchedule.start);
  const endMin = parseTimeToMinutes(workSchedule.end);
  if (startMin === null || endMin === null || startMin === endMin) return true;

  const allowedDays = normalizeWorkDays(workSchedule.days);
  const currentMin = now.getHours() * 60 + now.getMinutes();
  if (startMin < endMin) {
    return allowedDays.includes(now.getDay()) && currentMin >= startMin && currentMin < endMin;
  }
  // Overnight schedule (e.g. 22:00 to 06:00)
  if (currentMin >= startMin) {
    return allowedDays.includes(now.getDay());
  }
  if (currentMin < endMin) {
    const prevDay = (now.getDay() + 6) % 7;
    return allowedDays.includes(prevDay);
  }
  return false;
}

function getNextWorkWindowStart(workSchedule, now = new Date()) {
  const startMin = parseTimeToMinutes(workSchedule?.start);
  if (startMin === null) return now.getTime();
  const allowedDays = normalizeWorkDays(workSchedule?.days);
  const candidate = new Date(now.getTime());
  candidate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }
  for (let i = 0; i < 7; i++) {
    if (allowedDays.includes(candidate.getDay())) {
      return candidate.getTime();
    }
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
  const existing = await chrome.storage.local.get(['breaks', 'settings', 'dailyStats', 'reminders']);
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
      ...(existing.settings?.workSchedule || {}),
      days: normalizeWorkDays(existing.settings?.workSchedule?.days)
    }
  };

  const today = getTodayKey();
  const dailyStats = existing.dailyStats?.date === today
    ? existing.dailyStats
    : { date: today, count: 0 };

  const reminders = Array.isArray(existing.reminders) ? existing.reminders : [];

  await chrome.storage.local.set({
    breaks: initialBreaks,
    masterInterval: null,
    settings: mergedSettings,
    dailyStats,
    idlePausedBreaks: [],
    reminders
  });

  if (chrome.idle?.setDetectionInterval) {
    chrome.idle.setDetectionInterval(mergedSettings.idleDetectionSeconds);
  }

  await restoreAlarms();
});

// Alarm names follow pattern: "break-{type}", "snooze-{type}", "reminder-{id}", "reminder-snooze-{id}"
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name.startsWith('break-')) {
    const breakType = alarm.name.replace('break-', '');
    await handleBreakTrigger(breakType);
  } else if (alarm.name.startsWith('snooze-')) {
    const breakType = alarm.name.replace('snooze-', '');
    await handleSnoozeEnd(breakType);
  } else if (alarm.name.startsWith('reminder-snooze-')) {
    const reminderId = alarm.name.replace('reminder-snooze-', '');
    await handleReminderTrigger(reminderId);
  } else if (alarm.name.startsWith('reminder-')) {
    const reminderId = alarm.name.replace('reminder-', '');
    await handleReminderTrigger(reminderId);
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
  // Check custom reminder notifications first (format: reminder-notif-{id}-{timestamp})
  const remMatch = notificationId.match(/^reminder-notif-([\w-]+)-\d+/);
  if (remMatch) {
    const reminderId = remMatch[1];
    if (buttonIndex === 0) {
      if (notificationActionInProgress.has(reminderId)) return;
      notificationActionInProgress.add(reminderId);
      try {
        chrome.notifications.clear(notificationId);
        await completeReminder(reminderId);
      } finally {
        notificationActionInProgress.delete(reminderId);
      }
    } else if (buttonIndex === 1) {
      snoozeInProgress.add(reminderId);
      try {
        chrome.notifications.clear(notificationId);
        await snoozeReminder(reminderId);
      } finally {
        snoozeInProgress.delete(reminderId);
      }
    }
    return;
  }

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

// Handle clicking the notification banner body (treat as Done; opens URL for custom reminders)
if (chrome.notifications?.onClicked) {
  chrome.notifications.onClicked.addListener(async (notificationId) => {
    const remMatch = notificationId.match(/^reminder-notif-([\w-]+)-\d+/);
    if (remMatch) {
      const reminderId = remMatch[1];
      if (notificationActionInProgress.has(reminderId)) return;
      notificationActionInProgress.add(reminderId);
      try {
        chrome.notifications.clear(notificationId);
        await completeReminder(reminderId, { openUrl: true });
      } finally {
        notificationActionInProgress.delete(reminderId);
      }
      return;
    }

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
  // Custom reminders stay Due! in the popup when their OS banner is dismissed
  if (notificationId.startsWith('reminder-notif-')) {
    return;
  }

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

async function updateBadge(breaksData = null, remindersData = null) {
  if (!chrome.action?.setBadgeText) return;
  try {
    let breaks = breaksData;
    let reminders = remindersData;
    if (!breaks || !reminders) {
      const stored = await chrome.storage.local.get(['breaks', 'reminders']);
      if (!breaks) breaks = stored.breaks;
      if (!reminders) reminders = stored.reminders || [];
    }

    const enabledBreaks = breaks ? Object.values(breaks).filter(b => b && b.enabled) : [];
    const dueBreakCount = enabledBreaks.filter(b => b.status === 'waiting').length;
    const activeBreakCount = enabledBreaks.filter(b => b.status === 'active' || b.status === 'snoozed').length;
    const dueReminderCount = Array.isArray(reminders)
      ? reminders.filter(r => r && r.status === 'due').length
      : 0;

    if (dueBreakCount + dueReminderCount > 0) {
      await chrome.action.setBadgeText({ text: '!' });
      await chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: '#ffffff' });
      }
    } else if (activeBreakCount > 0) {
      await chrome.action.setBadgeText({ text: String(activeBreakCount) });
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

  await restoreReminderAlarms();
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
        case 'getReminders': {
          await checkOverdueReminders();
          const reminders = await getReminders();
          sendResponse({ success: true, reminders });
          break;
        }
        case 'createReminder': {
          const reminder = await createReminder(request.reminder);
          sendResponse({ success: true, reminder });
          break;
        }
        case 'updateReminder': {
          const reminder = await updateReminder(request.id, request.updates);
          sendResponse({ success: true, reminder });
          break;
        }
        case 'deleteReminder': {
          await deleteReminder(request.id);
          sendResponse({ success: true });
          break;
        }
        case 'completeReminder': {
          const reminder = await completeReminder(request.id, { openUrl: Boolean(request.openUrl) });
          sendResponse({ success: true, reminder });
          break;
        }
        case 'snoozeReminder': {
          const reminder = await snoozeReminder(request.id, request.minutes);
          sendResponse({ success: true, reminder });
          break;
        }
        case 'pauseReminder': {
          const reminder = await pauseReminder(request.id);
          sendResponse({ success: true, reminder });
          break;
        }
        case 'resumeReminder': {
          const reminder = await resumeReminder(request.id);
          sendResponse({ success: true, reminder });
          break;
        }
        case 'clearPastReminders': {
          await clearPastReminders();
          sendResponse({ success: true });
          break;
        }
        case 'getState':
        case 'getBreaks': {
          await checkOverdueBreaks();
          await checkOverdueReminders();
          const data = await chrome.storage.local.get(['breaks', 'reminders']);
          const settings = await getSettings();
          const dailyStats = await getDailyStats();
          const notificationPermission = await getNotificationPermissionLevel();
          sendResponse({
            success: true,
            breaks: data.breaks,
            reminders: Array.isArray(data.reminders) ? data.reminders : [],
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
    if (ws.days !== undefined) {
      next.workSchedule.days = normalizeWorkDays(ws.days);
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

// ============================================================================
// Custom Reminders (Isolated storage, alarms, and notification namespace)
// ============================================================================

const reminderTriggerInProgress = new Set();

function normalizeReminderUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch (_) {
    throw new Error('Link must be a valid http or https URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Link must use http or https');
  }
  return parsed.toString();
}

function normalizeRepeat(repeat) {
  const type = repeat?.type && REMINDER_REPEAT_TYPES.has(repeat.type) ? repeat.type : 'none';
  if (type === 'custom') {
    const mins = Number(repeat.intervalMinutes);
    if (!Number.isInteger(mins) || mins < 1 || mins > 10080) {
      throw new Error('Custom repeat interval must be an integer between 1 and 10080 minutes');
    }
    return { type: 'custom', intervalMinutes: mins };
  }
  return { type, intervalMinutes: null };
}

function computeNextOccurrence(dueAtMs, repeat, nowMs = Date.now()) {
  if (!repeat || repeat.type === 'none') return null;

  const base = new Date(dueAtMs);
  if (Number.isNaN(base.getTime())) return null;

  if (repeat.type === 'custom') {
    const stepMs = repeat.intervalMinutes * 60 * 1000;
    let next = dueAtMs + stepMs;
    if (next <= nowMs) {
      const steps = Math.floor((nowMs - dueAtMs) / stepMs) + 1;
      next = dueAtMs + (steps * stepMs);
    }
    return next;
  }

  const candidate = new Date(dueAtMs);

  if (repeat.type === 'daily') {
    do {
      candidate.setDate(candidate.getDate() + 1);
    } while (candidate.getTime() <= nowMs);
    return candidate.getTime();
  }

  if (repeat.type === 'weekdays') {
    do {
      candidate.setDate(candidate.getDate() + 1);
    } while (candidate.getDay() === 0 || candidate.getDay() === 6 || candidate.getTime() <= nowMs);
    return candidate.getTime();
  }

  if (repeat.type === 'weekly') {
    do {
      candidate.setDate(candidate.getDate() + 7);
    } while (candidate.getTime() <= nowMs);
    return candidate.getTime();
  }

  if (repeat.type === 'monthly') {
    const origDay = base.getDate();
    const hours = base.getHours();
    const minutes = base.getMinutes();
    const seconds = base.getSeconds();
    const ms = base.getMilliseconds();
    let monthOffset = 1;
    while (true) {
      const targetYear = base.getFullYear();
      const targetMonth = base.getMonth() + monthOffset;
      const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
      const clampedDay = Math.min(origDay, daysInTargetMonth);
      const nextDate = new Date(targetYear, targetMonth, clampedDay, hours, minutes, seconds, ms);
      if (nextDate.getTime() > nowMs) {
        return nextDate.getTime();
      }
      monthOffset += 1;
    }
  }

  return null;
}

function pruneOldCompletedReminders(reminders, nowMs = Date.now()) {
  if (!Array.isArray(reminders)) return [];
  return reminders.filter(r => {
    if (!r) return false;
    if (r.status === 'completed' && typeof r.completedAt === 'number') {
      return (nowMs - r.completedAt) < PAST_REMINDER_RETENTION_MS;
    }
    return true;
  });
}

async function getReminders() {
  const stored = await chrome.storage.local.get('reminders');
  return Array.isArray(stored.reminders) ? stored.reminders : [];
}

async function clearNotificationsForReminder(reminderId) {
  if (!chrome.notifications?.getAll) return;
  await new Promise((resolve) => {
    chrome.notifications.getAll((notifications) => {
      if (notifications) {
        const prefix = `reminder-notif-${reminderId}-`;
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

function createReminderNotification(reminder, notificationId) {
  return new Promise((resolve) => {
    const snoozeMins = reminder.snoozeMinutes || 15;
    const messageParts = [];
    if (reminder.notes) messageParts.push(reminder.notes);
    if (reminder.url) messageParts.push(`Click to open: ${reminder.url}`);
    const message = messageParts.join(' · ') || 'Scheduled reminder is due.';

    const baseOptions = {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('src/icons/icon128.png'),
      title: reminder.priority ? `★ ${reminder.title}` : reminder.title,
      message,
      priority: 2
    };

    try {
      chrome.notifications.create(notificationId, {
        ...baseOptions,
        requireInteraction: true,
        buttons: [
          { title: 'Done' },
          { title: `Snooze ${snoozeMins}m` }
        ]
      }, (createdId) => {
        if (chrome.runtime.lastError) {
          console.error(`Reminder notification error for ${reminder.id}:`, chrome.runtime.lastError.message);
          chrome.notifications.create(`${notificationId}-fallback`, baseOptions, () => {
            resolve(false);
          });
          return;
        }
        resolve(Boolean(createdId));
      });
    } catch (error) {
      console.error(`Failed to create reminder notification for ${reminder.id}:`, error);
      resolve(false);
    }
  });
}

async function scheduleReminderAlarm(reminder) {
  await chrome.alarms.clear(`reminder-${reminder.id}`);
  await chrome.alarms.clear(`reminder-snooze-${reminder.id}`);

  if (reminder.status === 'scheduled' && typeof reminder.dueAt === 'number') {
    await chrome.alarms.create(`reminder-${reminder.id}`, { when: reminder.dueAt });
  } else if (reminder.status === 'snoozed' && typeof reminder.snoozeUntil === 'number') {
    await chrome.alarms.create(`reminder-snooze-${reminder.id}`, { when: reminder.snoozeUntil });
  }
}

async function createReminder(input, now = new Date()) {
  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (!title || title.length > 120) {
    throw new Error('Title is required (1–120 characters)');
  }

  const dueAt = Number(input?.dueAt);
  if (!Number.isFinite(dueAt)) {
    throw new Error('A valid date and time is required');
  }

  const notes = typeof input?.notes === 'string' ? input.notes.trim().slice(0, 300) : '';
  const url = normalizeReminderUrl(input?.url);
  const label = REMINDER_LABELS.has(input?.label) ? input.label : 'none';
  const repeat = normalizeRepeat(input?.repeat);
  const snoozeMinutes = [5, 15, 30].includes(Number(input?.snoozeMinutes))
    ? Number(input.snoozeMinutes)
    : 15;
  const priority = Boolean(input?.priority);

  const nowMs = now.getTime();
  const id = `rem_${nowMs}_${Math.random().toString(36).slice(2, 6)}`;
  const reminder = {
    id,
    title,
    notes,
    url,
    label,
    dueAt,
    repeat,
    snoozeMinutes,
    priority,
    status: 'scheduled',
    snoozeUntil: null,
    completedAt: null,
    createdAt: nowMs
  };

  const reminders = pruneOldCompletedReminders(await getReminders(), nowMs);
  reminders.push(reminder);
  await chrome.storage.local.set({ reminders });
  await scheduleReminderAlarm(reminder);
  await updateBadge(null, reminders);
  return reminder;
}

async function updateReminder(id, updates = {}, now = new Date()) {
  const reminders = await getReminders();
  const idx = reminders.findIndex(r => r && r.id === id);
  if (idx === -1) throw new Error('Reminder not found');

  const existing = reminders[idx];
  const next = { ...existing };

  if (updates.title !== undefined) {
    const title = typeof updates.title === 'string' ? updates.title.trim() : '';
    if (!title || title.length > 120) {
      throw new Error('Title is required (1–120 characters)');
    }
    next.title = title;
  }
  if (updates.notes !== undefined) {
    next.notes = typeof updates.notes === 'string' ? updates.notes.trim().slice(0, 300) : '';
  }
  if (updates.url !== undefined) {
    next.url = normalizeReminderUrl(updates.url);
  }
  if (updates.label !== undefined) {
    next.label = REMINDER_LABELS.has(updates.label) ? updates.label : 'none';
  }
  if (updates.repeat !== undefined) {
    next.repeat = normalizeRepeat(updates.repeat);
  }
  if (updates.snoozeMinutes !== undefined) {
    next.snoozeMinutes = [5, 15, 30].includes(Number(updates.snoozeMinutes))
      ? Number(updates.snoozeMinutes)
      : 15;
  }
  if (updates.priority !== undefined) {
    next.priority = Boolean(updates.priority);
  }
  if (updates.dueAt !== undefined) {
    const dueAt = Number(updates.dueAt);
    if (!Number.isFinite(dueAt)) {
      throw new Error('A valid date and time is required');
    }
    next.dueAt = dueAt;
    if (next.status === 'completed' || next.status === 'due' || next.status === 'snoozed') {
      next.status = 'scheduled';
      next.snoozeUntil = null;
      next.completedAt = null;
    }
  }

  reminders[idx] = next;
  await chrome.storage.local.set({ reminders });
  await clearNotificationsForReminder(id);
  await scheduleReminderAlarm(next);
  await updateBadge(null, reminders);
  return next;
}

async function deleteReminder(id) {
  const reminders = await getReminders();
  const filtered = reminders.filter(r => r && r.id !== id);
  await chrome.storage.local.set({ reminders: filtered });
  await chrome.alarms.clear(`reminder-${id}`);
  await chrome.alarms.clear(`reminder-snooze-${id}`);
  await clearNotificationsForReminder(id);
  await updateBadge(null, filtered);
}

async function handleReminderTrigger(reminderId, now = new Date()) {
  if (reminderTriggerInProgress.has(reminderId)) return;
  reminderTriggerInProgress.add(reminderId);

  try {
    const reminders = await getReminders();
    const reminder = reminders.find(r => r && r.id === reminderId);
    if (!reminder || (reminder.status !== 'scheduled' && reminder.status !== 'snoozed')) {
      return;
    }

    reminder.status = 'due';
    reminder.snoozeUntil = null;
    await chrome.storage.local.set({ reminders });

    await chrome.alarms.clear(`reminder-${reminderId}`);
    await chrome.alarms.clear(`reminder-snooze-${reminderId}`);

    const notificationId = `reminder-notif-${reminderId}-${now.getTime()}`;
    await createReminderNotification(reminder, notificationId);
    await updateBadge(null, reminders);
  } finally {
    reminderTriggerInProgress.delete(reminderId);
  }
}

async function completeReminder(reminderId, options = {}, now = new Date()) {
  const reminders = await getReminders();
  const reminder = reminders.find(r => r && r.id === reminderId);
  if (!reminder) return null;

  const nowMs = now.getTime();
  const urlToOpen = options.openUrl && reminder.url ? reminder.url : null;

  await clearNotificationsForReminder(reminderId);

  const nextDueAt = computeNextOccurrence(reminder.dueAt, reminder.repeat, nowMs);
  if (nextDueAt !== null) {
    reminder.dueAt = nextDueAt;
    reminder.status = 'scheduled';
    reminder.snoozeUntil = null;
    reminder.completedAt = null;
  } else {
    reminder.status = 'completed';
    reminder.snoozeUntil = null;
    reminder.completedAt = nowMs;
  }

  const pruned = pruneOldCompletedReminders(reminders, nowMs);
  await chrome.storage.local.set({ reminders: pruned });
  await scheduleReminderAlarm(reminder);
  await updateBadge(null, pruned);

  if (urlToOpen && chrome.tabs?.create) {
    chrome.tabs.create({ url: urlToOpen });
  }

  return reminder;
}

async function snoozeReminder(reminderId, minutes = null, now = new Date()) {
  const reminders = await getReminders();
  const reminder = reminders.find(r => r && r.id === reminderId);
  if (!reminder || (reminder.status !== 'due' && reminder.status !== 'snoozed')) return null;

  const delayMinutes = (typeof minutes === 'number' && minutes >= 1 && minutes <= 1440)
    ? minutes
    : (reminder.snoozeMinutes || 15);

  await clearNotificationsForReminder(reminderId);

  reminder.status = 'snoozed';
  reminder.snoozeUntil = now.getTime() + (delayMinutes * 60 * 1000);
  await chrome.storage.local.set({ reminders });
  await scheduleReminderAlarm(reminder);
  await updateBadge(null, reminders);
  return reminder;
}

async function pauseReminder(reminderId) {
  const reminders = await getReminders();
  const reminder = reminders.find(r => r && r.id === reminderId);
  if (!reminder || reminder.status === 'completed' || reminder.status === 'paused') return null;

  reminder.status = 'paused';
  reminder.snoozeUntil = null;
  await chrome.storage.local.set({ reminders });
  await chrome.alarms.clear(`reminder-${reminderId}`);
  await chrome.alarms.clear(`reminder-snooze-${reminderId}`);
  await clearNotificationsForReminder(reminderId);
  await updateBadge(null, reminders);
  return reminder;
}

async function resumeReminder(reminderId, now = new Date()) {
  const reminders = await getReminders();
  const reminder = reminders.find(r => r && r.id === reminderId);
  if (!reminder || reminder.status !== 'paused') return null;

  const nowMs = now.getTime();
  if (reminder.dueAt <= nowMs) {
    const nextDueAt = computeNextOccurrence(reminder.dueAt, reminder.repeat, nowMs);
    if (nextDueAt !== null) {
      reminder.dueAt = nextDueAt;
    }
  }
  reminder.status = 'scheduled';
  reminder.snoozeUntil = null;
  await chrome.storage.local.set({ reminders });
  await scheduleReminderAlarm(reminder);
  await updateBadge(null, reminders);
  return reminder;
}

async function clearPastReminders() {
  const reminders = await getReminders();
  const activeOnly = reminders.filter(r => r && r.status !== 'completed');
  await chrome.storage.local.set({ reminders: activeOnly });
  await updateBadge(null, activeOnly);
}

async function checkOverdueReminders(now = new Date()) {
  const reminders = await getReminders();
  if (reminders.length === 0) return;

  const nowMs = now.getTime();
  for (const reminder of reminders) {
    if (!reminder) continue;
    if (reminder.status === 'scheduled' && reminder.dueAt <= nowMs) {
      await handleReminderTrigger(reminder.id, now);
    } else if (reminder.status === 'snoozed' && reminder.snoozeUntil && reminder.snoozeUntil <= nowMs) {
      await handleReminderTrigger(reminder.id, now);
    }
  }
}

async function restoreReminderAlarms(now = new Date()) {
  const nowMs = now.getTime();
  const rawReminders = await getReminders();
  const reminders = pruneOldCompletedReminders(rawReminders, nowMs);
  if (reminders.length !== rawReminders.length) {
    await chrome.storage.local.set({ reminders });
  }

  for (const reminder of reminders) {
    if (!reminder || reminder.status === 'completed' || reminder.status === 'paused') continue;

    if (reminder.status === 'scheduled') {
      if (reminder.dueAt <= nowMs) {
        await handleReminderTrigger(reminder.id, now);
      } else {
        await scheduleReminderAlarm(reminder);
      }
    } else if (reminder.status === 'snoozed') {
      if (!reminder.snoozeUntil || reminder.snoozeUntil <= nowMs) {
        await handleReminderTrigger(reminder.id, now);
      } else {
        await scheduleReminderAlarm(reminder);
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    BREAK_TYPES,
    DEFAULT_SETTINGS,
    getTodayKey,
    parseTimeToMinutes,
    normalizeWorkDays,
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
    setMasterInterval,
    // Custom reminders
    normalizeReminderUrl,
    computeNextOccurrence,
    pruneOldCompletedReminders,
    getReminders,
    createReminder,
    updateReminder,
    deleteReminder,
    handleReminderTrigger,
    completeReminder,
    snoozeReminder,
    pauseReminder,
    resumeReminder,
    clearPastReminders,
    checkOverdueReminders,
    restoreReminderAlarms
  };
}