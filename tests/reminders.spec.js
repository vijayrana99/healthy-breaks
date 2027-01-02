const { test, expect } = require('@playwright/test');
const path = require('path');

const BACKGROUND_PATH = path.join(__dirname, '..', 'src', 'background.js');

function createChromeMock() {
  const store = {};
  const alarms = new Map();
  const notifications = new Map();
  const openedTabs = [];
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

  global.chrome = {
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
          if (typeof keys === 'string') return { [keys]: store[keys] };
          if (Array.isArray(keys)) {
            const out = {};
            for (const k of keys) out[k] = store[k];
            return out;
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
      create: async (name, info) => { alarms.set(name, { name, ...info }); },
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
        if (existed) {
          for (const fn of listeners.onClosed) fn(id, true);
        }
      },
      getAll: (cb) => {
        const obj = {};
        for (const [k, v] of notifications.entries()) obj[k] = v;
        cb(obj);
      }
    },
    tabs: {
      create: (opts) => { openedTabs.push(opts.url); }
    },
    action: {
      setBadgeText: async ({ text }) => { badge.text = text; },
      setBadgeBackgroundColor: async ({ color }) => { badge.bg = color; },
      setBadgeTextColor: async ({ color }) => { badge.color = color; }
    },
    idle: {
      setDetectionInterval: () => {},
      onStateChanged: { addListener: (fn) => listeners.onIdleStateChanged.push(fn) }
    }
  };

  delete require.cache[require.resolve(BACKGROUND_PATH)];
  const bg = require(BACKGROUND_PATH);

  return { bg, store, alarms, notifications, openedTabs, listeners, badge };
}

test.describe('Healthy Breaks - Custom Reminders & Workdays', () => {
  test('validates reminder creation, URLs, and supports edit/delete without affecting breaks', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    await expect(env.bg.createReminder({ title: '   ', dueAt: Date.now() + 60000 })).rejects.toThrow();
    await expect(env.bg.createReminder({
      title: 'Bad URL',
      dueAt: Date.now() + 60000,
      url: 'javascript:alert(1)'
    })).rejects.toThrow();
    await expect(env.bg.createReminder({
      title: 'Bad Custom Repeat',
      dueAt: Date.now() + 60000,
      repeat: { type: 'custom', intervalMinutes: 0 }
    })).rejects.toThrow();

    const dueAt = Date.now() + 30 * 60 * 1000;
    const rem = await env.bg.createReminder({
      title: 'Pay Electricity Bill',
      notes: 'Monthly autopay check',
      url: 'example.com/pay',
      label: 'work',
      dueAt,
      snoozeMinutes: 15,
      priority: true
    });

    expect(rem.url).toBe('https://example.com/pay');
    expect(rem.status).toBe('scheduled');
    expect(env.alarms.get(`reminder-${rem.id}`).when).toBe(dueAt);

    // Edit reminder
    const updated = await env.bg.updateReminder(rem.id, { title: 'Pay Water Bill', label: 'personal' });
    expect(updated.title).toBe('Pay Water Bill');
    expect(updated.label).toBe('personal');

    // Delete reminder
    await env.bg.deleteReminder(rem.id);
    expect(env.store.reminders).toHaveLength(0);
    expect(env.alarms.has(`reminder-${rem.id}`)).toBe(false);
  });

  test('one-time reminder triggers notification & red badge, stays due on close, and opens URL on banner click', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    const now = new Date(2027, 0, 5, 10, 0, 0);
    const rem = await env.bg.createReminder({
      title: 'Join Standup',
      url: 'https://meet.example.com/abc',
      dueAt: now.getTime() + 60000,
      snoozeMinutes: 15
    }, now);

    // Trigger alarm
    const triggerTime = new Date(now.getTime() + 60000);
    await env.bg.handleReminderTrigger(rem.id, triggerTime);

    expect(env.store.reminders[0].status).toBe('due');
    expect(env.notifications.size).toBe(1);
    expect(env.badge.text).toBe('!');
    expect(env.badge.bg).toBe('#ef4444');

    // Dismissing banner via Close (onClosed) keeps custom reminder Due! in popup
    const notifId = Array.from(env.notifications.keys())[0];
    for (const fn of env.listeners.onClosed) {
      await fn(notifId, true);
    }
    expect(env.store.reminders[0].status).toBe('due');

    // Clicking the notification banner completes the one-time reminder and opens URL
    for (const fn of env.listeners.onClicked) {
      await fn(notifId);
    }
    expect(env.store.reminders[0].status).toBe('completed');
    expect(env.store.reminders[0].completedAt).not.toBeNull();
    expect(env.openedTabs).toEqual(['https://meet.example.com/abc']);
    expect(env.badge.text).toBe('');
  });

  test('recurring reminders advance correctly across daily, weekdays, weekly, monthly, and custom intervals', async () => {
    const env = createChromeMock();

    // Friday Jan 8, 2027 09:00 -> weekdays next occurrence must be Monday Jan 11, 2027 09:00
    const fri = new Date(2027, 0, 8, 9, 0, 0).getTime();
    const nextWeekday = env.bg.computeNextOccurrence(fri, { type: 'weekdays', intervalMinutes: null }, fri);
    const nextWeekdayDate = new Date(nextWeekday);
    expect(nextWeekdayDate.getDay()).toBe(1); // Monday
    expect(nextWeekdayDate.getDate()).toBe(11);
    expect(nextWeekdayDate.getHours()).toBe(9);

    // Monthly clamping: Jan 31, 2027 -> Feb 28, 2027 (2027 is non-leap year)
    const jan31 = new Date(2027, 0, 31, 14, 30, 0).getTime();
    const nextMonth = env.bg.computeNextOccurrence(jan31, { type: 'monthly', intervalMinutes: null }, jan31);
    const nextMonthDate = new Date(nextMonth);
    expect(nextMonthDate.getMonth()).toBe(1); // February
    expect(nextMonthDate.getDate()).toBe(28);
    expect(nextMonthDate.getHours()).toBe(14);
    expect(nextMonthDate.getMinutes()).toBe(30);

    // Custom interval: +45 minutes
    const base = new Date(2027, 0, 5, 10, 0, 0).getTime();
    const nextCustom = env.bg.computeNextOccurrence(base, { type: 'custom', intervalMinutes: 45 }, base);
    expect(nextCustom).toBe(base + 45 * 60 * 1000);

    // Completing a recurring reminder reschedules instead of moving to completed
    for (const fn of env.listeners.onInstalled) await fn();
    const rem = await env.bg.createReminder({
      title: 'Take Vitamins',
      dueAt: fri,
      repeat: { type: 'weekdays' }
    }, new Date(fri - 1000));

    await env.bg.handleReminderTrigger(rem.id, new Date(fri));
    await env.bg.completeReminder(rem.id, {}, new Date(fri + 1000));
    expect(env.store.reminders[0].status).toBe('scheduled');
    expect(new Date(env.store.reminders[0].dueAt).getDay()).toBe(1);
    expect(env.alarms.has(`reminder-${rem.id}`)).toBe(true);
  });

  test('snooze via notification button and pause/resume work cleanly', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    const now = new Date(2027, 0, 5, 10, 0, 0);
    const rem = await env.bg.createReminder({
      title: 'Stretch Neck',
      dueAt: now.getTime() + 60000,
      repeat: { type: 'daily' },
      snoozeMinutes: 15
    }, now);

    // Snoozing a future scheduled reminder (not yet due) should be ignored
    const ignoredSnooze = await env.bg.snoozeReminder(rem.id, 15, now);
    expect(ignoredSnooze).toBeNull();
    expect(env.store.reminders[0].status).toBe('scheduled');

    await env.bg.handleReminderTrigger(rem.id, new Date(now.getTime() + 60000));
    const notifId = Array.from(env.notifications.keys())[0];

    // Click button index 1 ("Snooze 15m")
    for (const fn of env.listeners.onButtonClicked) {
      await fn(notifId, 1);
    }
    expect(env.store.reminders[0].status).toBe('snoozed');
    expect(env.alarms.has(`reminder-snooze-${rem.id}`)).toBe(true);

    // Pause clears alarms
    await env.bg.pauseReminder(rem.id);
    expect(env.store.reminders[0].status).toBe('paused');
    expect(env.alarms.has(`reminder-snooze-${rem.id}`)).toBe(false);

    // Resume after dueAt passed -> advances repeating reminder to next future occurrence
    const twoDaysLater = new Date(2027, 0, 7, 12, 0, 0);
    await env.bg.resumeReminder(rem.id, twoDaysLater);
    expect(env.store.reminders[0].status).toBe('scheduled');
    expect(env.store.reminders[0].dueAt).toBeGreaterThan(twoDaysLater.getTime());
    expect(env.alarms.has(`reminder-${rem.id}`)).toBe(true);
  });

  test('restoreReminderAlarms prunes >90d completed items and catches up missed reminders on startup', async () => {
    const env = createChromeMock();
    for (const fn of env.listeners.onInstalled) await fn();

    const now = new Date(2027, 5, 1, 10, 0, 0);
    const oldCompletedAt = now.getTime() - (95 * 24 * 60 * 60 * 1000);
    const recentCompletedAt = now.getTime() - (10 * 24 * 60 * 60 * 1000);

    env.store.reminders = [
      {
        id: 'rem_old',
        title: 'Old Task',
        notes: '',
        url: '',
        label: 'none',
        dueAt: oldCompletedAt,
        repeat: { type: 'none', intervalMinutes: null },
        snoozeMinutes: 15,
        priority: false,
        status: 'completed',
        snoozeUntil: null,
        completedAt: oldCompletedAt,
        createdAt: oldCompletedAt
      },
      {
        id: 'rem_recent',
        title: 'Recent Task',
        notes: '',
        url: '',
        label: 'work',
        dueAt: recentCompletedAt,
        repeat: { type: 'none', intervalMinutes: null },
        snoozeMinutes: 15,
        priority: false,
        status: 'completed',
        snoozeUntil: null,
        completedAt: recentCompletedAt,
        createdAt: recentCompletedAt
      },
      {
        id: 'rem_missed',
        title: 'Missed Doctor Call',
        notes: '',
        url: '',
        label: 'health',
        dueAt: now.getTime() - 10 * 60 * 1000,
        repeat: { type: 'none', intervalMinutes: null },
        snoozeMinutes: 15,
        priority: true,
        status: 'scheduled',
        snoozeUntil: null,
        completedAt: null,
        createdAt: now.getTime() - 60 * 60 * 1000
      }
    ];

    await env.bg.restoreReminderAlarms(now);

    expect(env.store.reminders.map(r => r.id)).toEqual(['rem_recent', 'rem_missed']);
    const missed = env.store.reminders.find(r => r.id === 'rem_missed');
    expect(missed.status).toBe('due');
    expect(env.notifications.size).toBe(1);
  });

  test('Work Hours weekday selector skips weekends and schedules next Monday', async () => {
    const env = createChromeMock();
    const monFri = { enabled: true, start: '09:00', end: '18:00', days: [1, 2, 3, 4, 5] };

    // Saturday Jan 9, 2027 11:00 -> outside Mon-Fri work schedule
    const saturday = new Date(2027, 0, 9, 11, 0, 0);
    expect(env.bg.isWithinWorkSchedule(monFri, saturday)).toBe(false);

    // Next work window start -> Monday Jan 11, 2027 09:00
    const nextStart = new Date(env.bg.getNextWorkWindowStart(monFri, saturday));
    expect(nextStart.getDay()).toBe(1);
    expect(nextStart.getDate()).toBe(11);
    expect(nextStart.getHours()).toBe(9);
    expect(nextStart.getMinutes()).toBe(0);

    // Monday Jan 11, 2027 11:00 -> inside Mon-Fri work schedule
    const monday = new Date(2027, 0, 11, 11, 0, 0);
    expect(env.bg.isWithinWorkSchedule(monFri, monday)).toBe(true);
  });
});
