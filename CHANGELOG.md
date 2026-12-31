# Changelog

All notable changes to the Healthy Breaks Chrome Extension will be documented in this file.

## [2.0.1]

### Added
- **Click notification banner to complete**: Clicking a desktop break notification banner directly now marks the break Done, increments today's break counter, and resets the timer (while dismissing via Close / `×` still resets without counting).
- Added behavioral test coverage for notification banner click vs. close (23 tests total).

## [2.0.0]

### Added
- **One-click Done button & notification click**: Due (`waiting`) break cards display a compact `Done` button in the card header, and clicking a desktop notification banner directly also marks the break Done.
- **Light & Dark theme toggle**: Manual Light/Dark theme switch in the header (defaults to Light), persisted locally.
- **Quick interval presets**: One-click `15m`, `20m`, `30m`, and `60m` chips placed next to the interval input inside each card.
- **Today's break counter**: Local-only footer counter tracking breaks completed today (resets automatically at midnight).
- **Quiet Hours / Work Schedule**: Optional active time window (supports daytime and overnight windows) that silently reschedules triggers outside active hours.
- **Auto-pause when away / screen locked**: Uses Chrome's `idle` permission to auto-pause active breaks on screen lock or 5 minutes of inactivity and auto-resume upon return.
- **Toolbar badge indicator**: Shows `!` (red) when a break is due, active count (green) when running, and clears when off/paused.
- **Keyboard & accessibility improvements**: Enter-to-save interval input, inline validation with `Saved ✓` feedback, ARIA labels, and keyboard card toggling.
- **Behavioral test suite**: Added 13 runtime behavioral tests in `tests/behavioral.spec.js` alongside the 10 validation tests (23 total).
- **Notification permission banner**: Displays a warning in the popup if Chrome/OS notification permissions are blocked.

### Fixed
- Merged concurrent `chrome.runtime.onInstalled` listeners to avoid storage race conditions.
- Cleared stale `snoozeUntil`, `pausedRemainingMs`, and `pausedAt` on break trigger, disable, reset, and interval updates.
- Fixed `resumeBreak` alarm drift by scheduling with exact `when` timestamp instead of rounding up with `Math.ceil`.
- Awaited `chrome.alarms.clear` before `chrome.alarms.create` across all handlers.
- Guarded actions on disabled breaks in both background and popup UI; disabled Master Controls when no breaks are enabled.
- Rejected empty/decimal/malformed interval inputs and fixed `setMasterInterval` storage overwrite.
- Fixed 1-second `"Ready"` flicker on popup open and preserved smooth CSS expand/collapse transitions.
- Removed unnecessary `web_accessible_resources` from `manifest.json` to prevent extension fingerprinting.
- Scheduled alarms using exact `when` timestamps, awaited `chrome.alarms.create`, added overdue break catch-up (`checkOverdueBreaks`), isolated badge updates from notification creation, and added a basic notification fallback.
- Reset timers deferred into a future work window when disabling or re-entering Work Hours (fixes multi-hour countdown display after exiting Quiet Hours).
- Removed unused `daisyui` dependency, dead `formatTime()` helper, and excluded `src/input.css` from production `dist/` builds.

## [1.0.1] - 2025-02-19

### Fixed
- **Snooze button race condition**: Fixed issue where clicking "Snooze 5m" on notifications would incorrectly reset the timer instead of snoozing for 5 minutes. The problem was a race condition between `onButtonClicked` and `onClosed` event listeners.

### Changed
- **Clickable caret icons**: Chevron icons in break cards are now clickable and toggle the settings panel, just like clicking the break title.

### Notes
- The Settings gear icon in Chrome notifications is automatically added by Chrome and cannot be hidden by extensions

## [1.0.0] - 2025-02-07

### Added
- Initial release of Healthy Breaks Chrome Extension
- Privacy-first health reminders with iOS-style design
- 7 break types: Eye Break, Water Break, Walk Break, Posture Check, Hand & Wrist Break, Mental Reset, Deep Breathing
- Master Controls for global actions (Reset All, Snooze All, Pause All)
- Chrome alarms and notifications system
- Pause/Resume functionality with exact time preservation
- Snooze functionality (5 minutes)
- Local Inter font (no external dependencies)
- 10 Playwright E2E tests
