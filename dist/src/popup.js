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

let expandedBreakId = null;
let currentSettings = {
  theme: 'light',
  autoPauseIdle: true,
  workSchedule: { enabled: false, start: '09:00', end: '18:00' }
};
let isWithinWorkScheduleNow = true;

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
  
  // Refresh breaks data every second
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
  const idleToggle = document.getElementById('auto-pause-idle-toggle');

  const saveWorkSchedule = async () => {
    const response = await chrome.runtime.sendMessage({
      action: 'updateSettings',
      settings: {
        workSchedule: {
          enabled: Boolean(workToggle?.checked),
          start: workStart?.value || '09:00',
          end: workEnd?.value || '18:00'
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
  const dueCount = enabled.filter(b => b.status === 'waiting').length;
  const activeCount = enabled.filter(b => b.status === 'active' || b.status === 'snoozed').length;

  if (dueCount > 0) {
    summaryEl.textContent = `${dueCount} due`;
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
