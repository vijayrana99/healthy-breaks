const BREAK_CONFIG = {
  eye: {
    name: 'Eye Break',
    icon: 'eye',
    defaultInterval: 20,
    color: '#92400e' // amber-800
  },
  water: {
    name: 'Water Break',
    icon: 'droplets',
    defaultInterval: 60,
    color: '#3b82f6' // blue-500
  },
  walk: {
    name: 'Walk Break',
    icon: 'footprints',
    defaultInterval: 60,
    color: '#4b5563' // gray-600
  },
  posture: {
    name: 'Posture Check',
    icon: 'activity',
    defaultInterval: 30,
    color: '#8b5cf6' // violet-500
  },
  hand: {
    name: 'Hand & Wrist Break',
    icon: 'hand',
    defaultInterval: 30,
    color: '#f97316' // orange-500
  },
  mental: {
    name: 'Mental Reset',
    icon: 'brain',
    defaultInterval: 90,
    color: '#06b6d4' // cyan-500
  },
  breathing: {
    name: 'Deep Breathing',
    icon: 'wind',
    defaultInterval: 60,
    color: '#10b981' // emerald-500
  }
};

// Lucide icon SVGs
const ICONS = {
  eye: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  droplets: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/></svg>`,
  footprints: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 13 3.8 13 8c0 1.25-.38 2.2-1 3.24-.64 1.08-.95 1.75-.95 2.6V16"/><path d="M20 16v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 2 11 3.8 11 8c0 1.25.38 2.2 1 3.24.64 1.08.95 1.75.95 2.6V16"/><path d="M16 20h6"/><path d="M2 20h6"/></svg>`,
  activity: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  hand: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`,
  brain: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>`,
  wind: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`,
  chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  chevronUp: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
  sun: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
};

const INTERVAL_PRESETS = [15, 20, 30, 60];
const LABEL_META = {
  none: { name: '', dot: '' },
  health: { name: 'Health', dot: 'bg-emerald-500' },
  work: { name: 'Work', dot: 'bg-blue-500' },
  personal: { name: 'Personal', dot: 'bg-violet-500' }
};

let expandedBreakId = null;
let currentSettings = {
  theme: 'light',
  autoPauseIdle: true,
  workSchedule: { enabled: false, start: '09:00', end: '18:00', days: [0, 1, 2, 3, 4, 5, 6] }
};
let isWithinWorkScheduleNow = true;
let activeTab = 'breaks'; // 'breaks' | 'reminders'
let remindersCache = [];
let reminderSubtab = 'upcoming'; // 'upcoming' | 'past'
let reminderLabelFilter = 'all';
let reminderSearchQuery = '';

// Apply cached theme immediately to avoid flash on popup open
try {
  const cachedTheme = localStorage.getItem('hb-theme');
  if (cachedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  }
} catch (_) {
  // Ignore storage access issues
}

document.addEventListener('DOMContentLoaded', async () => {
  await renderBreaksList();
  setupEventDelegation();
  setupMasterOverride();
  setupThemeToggle();
  setupPreferences();
  setupViewTabs();
  setupRemindersUI();

  // Smart tab focus: if a custom reminder is due and no break is due, open directly to Reminders
  const state = await getState();
  const dueBreakCount = state.breaks
    ? Object.values(state.breaks).filter(b => b && b.enabled && b.status === 'waiting').length
    : 0;
  const dueReminderCount = remindersCache.filter(r => r && r.status === 'due').length;
  if (dueReminderCount > 0 && dueBreakCount === 0) {
    document.getElementById('tab-reminders')?.click();
  }
  
  // Refresh breaks & reminders data every second
  setInterval(updateCountdowns, 1000);
});

async function getState() {
  const response = await chrome.runtime.sendMessage({ action: 'getBreaks' });
  if (response.settings) {
    currentSettings = response.settings;
  }
  if (typeof response.withinWorkSchedule === 'boolean') {
    isWithinWorkScheduleNow = response.withinWorkSchedule;
  }
  if (Array.isArray(response.reminders)) {
    remindersCache = response.reminders;
  }
  return response;
}

async function getBreaksData() {
  const state = await getState();
  return state.breaks;
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem('hb-theme', isDark ? 'dark' : 'light');
  } catch (_) {
    // Ignore storage access issues
  }

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

function updateDailyStatsUI(dailyStats) {
  const textEl = document.getElementById('daily-stats-text');
  if (!textEl || !dailyStats) return;
  const count = dailyStats.count || 0;
  textEl.textContent = count === 1
    ? '1 break taken today'
    : `${count} breaks taken today`;
}

function updatePreferencesUI(settings, withinWorkSchedule) {
  if (!settings) return;
  const workToggle = document.getElementById('work-schedule-toggle');
  const workInputs = document.getElementById('work-schedule-inputs');
  const workStart = document.getElementById('work-start');
  const workEnd = document.getElementById('work-end');
  const quietBadge = document.getElementById('quiet-hours-badge');
  const idleToggle = document.getElementById('auto-pause-idle-toggle');

  if (workToggle) workToggle.checked = Boolean(settings.workSchedule?.enabled);
  if (workInputs) workInputs.classList.toggle('hidden', !settings.workSchedule?.enabled);
  if (workStart && document.activeElement !== workStart) {
    workStart.value = settings.workSchedule?.start || '09:00';
  }
  if (workEnd && document.activeElement !== workEnd) {
    workEnd.value = settings.workSchedule?.end || '18:00';
  }
  if (quietBadge) {
    const showQuiet = Boolean(settings.workSchedule?.enabled) && withinWorkSchedule === false;
    quietBadge.classList.toggle('hidden', !showQuiet);
  }
  const activeDays = Array.isArray(settings.workSchedule?.days) && settings.workSchedule.days.length > 0
    ? settings.workSchedule.days
    : [0, 1, 2, 3, 4, 5, 6];
  document.querySelectorAll('#work-days-group .day-pill').forEach(btn => {
    const day = Number(btn.dataset.day);
    btn.classList.toggle('active', activeDays.includes(day));
    btn.setAttribute('aria-pressed', String(activeDays.includes(day)));
  });
  if (idleToggle) idleToggle.checked = Boolean(settings.autoPauseIdle);
}

function updateNotificationWarning(permission) {
  const banner = document.getElementById('notif-warning');
  if (!banner) return;
  banner.classList.toggle('hidden', permission !== 'denied');
}

async function renderBreaksList() {
  const state = await getState();
  const breaksData = state.breaks;
  applyTheme(currentSettings.theme);
  updateDailyStatsUI(state.dailyStats);
  updatePreferencesUI(currentSettings, isWithinWorkScheduleNow);
  updateNotificationWarning(state.notificationPermission);

  const container = document.getElementById('breaks-list');
  container.innerHTML = '';
  
  for (const [breakType, config] of Object.entries(BREAK_CONFIG)) {
    const data = breaksData[breakType];
    const breakCard = createBreakCard(breakType, config, data);
    container.appendChild(breakCard);
  }

  await updateCountdowns(state);
}

function createBreakCard(breakType, config, data) {
  const div = document.createElement('div');
  const isExpanded = expandedBreakId === breakType;
  const isDue = data.enabled && data.status === 'waiting';
  
  div.className = `bg-white rounded-2xl shadow-sm mb-2.5 transition-all duration-300 overflow-hidden break-card ${isExpanded ? 'expanded' : ''}`;
  div.dataset.break = breakType;

  const presetChipsHtml = INTERVAL_PRESETS.map(min => `
    <button
      type="button"
      class="preset-chip ${data.interval === min ? 'active' : ''}"
      data-break="${breakType}"
      data-minutes="${min}"
      aria-label="Set ${config.name} to ${min} minutes"
    >${min}m</button>
  `).join('');
  
  div.innerHTML = `
    <!-- Card Header -->
    <div class="p-2 flex items-center justify-between">
      <div class="flex items-center space-x-3 expand-trigger cursor-pointer" role="button" tabindex="0" aria-expanded="${isExpanded}" aria-controls="config-${breakType}">
        <div class="p-1.5 bg-gray-50 rounded-lg" style="color: ${config.color}">
          ${ICONS[config.icon]}
        </div>
        <div class="flex flex-col">
          <h3 class="text-sm font-bold text-gray-900 leading-tight">${config.name}</h3>
          <span class="text-xs font-medium text-gray-500 countdown" data-break="${breakType}">
            ${getInitialStatusText(data)}
          </span>
        </div>
      </div>
      
      <div class="flex items-center space-x-2">
        <button
          type="button"
          class="done-break-btn ${isDue ? '' : 'hidden'} bg-green-600 hover:bg-green-700 text-white font-semibold px-2.5 py-1 rounded-lg text-xs transition-colors"
          data-break="${breakType}"
          aria-label="Mark ${config.name} as done"
        >
          Done
        </button>
        <span class="expand-trigger chevron-icon cursor-pointer text-gray-400" aria-hidden="true">
          ${isExpanded ? ICONS.chevronUp : ICONS.chevronDown}
        </span>
        <input 
          type="checkbox" 
          class="ios-toggle break-toggle" 
          aria-label="Toggle ${config.name}"
          ${data.enabled ? 'checked' : ''}
          data-break="${breakType}"
        >
      </div>
    </div>

    <!-- Expandable Config Panel -->
    <div id="config-${breakType}" class="config-panel ${isExpanded ? 'open' : ''}">
      <div class="px-3.5 pb-3.5 border-t border-gray-100">
        <div class="pt-3 space-y-3">
          <!-- Interval Input with Preset Chips on the Right -->
          <div>
            <label for="interval-${breakType}" class="block text-gray-600 font-medium text-xs mb-1.5">Interval (minutes)</label>
            <div class="flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1">
                <input 
                  id="interval-${breakType}"
                  type="number"
                  class="interval-input w-12 h-8 border border-gray-200 rounded-lg text-center text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-green-500"
                  aria-label="${config.name} interval in minutes"
                  value="${data.interval}"
                  min="1"
                  max="180"
                  data-break="${breakType}"
                >
                <div class="flex items-center gap-1" role="group" aria-label="Quick interval presets">
                  ${presetChipsHtml}
                </div>
              </div>
              <button 
                class="update-interval-btn bg-green-600 hover:bg-green-700 text-white font-semibold py-1.5 px-3 rounded-lg transition-colors text-xs flex-shrink-0"
                data-break="${breakType}"
              >
                Update
              </button>
            </div>
            <p class="interval-error text-xs text-red-600 mt-1.5 hidden" data-break="${breakType}" role="alert"></p>
          </div>

          <!-- Action Buttons -->
          <div class="grid grid-cols-3 gap-2">
            <button 
              class="reset-timer-btn py-1.5 px-2 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 transition-colors text-xs"
              data-break="${breakType}"
              ${data.enabled ? '' : 'disabled'}
            >
              Reset
            </button>
            <button 
              class="snooze-btn py-1.5 px-2 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 transition-colors text-xs"
              data-break="${breakType}"
              data-minutes="5"
              ${data.enabled ? '' : 'disabled'}
            >
              Snooze
            </button>
            <button 
              class="pause-btn py-1.5 px-2 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 transition-colors text-xs"
              data-break="${breakType}"
              ${data.enabled ? '' : 'disabled'}
            >
              ${data.status === 'paused' ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Add event listener to config panel to stop propagation (CSP compliant)
  // Only stop propagation for non-button clicks to allow Reset/Snooze/Pause buttons to work
  const configPanel = div.querySelector('.config-panel');
  if (configPanel) {
    configPanel.addEventListener('click', (e) => {
      if (!e.target.closest('button')) {
        e.stopPropagation();
      }
    });
  }
  
  return div;
}

function getInitialStatusText(data) {
  if (!data.enabled) return 'Off';
  if (data.status === 'paused') return 'Paused';
  return 'Ready';
}

function setupEventDelegation() {
  const container = document.getElementById('breaks-list');
  
  container.addEventListener('click', async (e) => {
    const target = e.target;
    
    // Handle one-click Done button on due card
    if (target.classList.contains('done-break-btn')) {
      const breakType = target.dataset.break;
      e.stopPropagation();
      await completeBreak(breakType);
      return;
    }

    // Handle quick interval preset chip
    if (target.classList.contains('preset-chip')) {
      const breakType = target.dataset.break;
      const minutes = parseInt(target.dataset.minutes, 10);
      const input = document.querySelector(`.interval-input[data-break="${breakType}"]`);
      if (input) input.value = String(minutes);
      await updateInterval(breakType);
      return;
    }

    // Handle title/countdown click (toggle expand)
    if (target.closest('.expand-trigger')) {
      const card = target.closest('.break-card');
      if (card) {
        const breakType = card.dataset.break;
        toggleExpand(breakType);
      }
    }
    
    // Handle toggle checkbox
    if (target.classList.contains('break-toggle') || target.classList.contains('ios-toggle')) {
      const breakType = target.dataset.break;
      const enabled = target.checked;
      e.stopPropagation();
      await toggleBreak(breakType, enabled);
    }
    
    // Handle Update button
    if (target.classList.contains('update-interval-btn')) {
      const breakType = target.dataset.break;
      await updateInterval(breakType);
    }
    
    // Handle Reset button
    if (target.classList.contains('reset-timer-btn')) {
      const breakType = target.dataset.break;
      await resetTimer(breakType);
    }
    
    // Handle Snooze button
    if (target.classList.contains('snooze-btn')) {
      const breakType = target.dataset.break;
      const minutes = parseInt(target.dataset.minutes, 10);
      await snoozeBreak(breakType, minutes);
    }
    
    // Handle Pause button
    if (target.classList.contains('pause-btn')) {
      const breakType = target.dataset.break;
      await pauseBreak(breakType);
      await updateMasterPauseButton();
    }
  });

  // Keyboard support: Enter/Space to toggle expand, Enter in interval input to save
  container.addEventListener('keydown', async (e) => {
    const target = e.target;

    if (target.classList.contains('interval-input') && e.key === 'Enter') {
      e.preventDefault();
      await updateInterval(target.dataset.break);
      return;
    }

    if ((e.key === 'Enter' || e.key === ' ') && target.matches('.expand-trigger[role="button"]')) {
      e.preventDefault();
      const card = target.closest('.break-card');
      if (card) {
        toggleExpand(card.dataset.break);
      }
    }
  });

  // Clear inline validation error as user types
  container.addEventListener('input', (e) => {
    if (e.target.classList.contains('interval-input')) {
      const errorEl = container.querySelector(`.interval-error[data-break="${e.target.dataset.break}"]`);
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
      }
    }
  });
}

function toggleExpand(breakType) {
  const prevExpandedId = expandedBreakId;
  expandedBreakId = expandedBreakId === breakType ? null : breakType;

  // Collapse previously expanded card in place to preserve CSS animation
  if (prevExpandedId && prevExpandedId !== expandedBreakId) {
    const prevCard = document.querySelector(`.break-card[data-break="${prevExpandedId}"]`);
    if (prevCard) {
      prevCard.classList.remove('expanded');
      prevCard.querySelector('.config-panel')?.classList.remove('open');
      prevCard.querySelector('.expand-trigger[role="button"]')?.setAttribute('aria-expanded', 'false');
      const prevChevron = prevCard.querySelector('.chevron-icon');
      if (prevChevron) prevChevron.innerHTML = ICONS.chevronDown;
    }
  }

  // Toggle clicked card in place
  const card = document.querySelector(`.break-card[data-break="${breakType}"]`);
  if (card) {
    const isNowExpanded = expandedBreakId === breakType;
    card.classList.toggle('expanded', isNowExpanded);
    card.querySelector('.config-panel')?.classList.toggle('open', isNowExpanded);
    card.querySelector('.expand-trigger[role="button"]')?.setAttribute('aria-expanded', String(isNowExpanded));
    const chevron = card.querySelector('.chevron-icon');
    if (chevron) chevron.innerHTML = isNowExpanded ? ICONS.chevronUp : ICONS.chevronDown;
  }
}

async function toggleBreak(breakType, enabled) {
  await chrome.runtime.sendMessage({
    action: 'toggleBreak',
    breakType,
    enabled
  });
  await renderBreaksList();
  await updateMasterPauseButton();
}

async function updateInterval(breakType) {
  const input = document.querySelector(`.interval-input[data-break="${breakType}"]`);
  const errorEl = document.querySelector(`.interval-error[data-break="${breakType}"]`);
  const rawValue = input.value.trim();
  const interval = Number(rawValue);

  if (!/^\d+$/.test(rawValue) || interval < 1 || interval > 180) {
    if (errorEl) {
      errorEl.textContent = 'Enter a whole number between 1 and 180 minutes.';
      errorEl.classList.remove('hidden');
    }
    input.focus();
    return;
  }

  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }

  await chrome.runtime.sendMessage({
    action: 'updateInterval',
    breakType,
    interval
  });
  await updateCountdowns();

  // Sync active preset chip highlight
  const chips = document.querySelectorAll(`.preset-chip[data-break="${breakType}"]`);
  chips.forEach(chip => {
    chip.classList.toggle('active', parseInt(chip.dataset.minutes, 10) === interval);
  });

  const btn = document.querySelector(`.update-interval-btn[data-break="${breakType}"]`);
  if (btn) {
    const originalText = 'Update';
    btn.textContent = 'Saved ✓';
    setTimeout(() => {
      if (btn.isConnected) btn.textContent = originalText;
    }, 1200);
  }
}

async function completeBreak(breakType) {
  await chrome.runtime.sendMessage({
    action: 'completeBreak',
    breakType
  });
  await renderBreaksList();
  await updateMasterPauseButton();
}

async function resetTimer(breakType) {
  await chrome.runtime.sendMessage({
    action: 'resetTimer',
    breakType
  });
  await renderBreaksList();
}

async function snoozeBreak(breakType, minutes) {
  await chrome.runtime.sendMessage({
    action: 'snoozeBreak',
    breakType,
    minutes
  });
  await renderBreaksList();
}

async function pauseBreak(breakType) {
  const breaksData = await getBreaksData();
  const breakData = breaksData[breakType];
  
  if (breakData.status === 'paused') {
    // Resume
    await chrome.runtime.sendMessage({
      action: 'resumeBreak',
      breakType
    });
  } else {
    // Pause
    await chrome.runtime.sendMessage({
      action: 'pauseBreak',
      breakType
    });
  }
  await renderBreaksList();
}

async function updateCountdowns(preloadedState = null) {
  const state = preloadedState || await getState();
  const breaksData = state.breaks || state;
  if (state.dailyStats) {
    updateDailyStatsUI(state.dailyStats);
  }
  if (state.settings) {
    updatePreferencesUI(state.settings, state.withinWorkSchedule);
  }
  if (state.notificationPermission) {
    updateNotificationWarning(state.notificationPermission);
  }
  updateActiveSummary(breaksData);
  updateRemindersTabBadge(remindersCache);
  if (activeTab === 'reminders') {
    updateReminderCountdownsInPlace(remindersCache);
  }
  const countdowns = document.querySelectorAll('.countdown');
  const inQuietHours = Boolean(currentSettings.workSchedule?.enabled) && !isWithinWorkScheduleNow;
  
  countdowns.forEach(el => {
    const breakType = el.dataset.break;
    const data = breaksData[breakType];
    const doneBtn = document.querySelector(`.done-break-btn[data-break="${breakType}"]`);
    if (doneBtn) {
      doneBtn.classList.toggle('hidden', !(data.enabled && data.status === 'waiting'));
    }
    
    if (!data.enabled) {
      el.textContent = 'Off';
      return;
    }
    
    if (data.status === 'paused') {
      // Show stored remaining time if available
      if (data.pausedRemainingMs && data.pausedRemainingMs > 0) {
        el.textContent = formatTimeWithUnit(data.pausedRemainingMs) + ' (Paused)';
      } else {
        el.textContent = 'Paused';
      }
      return;
    }
    
    if (data.status === 'snoozed' && data.snoozeUntil) {
      const remaining = data.snoozeUntil - Date.now();
      if (remaining > 0) {
        el.textContent = formatTimeWithUnit(remaining);
      } else {
        el.textContent = 'Due!';
      }
      return;
    }
    
    if (data.status === 'waiting') {
      el.textContent = 'Due!';
      return;
    }

    if (inQuietHours) {
      el.textContent = 'Quiet hours';
      return;
    }
    
    // Calculate remaining time from storage (exact) instead of alarm (rounded)
    // This ensures pause/resume shows exact time (e.g., 56:16 not 57:00)
    if (data.lastTriggered) {
      const intervalMs = data.interval * 60 * 1000;
      const remainingMs = (data.lastTriggered + intervalMs) - Date.now();
      if (remainingMs > 0) {
        el.textContent = formatTimeWithUnit(remainingMs);
      } else {
        el.textContent = 'Due!';
      }
    } else {
      el.textContent = 'Ready';
    }
  });
}

function setupThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const nextTheme = currentSettings.theme === 'dark' ? 'light' : 'dark';
    currentSettings.theme = nextTheme;
    applyTheme(nextTheme);
    await chrome.runtime.sendMessage({
      action: 'updateSettings',
      settings: { theme: nextTheme }
    });
  });
}

function setupPreferences() {
  const workToggle = document.getElementById('work-schedule-toggle');
  const workStart = document.getElementById('work-start');
  const workEnd = document.getElementById('work-end');
  const workDaysGroup = document.getElementById('work-days-group');
  const idleToggle = document.getElementById('auto-pause-idle-toggle');

  const getSelectedWorkDays = () => {
    const active = Array.from(document.querySelectorAll('#work-days-group .day-pill.active'))
      .map(btn => Number(btn.dataset.day));
    return active.length > 0 ? active : [0, 1, 2, 3, 4, 5, 6];
  };

  const saveWorkSchedule = async () => {
    const response = await chrome.runtime.sendMessage({
      action: 'updateSettings',
      settings: {
        workSchedule: {
          enabled: Boolean(workToggle?.checked),
          start: workStart?.value || '09:00',
          end: workEnd?.value || '18:00',
          days: getSelectedWorkDays()
        }
      }
    });
    if (response?.success) {
      currentSettings = response.settings;
      isWithinWorkScheduleNow = response.withinWorkSchedule;
      updatePreferencesUI(currentSettings, isWithinWorkScheduleNow);
      await updateCountdowns();
    }
  };

  if (workToggle) workToggle.addEventListener('change', saveWorkSchedule);
  if (workStart) workStart.addEventListener('change', saveWorkSchedule);
  if (workEnd) workEnd.addEventListener('change', saveWorkSchedule);

  if (workDaysGroup) {
    workDaysGroup.addEventListener('click', async (e) => {
      const pill = e.target.closest('.day-pill');
      if (!pill) return;
      const activeCount = workDaysGroup.querySelectorAll('.day-pill.active').length;
      if (pill.classList.contains('active') && activeCount <= 1) {
        return; // Keep at least one day selected
      }
      pill.classList.toggle('active');
      await saveWorkSchedule();
    });
  }

  if (idleToggle) {
    idleToggle.addEventListener('change', async () => {
      const response = await chrome.runtime.sendMessage({
        action: 'updateSettings',
        settings: { autoPauseIdle: Boolean(idleToggle.checked) }
      });
      if (response?.success) {
        currentSettings = response.settings;
        await renderBreaksList();
        await updateMasterPauseButton();
      }
    });
  }
}

function updateActiveSummary(breaksData) {
  const summaryEl = document.getElementById('active-summary');
  if (!summaryEl || !breaksData) return;

  const enabled = Object.values(breaksData).filter(b => b && b.enabled);
  const dueBreakCount = enabled.filter(b => b.status === 'waiting').length;
  const dueReminderCount = remindersCache.filter(r => r && r.status === 'due').length;
  const totalDue = dueBreakCount + dueReminderCount;
  const activeCount = enabled.filter(b => b.status === 'active' || b.status === 'snoozed').length;

  if (totalDue > 0) {
    summaryEl.textContent = `${totalDue} due`;
    summaryEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-700 flex-shrink-0';
  } else if (activeCount > 0) {
    summaryEl.textContent = `${activeCount} active`;
    summaryEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700 flex-shrink-0';
  } else if (enabled.length > 0) {
    summaryEl.textContent = 'Paused';
    summaryEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 flex-shrink-0';
  } else {
    summaryEl.textContent = 'All off';
    summaryEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-200 text-gray-600 flex-shrink-0';
  }
}

function formatTimeWithUnit(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes === 0
    ? `${seconds}s`
    : `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} min`;
}

function setupMasterOverride() {
  const resetAllBtn = document.getElementById('reset-all');
  const snoozeAllBtn = document.getElementById('snooze-all');
  const pauseAllBtn = document.getElementById('pause-all');

  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', async () => {
      await chrome.runtime.sendMessage({ action: 'resetAll' });
      await renderBreaksList();
      await updateMasterPauseButton();
    });
  }

  if (snoozeAllBtn) {
    snoozeAllBtn.addEventListener('click', async () => {
      await chrome.runtime.sendMessage({ action: 'snoozeAll', minutes: 5 });
      await renderBreaksList();
      await updateMasterPauseButton();
    });
  }

  if (pauseAllBtn) {
    pauseAllBtn.addEventListener('click', async () => {
      const breaksData = await getBreaksData();
      const hasActiveBreaks = Object.entries(breaksData).some(([type, data]) => {
        return data.enabled && data.status !== 'paused';
      });
      
      if (hasActiveBreaks) {
        await chrome.runtime.sendMessage({ action: 'pauseAll' });
      } else {
        await chrome.runtime.sendMessage({ action: 'resumeAll' });
      }
      await renderBreaksList();
      await updateMasterPauseButton();
    });
  }
  
  // Initial button state update
  updateMasterPauseButton();
}

async function updateMasterPauseButton() {
  const breaksData = await getBreaksData();
  const resetAllBtn = document.getElementById('reset-all');
  const snoozeAllBtn = document.getElementById('snooze-all');
  const pauseAllBtn = document.getElementById('pause-all');
  
  if (!pauseAllBtn) return;
  
  const enabledBreaks = Object.values(breaksData).filter(data => data.enabled);
  const hasEnabledBreaks = enabledBreaks.length > 0;
  const hasActiveBreaks = enabledBreaks.some(data => data.status !== 'paused');
  const hasPausedBreaks = enabledBreaks.some(data => data.status === 'paused');

  if (resetAllBtn) resetAllBtn.disabled = !hasEnabledBreaks;
  if (snoozeAllBtn) snoozeAllBtn.disabled = !hasEnabledBreaks;
  pauseAllBtn.disabled = !hasEnabledBreaks;
  
  if (!hasPausedBreaks || hasActiveBreaks) {
    // Show Pause button
    pauseAllBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="6" y="4" width="4" height="16"/>
        <rect x="14" y="4" width="4" height="16"/>
      </svg>
      <span>Pause</span>
    `;
  } else {
    // Show Resume button
    pauseAllBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="5 3 19 12 5 21 5 3"/>
      </svg>
      <span>Resume</span>
    `;
  }
}

// ============================================================================
// Custom Reminders UI (Tab, CRUD, Search, Label Filter, Upcoming / Past)
// ============================================================================

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setupViewTabs() {
  const tabBreaks = document.getElementById('tab-breaks');
  const tabReminders = document.getElementById('tab-reminders');
  const breaksView = document.getElementById('breaks-view');
  const remindersView = document.getElementById('reminders-view');

  const switchTab = async (tab) => {
    activeTab = tab;
    const isBreaks = tab === 'breaks';
    tabBreaks?.classList.toggle('active', isBreaks);
    tabBreaks?.setAttribute('aria-selected', String(isBreaks));
    tabReminders?.classList.toggle('active', !isBreaks);
    tabReminders?.setAttribute('aria-selected', String(!isBreaks));
    breaksView?.classList.toggle('hidden', !isBreaks);
    remindersView?.classList.toggle('hidden', isBreaks);

    if (!isBreaks) {
      await refreshAndRenderReminders();
    }
  };

  tabBreaks?.addEventListener('click', () => switchTab('breaks'));
  tabReminders?.addEventListener('click', () => switchTab('reminders'));
}

function updateRemindersTabBadge(reminders) {
  const badge = document.getElementById('reminders-tab-badge');
  if (!badge) return;
  const dueCount = Array.isArray(reminders)
    ? reminders.filter(r => r && r.status === 'due').length
    : 0;
  badge.textContent = String(dueCount);
  badge.classList.toggle('hidden', dueCount === 0);
}

function formatDateInputValue(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTimeInputValue(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

function formatRepeatLabel(repeat) {
  if (!repeat || repeat.type === 'none') return 'One-time';
  switch (repeat.type) {
    case 'daily': return 'Daily';
    case 'weekdays': return 'Weekdays';
    case 'weekly': return 'Weekly';
    case 'monthly': return 'Monthly';
    case 'custom': return `Every ${repeat.intervalMinutes}m`;
    default: return 'One-time';
  }
}

function formatReminderSchedule(reminder) {
  if (reminder.status === 'completed') {
    const doneDate = reminder.completedAt ? new Date(reminder.completedAt) : new Date(reminder.dueAt);
    return `Completed ${doneDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${doneDate.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
  }
  if (reminder.status === 'due') {
    return 'Due!';
  }
  if (reminder.status === 'paused') {
    return 'Paused';
  }
  const nowMs = Date.now();
  const targetMs = reminder.status === 'snoozed' && reminder.snoozeUntil
    ? reminder.snoozeUntil
    : reminder.dueAt;
  const diffMs = targetMs - nowMs;

  if (diffMs <= 0) {
    return 'Due!';
  }
  if (reminder.status === 'snoozed') {
    return `Snoozed · ${formatTimeWithUnit(diffMs)}`;
  }
  if (diffMs < 60 * 60 * 1000) {
    return `In ${formatTimeWithUnit(diffMs)}`;
  }
  if (diffMs < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diffMs / (60 * 60 * 1000));
    const mins = Math.floor((diffMs % (60 * 60 * 1000)) / (60 * 1000));
    return `In ${hours}h ${mins}m`;
  }
  const d = new Date(targetMs);
  return `${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
}

function formatShortHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (_) {
    return url;
  }
}

function openReminderForm(existingReminder = null) {
  const form = document.getElementById('reminder-form');
  const titleHeading = document.getElementById('reminder-form-title');
  const editIdInput = document.getElementById('reminder-edit-id');
  const titleInput = document.getElementById('reminder-title');
  const notesInput = document.getElementById('reminder-notes');
  const urlInput = document.getElementById('reminder-url');
  const dateInput = document.getElementById('reminder-date');
  const timeInput = document.getElementById('reminder-time');
  const repeatSelect = document.getElementById('reminder-repeat');
  const customRow = document.getElementById('reminder-custom-repeat-row');
  const customMinsInput = document.getElementById('reminder-custom-minutes');
  const labelSelect = document.getElementById('reminder-label');
  const snoozeSelect = document.getElementById('reminder-snooze');
  const priorityCheckbox = document.getElementById('reminder-priority');
  const errorEl = document.getElementById('reminder-form-error');

  if (!form) return;
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }

  if (existingReminder) {
    titleHeading.textContent = existingReminder.status === 'completed' ? 'Reschedule Reminder' : 'Edit Reminder';
    editIdInput.value = existingReminder.id;
    titleInput.value = existingReminder.title || '';
    notesInput.value = existingReminder.notes || '';
    urlInput.value = existingReminder.url || '';

    const targetDate = existingReminder.status === 'completed'
      ? new Date(Date.now() + 60 * 60 * 1000)
      : new Date(existingReminder.dueAt);
    dateInput.value = formatDateInputValue(targetDate);
    timeInput.value = formatTimeInputValue(targetDate);

    const repeatType = existingReminder.repeat?.type || 'none';
    repeatSelect.value = repeatType;
    customRow.classList.toggle('hidden', repeatType !== 'custom');
    customMinsInput.value = String(existingReminder.repeat?.intervalMinutes || 60);
    labelSelect.value = existingReminder.label || 'none';
    snoozeSelect.value = String(existingReminder.snoozeMinutes || 15);
    priorityCheckbox.checked = Boolean(existingReminder.priority);
  } else {
    titleHeading.textContent = 'New Reminder';
    editIdInput.value = '';
    titleInput.value = '';
    notesInput.value = '';
    urlInput.value = '';

    const defaultDate = new Date(Date.now() + 60 * 60 * 1000);
    defaultDate.setSeconds(0, 0);
    dateInput.value = formatDateInputValue(defaultDate);
    timeInput.value = formatTimeInputValue(defaultDate);

    repeatSelect.value = 'none';
    customRow.classList.add('hidden');
    customMinsInput.value = '60';
    labelSelect.value = 'none';
    snoozeSelect.value = '15';
    priorityCheckbox.checked = false;
  }

  form.classList.remove('hidden');
  titleInput.focus();
}

function closeReminderForm() {
  const form = document.getElementById('reminder-form');
  if (form) form.classList.add('hidden');
}

async function refreshAndRenderReminders() {
  const response = await chrome.runtime.sendMessage({ action: 'getReminders' });
  if (response?.success && Array.isArray(response.reminders)) {
    remindersCache = response.reminders;
  }
  updateRemindersTabBadge(remindersCache);
  renderRemindersList();
}

function renderRemindersList() {
  const listEl = document.getElementById('reminders-list');
  const upcomingBtn = document.getElementById('subtab-upcoming');
  const pastBtn = document.getElementById('subtab-past');
  const clearPastBtn = document.getElementById('clear-past-btn');
  if (!listEl) return;

  const q = reminderSearchQuery.trim().toLowerCase();
  const matchesFilter = (r) => {
    if (reminderLabelFilter !== 'all' && r.label !== reminderLabelFilter) return false;
    if (q) {
      const hay = `${r.title} ${r.notes} ${r.url} ${r.label}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };

  const upcomingAll = remindersCache.filter(r => r && r.status !== 'completed');
  const pastAll = remindersCache.filter(r => r && r.status === 'completed');

  if (upcomingBtn) {
    upcomingBtn.textContent = `Upcoming (${upcomingAll.length})`;
    upcomingBtn.classList.toggle('active', reminderSubtab === 'upcoming');
  }
  if (pastBtn) {
    pastBtn.textContent = `Past (${pastAll.length})`;
    pastBtn.classList.toggle('active', reminderSubtab === 'past');
  }
  if (clearPastBtn) {
    clearPastBtn.classList.toggle('hidden', !(reminderSubtab === 'past' && pastAll.length > 0));
  }

  const items = (reminderSubtab === 'upcoming' ? upcomingAll : pastAll)
    .filter(matchesFilter)
    .sort((a, b) => {
      if (reminderSubtab === 'past') {
        return (b.completedAt || 0) - (a.completedAt || 0);
      }
      // Due items always float to the top, then priority, then soonest dueAt
      const aDue = a.status === 'due' ? 0 : 1;
      const bDue = b.status === 'due' ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      const aTarget = a.status === 'snoozed' && a.snoozeUntil ? a.snoozeUntil : a.dueAt;
      const bTarget = b.status === 'snoozed' && b.snoozeUntil ? b.snoozeUntil : b.dueAt;
      return aTarget - bTarget;
    });

  if (items.length === 0) {
    const emptyMsg = reminderSubtab === 'past'
      ? 'No past reminders yet.'
      : (q || reminderLabelFilter !== 'all'
        ? 'No reminders match your filter.'
        : 'No reminders yet. Click "+ Add" to create one.');
    listEl.innerHTML = `
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
        <p class="text-xs font-medium text-gray-500">${escapeHtml(emptyMsg)}</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map(r => {
    const isDue = r.status === 'due';
    const isPast = r.status === 'completed';
    const isPaused = r.status === 'paused';
    const labelInfo = LABEL_META[r.label] || LABEL_META.none;
    const labelDotHtml = labelInfo.dot
      ? `<span class="w-2 h-2 rounded-full ${labelInfo.dot} inline-block flex-shrink-0" title="${labelInfo.name}"></span>`
      : '';
    const priorityHtml = r.priority
      ? `<span class="text-amber-500 font-bold" title="Priority">★</span>`
      : '';
    const repeatText = formatRepeatLabel(r.repeat);
    const urlHtml = r.url
      ? `<button type="button" class="rem-open-url-btn inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline" data-url="${escapeHtml(r.url)}">🔗 ${escapeHtml(formatShortHost(r.url))} ↗</button>`
      : '';
    const notesHtml = r.notes
      ? `<p class="text-xs text-gray-500 mt-0.5 break-words">${escapeHtml(r.notes)}</p>`
      : '';

    const isSnoozed = r.status === 'snoozed';
    const doneBtnClass = isDue
      ? 'rem-done-btn bg-green-600 hover:bg-green-700 text-white font-semibold px-2.5 py-1 rounded-lg text-[11px]'
      : 'rem-done-btn px-2 py-1 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 text-[11px]';

    const actionsHtml = isPast
      ? `
        <button type="button" class="rem-edit-btn px-2 py-1 border border-gray-200 text-gray-600 font-medium rounded-lg hover:bg-gray-50 text-[11px]" data-id="${escapeHtml(r.id)}">Reschedule</button>
        <button type="button" class="rem-delete-btn px-2 py-1 border border-gray-200 text-gray-500 font-medium rounded-lg hover:text-red-600 text-[11px]" data-id="${escapeHtml(r.id)}">Delete</button>
      `
      : `
        <button type="button" class="${doneBtnClass}" data-id="${escapeHtml(r.id)}">Done</button>
        ${(isDue || isSnoozed) ? `<button type="button" class="rem-snooze-btn px-2 py-1 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 text-[11px]" data-id="${escapeHtml(r.id)}">Snooze ${r.snoozeMinutes || 15}m</button>` : ''}
        <button type="button" class="rem-pause-btn px-2 py-1 border border-gray-200 text-gray-600 font-medium rounded-lg hover:bg-gray-50 text-[11px]" data-id="${escapeHtml(r.id)}">${isPaused ? 'Resume' : 'Pause'}</button>
        <button type="button" class="rem-edit-btn px-2 py-1 border border-gray-200 text-gray-600 font-medium rounded-lg hover:bg-gray-50 text-[11px]" data-id="${escapeHtml(r.id)}">Edit</button>
        <button type="button" class="rem-delete-btn px-2 py-1 border border-gray-200 text-gray-500 font-medium rounded-lg hover:text-red-600 text-[11px]" data-id="${escapeHtml(r.id)}">Delete</button>
      `;

    return `
      <div class="reminder-card bg-white rounded-2xl shadow-sm border border-gray-100 p-3 ${isDue ? 'is-due' : ''} ${r.priority ? 'is-priority' : ''}" data-id="${escapeHtml(r.id)}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              ${labelDotHtml}
              ${priorityHtml}
              <h3 class="text-sm font-bold text-gray-900 truncate ${isPast ? 'line-through opacity-70' : ''}">${escapeHtml(r.title)}</h3>
            </div>
            ${notesHtml}
            <div class="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1 text-[11px] font-medium ${isDue ? 'text-red-600 font-semibold' : 'text-gray-500'}">
              <span class="rem-schedule" data-id="${escapeHtml(r.id)}">${escapeHtml(formatReminderSchedule(r))}</span>
              <span>·</span>
              <span>${escapeHtml(repeatText)}</span>
              ${labelInfo.name ? `<span>·</span><span>${labelInfo.name}</span>` : ''}
            </div>
            ${urlHtml ? `<div class="mt-1">${urlHtml}</div>` : ''}
          </div>
        </div>
        <div class="flex items-center flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-gray-100">
          ${actionsHtml}
        </div>
      </div>
    `;
  }).join('');
}

function updateReminderCountdownsInPlace(reminders) {
  if (!Array.isArray(reminders)) return;
  let needsFullRerender = false;

  reminders.forEach(r => {
    const el = document.querySelector(`.rem-schedule[data-id="${r.id}"]`);
    if (!el) return;
    const card = el.closest('.reminder-card');
    const cardMarkedDue = card?.classList.contains('is-due');
    if ((r.status === 'due') !== Boolean(cardMarkedDue)) {
      needsFullRerender = true;
      return;
    }
    el.textContent = formatReminderSchedule(r);
  });

  if (needsFullRerender) {
    renderRemindersList();
  }
}

function setupRemindersUI() {
  const addBtn = document.getElementById('add-reminder-btn');
  const cancelBtn = document.getElementById('cancel-reminder-btn');
  const cancelX = document.getElementById('cancel-reminder-x');
  const form = document.getElementById('reminder-form');
  const repeatSelect = document.getElementById('reminder-repeat');
  const customRow = document.getElementById('reminder-custom-repeat-row');
  const searchInput = document.getElementById('reminder-search');
  const labelFilters = document.getElementById('reminder-label-filters');
  const subtabUpcoming = document.getElementById('subtab-upcoming');
  const subtabPast = document.getElementById('subtab-past');
  const clearPastBtn = document.getElementById('clear-past-btn');
  const quickTimes = document.getElementById('reminder-quick-times');
  const listEl = document.getElementById('reminders-list');

  addBtn?.addEventListener('click', () => openReminderForm(null));
  cancelBtn?.addEventListener('click', closeReminderForm);
  cancelX?.addEventListener('click', closeReminderForm);

  // Press Escape to close Add/Edit Reminder form
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && form && !form.classList.contains('hidden')) {
      closeReminderForm();
    }
  });

  // One-click quick time chips (+15m, +1h, +3h, Tomorrow 9am)
  quickTimes?.addEventListener('click', (e) => {
    const chip = e.target.closest('.preset-chip');
    if (!chip) return;
    const now = new Date();
    let target;
    switch (chip.dataset.quick) {
      case '15m':
        target = new Date(now.getTime() + 15 * 60 * 1000);
        break;
      case '1h':
        target = new Date(now.getTime() + 60 * 60 * 1000);
        break;
      case '3h':
        target = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        break;
      case 'tomorrow9':
        target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0);
        break;
      default:
        return;
    }
    const dateInput = document.getElementById('reminder-date');
    const timeInput = document.getElementById('reminder-time');
    if (dateInput) dateInput.value = formatDateInputValue(target);
    if (timeInput) timeInput.value = formatTimeInputValue(target);
  });

  repeatSelect?.addEventListener('change', () => {
    customRow?.classList.toggle('hidden', repeatSelect.value !== 'custom');
  });

  searchInput?.addEventListener('input', () => {
    reminderSearchQuery = searchInput.value;
    renderRemindersList();
  });

  labelFilters?.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    reminderLabelFilter = chip.dataset.label || 'all';
    labelFilters.querySelectorAll('.filter-chip').forEach(c => {
      c.classList.toggle('active', c === chip);
    });
    renderRemindersList();
  });

  subtabUpcoming?.addEventListener('click', () => {
    reminderSubtab = 'upcoming';
    renderRemindersList();
  });

  subtabPast?.addEventListener('click', () => {
    reminderSubtab = 'past';
    renderRemindersList();
  });

  clearPastBtn?.addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ action: 'clearPastReminders' });
    await refreshAndRenderReminders();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('reminder-form-error');
    const showError = (msg) => {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
      }
    };

    const editId = document.getElementById('reminder-edit-id').value.trim();
    const title = document.getElementById('reminder-title').value.trim();
    const notes = document.getElementById('reminder-notes').value.trim();
    const url = document.getElementById('reminder-url').value.trim();
    const dateVal = document.getElementById('reminder-date').value;
    const timeVal = document.getElementById('reminder-time').value;
    const repeatType = document.getElementById('reminder-repeat').value;
    const customMinutes = Number(document.getElementById('reminder-custom-minutes').value);
    const label = document.getElementById('reminder-label').value;
    const snoozeMinutes = Number(document.getElementById('reminder-snooze').value);
    const priority = document.getElementById('reminder-priority').checked;

    if (!title) {
      showError('Please enter a reminder title.');
      return;
    }
    if (!dateVal || !timeVal) {
      showError('Please choose both a date and time.');
      return;
    }
    const dueDate = new Date(`${dateVal}T${timeVal}`);
    if (Number.isNaN(dueDate.getTime())) {
      showError('Invalid date or time.');
      return;
    }
    if (dueDate.getTime() <= Date.now()) {
      showError('Please choose a future date and time.');
      return;
    }
    if (repeatType === 'custom' && (!Number.isInteger(customMinutes) || customMinutes < 1 || customMinutes > 10080)) {
      showError('Custom interval must be 1–10080 minutes.');
      return;
    }

    const payload = {
      title,
      notes,
      url,
      label,
      dueAt: dueDate.getTime(),
      repeat: {
        type: repeatType,
        intervalMinutes: repeatType === 'custom' ? customMinutes : null
      },
      snoozeMinutes,
      priority
    };

    const response = editId
      ? await chrome.runtime.sendMessage({ action: 'updateReminder', id: editId, updates: payload })
      : await chrome.runtime.sendMessage({ action: 'createReminder', reminder: payload });

    if (!response?.success) {
      showError(response?.error || 'Could not save reminder.');
      return;
    }

    closeReminderForm();
    reminderSubtab = 'upcoming';
    await refreshAndRenderReminders();
    await updateCountdowns();
  });

  listEl?.addEventListener('click', async (e) => {
    const target = e.target;

    const urlBtn = target.closest('.rem-open-url-btn');
    if (urlBtn && urlBtn.dataset.url) {
      if (chrome.tabs?.create) {
        chrome.tabs.create({ url: urlBtn.dataset.url });
      }
      return;
    }

    const doneBtn = target.closest('.rem-done-btn');
    if (doneBtn) {
      await chrome.runtime.sendMessage({ action: 'completeReminder', id: doneBtn.dataset.id });
      await refreshAndRenderReminders();
      await updateCountdowns();
      return;
    }

    const snoozeBtn = target.closest('.rem-snooze-btn');
    if (snoozeBtn) {
      await chrome.runtime.sendMessage({ action: 'snoozeReminder', id: snoozeBtn.dataset.id });
      await refreshAndRenderReminders();
      await updateCountdowns();
      return;
    }

    const pauseBtn = target.closest('.rem-pause-btn');
    if (pauseBtn) {
      const rem = remindersCache.find(r => r.id === pauseBtn.dataset.id);
      const action = rem?.status === 'paused' ? 'resumeReminder' : 'pauseReminder';
      await chrome.runtime.sendMessage({ action, id: pauseBtn.dataset.id });
      await refreshAndRenderReminders();
      await updateCountdowns();
      return;
    }

    const editBtn = target.closest('.rem-edit-btn');
    if (editBtn) {
      const rem = remindersCache.find(r => r.id === editBtn.dataset.id);
      if (rem) openReminderForm(rem);
      return;
    }

    const deleteBtn = target.closest('.rem-delete-btn');
    if (deleteBtn) {
      await chrome.runtime.sendMessage({ action: 'deleteReminder', id: deleteBtn.dataset.id });
      await refreshAndRenderReminders();
      await updateCountdowns();
    }
  });
}
