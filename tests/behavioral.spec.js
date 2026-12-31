const { test, expect } = require('@playwright/test');
const path = require('path');

const BACKGROUND_PATH = path.join(__dirname, '..', 'src', 'background.js');

function createChromeMock() {
  const store = {};
  const alarms = new Map();
  const notifications = new Map();
  const listeners = {
    onInstalled: [],
    onStartup: [],
    onAlarm: [],
    onMessage: [],
    onButtonClicked: [],
    onClicked: [],
    onClosed: [],
    onIdleStateChanged: []
  };

  const badge = { text: '', bg: '', color: '' };
  let idleDetectionInterval = null;

  const chromeMock = {
    runtime: {
      lastError: null,
      getURL: (p) => `chrome-extension://test-id/${p}`,
      onInstalled: { addListener: (fn) => listeners.onInstalled.push(fn) },
      onStartup: { addListener: (fn) => listeners.onStartup.push(fn) },
      onMessage: { addListener: (fn) => listeners.onMessage.push(fn) }
    },
    storage: {
      local: {
        get: async (keys) => {
          if (typeof keys === 'string') {
            return { [keys]: store[keys] };
          }
          if (Array.isArray(keys)) {
            const result = {};
            for (const k of keys) result[k] = store[k];
            return result;
          }
          return { ...store };
        },
        set: async (obj) => {
          for (const [k, v] of Object.entries(obj)) {
            store[k] = structuredClone(v);
          }
        }
      }
    },
    alarms: {
      onAlarm: { addListener: (fn) => listeners.onAlarm.push(fn) },
      create: (name, info) => {
        alarms.set(name, { name, ...info });
      },
      clear: async (name) => alarms.delete(name),
      getAll: async () => Array.from(alarms.values())
    },
    notifications: {
      onButtonClicked: { addListener: (fn) => listeners.onButtonClicked.push(fn) },
      onClicked: { addListener: (fn) => listeners.onClicked.push(fn) },
      onClosed: { addListener: (fn) => listeners.onClosed.push(fn) },
      create: (id, options, cb) => {
        notifications.set(id, options);
        if (cb) cb(id);
      },
      clear: (id) => {
        const existed = notifications.delete(id);
        // Simulate Chrome firing onClosed(id, true) when cleared during user action
        if (existed) {
          for (const fn of listeners.onClosed) {
            fn(id, true);
          }
        }
      },
      getAll: (cb) => {
        const obj = {};
        for (const [k, v] of notifications.entries()) obj[k] = v;
        cb(obj);
      }
    },
    action: {
      setBadgeText: async ({ text }) => { badge.text = text; },
      setBadgeBackgroundColor: async ({ color }) => { badge.bg = color; },
      setBadgeTextColor: async ({ color }) => { badge.color = color; }
    },
    idle: {
      setDetectionInterval: (seconds) => { idleDetectionInterval = seconds; },
      onStateChanged: { addListener: (fn) => listeners.onIdleStateChanged.push(fn) }
    }
  };

  global.chrome = chromeMock;
  delete require.cache[require.resolve(BACKGROUND_PATH)];
  const bg = require(BACKGROUND_PATH);

  return {
    bg,
    store,
    alarms,
    notifications,
    listeners,
    badge,
    getIdleDetectionInterval: () => idleDetectionInterval
  };
}

test.describe('Healthy Breaks - Behavioral Tests', () => {
  test('install initializes all 7 breaks disabled, default settings, and zero daily count', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    expect(Object.keys(env.store.breaks)).toEqual([
      'eye', 'water', 'walk', 'posture', 'hand', 'mental', 'breathing'
    ]);
    for (const breakData of Object.values(env.store.breaks)) {
      expect(breakData.enabled).toBe(false);
      expect(breakData.status).toBe('paused');
    }
    expect(env.store.settings.theme).toBe('light');
    expect(env.store.settings.autoPauseIdle).toBe(true);
    expect(env.store.settings.workSchedule.enabled).toBe(false);
    expect(env.store.dailyStats.count).toBe(0);
    expect(env.badge.text).toBe('');
    expect(env.getIdleDetectionInterval()).toBe(300);
  });

  test('toggleBreak schedules alarm, updates green badge, and cleans state on disable', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    await env.bg.toggleBreak('eye', true);
    expect(env.store.breaks.eye.enabled).toBe(true);
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.alarms.has('break-eye')).toBe(true);
    expect(env.badge.text).toBe('1');
    expect(env.badge.bg).toBe('#22C55E');

    await env.bg.snoozeBreak('eye', 5);
    expect(env.store.breaks.eye.snoozeUntil).not.toBeNull();

    await env.bg.toggleBreak('eye', false);
    expect(env.store.breaks.eye.enabled).toBe(false);
    expect(env.store.breaks.eye.snoozeUntil).toBeNull();
    expect(env.store.breaks.eye.pausedRemainingMs).toBeNull();
    expect(env.alarms.has('break-eye')).toBe(false);
    expect(env.alarms.has('snooze-eye')).toBe(false);
    expect(env.badge.text).toBe('');
  });

  test('handleBreakTrigger shows notification & red badge; completeBreak clears notification, increments counter, and resets timer', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);

    await env.bg.handleBreakTrigger('eye');
    expect(env.store.breaks.eye.status).toBe('waiting');
    expect(env.notifications.size).toBe(1);
    expect(env.badge.text).toBe('!');
    expect(env.badge.bg).toBe('#ef4444');

    const stats = await env.bg.completeBreak('eye');
    expect(stats.count).toBe(1);
    expect(env.store.dailyStats.count).toBe(1);
    expect(env.notifications.size).toBe(0);
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.alarms.has('break-eye')).toBe(true);
    expect(env.badge.text).toBe('1');
    expect(env.badge.bg).toBe('#22C55E');
  });

  test('daily break counter resets automatically on a new date', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('water', true);

    const day1 = new Date(2026, 5, 10, 14, 0, 0);
    const day2 = new Date(2026, 5, 11, 9, 0, 0);

    await env.bg.completeBreak('water', day1);
    await env.bg.completeBreak('water', day1);
    expect((await env.bg.getDailyStats(day1)).count).toBe(2);

    // On the next day, getDailyStats resets to 0
    expect((await env.bg.getDailyStats(day2)).count).toBe(0);
    await env.bg.completeBreak('water', day2);
    expect((await env.bg.getDailyStats(day2)).count).toBe(1);
  });

  test('snooze notification button prevents onClosed race condition from resetting timer', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);
    await env.bg.handleBreakTrigger('eye');

    const notifId = Array.from(env.notifications.keys())[0];
    // Click button index 1 ("Snooze 5m") — our mock triggers onClosed synchronously during clear()
    for (const fn of env.listeners.onButtonClicked) {
      await fn(notifId, 1);
    }

    expect(env.store.breaks.eye.status).toBe('snoozed');
    expect(env.alarms.has('snooze-eye')).toBe(true);
    expect(env.alarms.has('break-eye')).toBe(false);
    // Snooze does not increment daily completed count
    expect(env.store.dailyStats.count).toBe(0);
  });

  test('pause and resume preserve exact remaining time and do not misclassify expired snooze', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);

    // Simulate 5m 30s elapsed out of 20m interval -> ~14m 30s remaining
    const now = Date.now();
    env.store.breaks.eye.lastTriggered = now - (5.5 * 60 * 1000);
    await env.bg.pauseBreak('eye');

    expect(env.store.breaks.eye.status).toBe('paused');
    const savedRemaining = env.store.breaks.eye.pausedRemainingMs;
    expect(savedRemaining).toBeGreaterThan(14 * 60 * 1000);
    expect(savedRemaining).toBeLessThanOrEqual(14.5 * 60 * 1000 + 500);

    await env.bg.resumeBreak('eye');
    expect(env.store.breaks.eye.status).toBe('active');
    const alarm = env.alarms.get('break-eye');
    expect(alarm.when).toBeDefined();
    expect(Math.abs(alarm.when - (Date.now() + savedRemaining))).toBeLessThan(1000);

    // Snooze -> expires into waiting -> pause -> resume should NOT enter snoozed
    await env.bg.snoozeBreak('eye', 5);
    await env.bg.handleSnoozeEnd('eye');
    expect(env.store.breaks.eye.status).toBe('waiting');
    expect(env.store.breaks.eye.snoozeUntil).toBeNull();

    await env.bg.pauseBreak('eye');
    await env.bg.resumeBreak('eye');
    expect(env.store.breaks.eye.status).toBe('active');
  });

  test('updateInterval validates input and clears stale pausedRemainingMs', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('water', true);

    await expect(env.bg.updateInterval('water', NaN)).rejects.toThrow();
    await expect(env.bg.updateInterval('water', 0)).rejects.toThrow();
    await expect(env.bg.updateInterval('water', 181)).rejects.toThrow();
    await expect(env.bg.updateInterval('water', 1.5)).rejects.toThrow();

    // Pause with 50m remaining, then change interval to 10m
    env.store.breaks.water.lastTriggered = Date.now() - (10 * 60 * 1000);
    await env.bg.pauseBreak('water');
    expect(env.store.breaks.water.pausedRemainingMs).toBeGreaterThan(40 * 60 * 1000);

    await env.bg.updateInterval('water', 10);
    expect(env.store.breaks.water.interval).toBe(10);
    expect(env.store.breaks.water.pausedRemainingMs).toBeNull();

    await env.bg.resumeBreak('water');
    const alarm = env.alarms.get('break-water');
    expect(alarm.when - Date.now()).toBeLessThanOrEqual(10 * 60 * 1000 + 500);
  });

  test('work schedule suppresses notifications outside active hours and supports overnight windows', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);

    await env.bg.updateSettings({
      workSchedule: { enabled: true, start: '09:00', end: '18:00' }
    });

    // Outside hours (20:30): no notification, silently rescheduled for next day 09:00 + 20m
    const evening = new Date(2026, 5, 10, 20, 30, 0);
    await env.bg.handleBreakTrigger('eye', evening);
    expect(env.notifications.size).toBe(0);
    expect(env.store.breaks.eye.status).toBe('active');
    const rescheduled = env.alarms.get('break-eye');
    const expectedFire = new Date(2026, 5, 11, 9, 20, 0).getTime();
    expect(rescheduled.when).toBe(expectedFire);

    // Inside hours (11:00): fires notification normally
    const midday = new Date(2026, 5, 10, 11, 0, 0);
    await env.bg.handleBreakTrigger('eye', midday);
    expect(env.notifications.size).toBe(1);
    expect(env.store.breaks.eye.status).toBe('waiting');

    // Overnight window check (22:00 - 06:00)
    const overnight = { enabled: true, start: '22:00', end: '06:00' };
    expect(env.bg.isWithinWorkSchedule(overnight, new Date(2026, 5, 10, 23, 30))).toBe(true);
    expect(env.bg.isWithinWorkSchedule(overnight, new Date(2026, 5, 11, 2, 0))).toBe(true);
    expect(env.bg.isWithinWorkSchedule(overnight, new Date(2026, 5, 11, 14, 0))).toBe(false);
  });

  test('idle/locked auto-pauses active breaks and auto-resumes only auto-paused breaks', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);
    await env.bg.toggleBreak('water', true);
    await env.bg.pauseBreak('water'); // manually paused

    await env.bg.handleIdleStateChange('locked');
    expect(env.store.breaks.eye.status).toBe('paused');
    expect(env.store.breaks.water.status).toBe('paused');
    expect(env.store.idlePausedBreaks).toEqual(['eye']);

    await env.bg.handleIdleStateChange('active');
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.store.breaks.water.status).toBe('paused'); // still manually paused
    expect(env.store.idlePausedBreaks).toEqual([]);

    // Disabled autoPauseIdle does not pause on idle
    await env.bg.updateSettings({ autoPauseIdle: false });
    await env.bg.handleIdleStateChange('idle');
    expect(env.store.breaks.eye.status).toBe('active');
  });

  test('restoreAlarms restarts enabled non-paused breaks cleanly on browser startup', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);
    await env.bg.toggleBreak('water', true);
    await env.bg.pauseBreak('water');
    await env.bg.handleBreakTrigger('eye'); // stale waiting state before browser closed

    await env.bg.restoreAlarms();
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.store.breaks.eye.waitingSince).toBeNull();
    expect(env.alarms.has('break-eye')).toBe(true);
    expect(env.store.breaks.water.status).toBe('paused'); // stays paused
    expect(env.alarms.has('break-water')).toBe(false);
  });

  test('1-minute interval catch-up fires notification once and survives badge errors', async () => {
    const env = createChromeMock();
    // Simulate a badge API failure to ensure notifications are never blocked by it
    global.chrome.action.setBadgeTextColor = async () => {
      throw new Error('Badge text color unsupported');
    };

    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);
    await env.bg.updateInterval('eye', 1);

    const alarm = env.alarms.get('break-eye');
    expect(alarm.when).toBe(env.store.breaks.eye.lastTriggered + 60 * 1000);

    // Simulate 1 minute passing and popup polling before Chrome fires the alarm
    const oneMinuteLater = new Date(env.store.breaks.eye.lastTriggered + 60 * 1000);
    await env.bg.checkOverdueBreaks(oneMinuteLater);
    expect(env.store.breaks.eye.status).toBe('waiting');
    expect(env.notifications.size).toBe(1);

    // Subsequent trigger (e.g. delayed Chrome alarm) must not create a duplicate notification
    await env.bg.handleBreakTrigger('eye', oneMinuteLater);
    expect(env.notifications.size).toBe(1);
  });

  test('disabling Work Hours resets timers that were deferred to tomorrow during Quiet Hours', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('mental', true);
    await env.bg.updateInterval('mental', 1);

    // Enable Work Hours outside current time (17:50 is outside 09:00-17:00)
    const evening = new Date(2026, 5, 10, 17, 50, 0);
    await env.bg.updateSettings({
      workSchedule: { enabled: true, start: '09:00', end: '17:00' }
    }, evening);

    // Timer expires during Quiet Hours -> deferred to tomorrow 09:00 + 1m
    await env.bg.handleBreakTrigger('mental', evening);
    expect(env.store.breaks.mental.lastTriggered).toBeGreaterThan(evening.getTime());

    // Disable Work Hours -> deferred timer must reset to 1 minute from now, not ~900+ minutes
    const oneMinLater = new Date(2026, 5, 10, 17, 51, 0);
    await env.bg.updateSettings({
      workSchedule: { enabled: false, start: '09:00', end: '17:00' }
    }, oneMinLater);

    expect(env.store.breaks.mental.lastTriggered).toBe(oneMinLater.getTime());
    const alarm = env.alarms.get('break-mental');
    expect(alarm.when).toBe(oneMinLater.getTime() + 60 * 1000);
  });

  test('clicking notification banner counts as Done while closing it resets without counting', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();
    await env.bg.toggleBreak('eye', true);
    await env.bg.handleBreakTrigger('eye');

    // Click the notification banner body -> marks Done and increments counter
    const notifId1 = Array.from(env.notifications.keys())[0];
    for (const fn of env.listeners.onClicked) {
      await fn(notifId1);
    }
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.store.dailyStats.count).toBe(1);
    expect(env.notifications.size).toBe(0);

    // Trigger again and close via X (onClosed) -> resets timer WITHOUT incrementing counter
    await env.bg.handleBreakTrigger('eye');
    const notifId2 = Array.from(env.notifications.keys())[0];
    for (const fn of env.listeners.onClosed) {
      await fn(notifId2, true);
    }
    expect(env.store.breaks.eye.status).toBe('active');
    expect(env.store.dailyStats.count).toBe(1);
  });
});
