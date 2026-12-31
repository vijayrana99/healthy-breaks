# Healthy Breaks

A privacy-first Chrome extension for health reminders with a modern iOS-style design. All data stays on your device - works completely offline.

## Features

- **Eye Break**: 20-20-20 Rule (every 20 mins, look 20ft away for 20s)
- **Water Break**: Stay hydrated with hourly reminders
- **Walk Break**: Walk and stretch every hour
- **Posture Check**: Maintain good posture with 30-minute checks
- **Hand & Wrist Break**: Prevent RSI with regular hand exercises
- **Mental Reset**: Take mindful breaks for mental clarity
- **Deep Breathing**: Practice breathing exercises for relaxation
- **Light & Dark Theme**: Manual Light/Dark theme switch in the header (defaults to Light)
- **One-Click Done & Daily Counter**: Complete due breaks right from the card header and track breaks taken today (resets at midnight)
- **Quick Interval Presets**: One-click `15m`, `20m`, `30m`, and `60m` chips alongside custom intervals (`1–180` min)
- **Work Hours (Quiet Hours)**: Optional daily active window (daytime or overnight) to silence reminders outside work hours
- **Auto-Pause When Away**: Automatically pauses active timers on screen lock or 5 minutes of inactivity and resumes upon return
- **Toolbar Badge Indicator**: Shows active break count (green) or `!` (red) when a break is due

## Design Highlights

- **Compact iOS-Style UI**: Clean, modern Light & Dark interface with smooth animations
- **Smooth Toggle Switches**: Custom CSS toggles with spring animation
- **Hidden Scrollbar**: Clean look while maintaining scroll functionality
- **Local Inter Font**: Professional typography, no external dependencies
- **Lucide Icons**: Crisp inline SVG icons for all break types
- **Master Controls & Preferences**: Reset All, Snooze All, Pause/Resume All, Work Hours, and Auto-Pause controls in one card
- **Keyboard Accessible**: Full keyboard navigation and Enter-to-save interval input

## Installation

### Developer Mode

1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the extension folder

### Chrome Web Store

Search for **Healthy Breaks** on the Chrome Web Store to install directly.

## Usage

1. Click the extension icon in the Chrome toolbar
2. Enable the breaks you want by toggling the iOS-style switches (or switch Light/Dark theme via the header button)
3. Click on a break card to expand and configure:
   - Click a quick preset (`15m`, `20m`, `30m`, `60m`) or enter a custom interval (1–180 minutes) and press Enter / Update
   - Reset, snooze, or pause/resume individual breaks
4. When a break is due, click **Done** right on the card header (or on the desktop notification) to log it in today's counter and reset the timer
5. Use **Master Controls** at the bottom for global actions & preferences:
   - **Reset / Snooze / Pause (Resume)**: Control all enabled breaks at once
   - **Work Hours**: Set an active schedule so reminders stay silent outside work hours
   - **Auto-pause when away**: Automatically pause on screen lock or 5 minutes idle and resume when you return

## Privacy

🔒 **No data leaves your device**. All settings are stored locally using Chrome's `storage.local` API. No analytics, no tracking, no external servers.

🌐 **Works Offline**: All assets (fonts, CSS, icons) are bundled locally. No CDN dependencies.

## Development

### Prerequisites

- Node.js 16+
- Chrome browser

### Setup

```bash
npm install
```

### Testing

Run E2E tests with Playwright:

```bash
npm test              # Run all tests
npm run test:ui       # Run with UI mode
npm run test:debug    # Debug mode
```

### File Structure

```
├── manifest.json              # Extension manifest (MV3)
├── src/
│   ├── background.js          # Service worker with alarm logic
│   ├── popup.html             # Extension popup UI (iOS-style)
│   ├── popup.js               # Popup logic and state management
│   ├── input.css              # Tailwind source styles
│   ├── tailwind.min.css       # Bundled CSS (local, CSP-compliant)
│   ├── fonts/                 # Local Inter font files
│   │   ├── Inter-Regular.ttf
│   │   ├── Inter-Medium.ttf
│   │   ├── Inter-SemiBold.ttf
│   │   └── Inter-Bold.ttf
│   └── icons/                 # Extension icons
│       ├── icon16.png
│       ├── icon48.png
│       └── icon128.png
├── tests/
│   ├── healthy-breaks.spec.js # Static validation tests (10 tests)
│   └── behavioral.spec.js     # Runtime behavioral tests (13 tests)
├── docs/
│   └── plans/
│       └── 2025-02-07-healthy-breaks-implementation.md
├── AGENTS.md                  # Comprehensive AI agent guide
├── build.sh                   # Production build script
├── .gitignore                 # Excludes dev files from production
├── tailwind.config.js         # Tailwind configuration
├── package.json
├── playwright.config.js
└── README.md                  # This file
```

### Regenerate Tailwind CSS

After modifying HTML classes or adding new UI components:

```bash
npx tailwindcss -i ./src/input.css -o ./src/tailwind.min.css --minify
```

**Why local Tailwind?** The CSS file is bundled locally for Content Security Policy (CSP) compliance and offline functionality.

### Production Build

Create a minimal production package (excludes dev dependencies):

```bash
# Build production files
./build.sh

# Create distribution zip
cd dist && zip -r ../healthy-breaks.zip .
```

**Size:** Production zip is ~825KB (vs ~43MB with dev dependencies)

**Includes:**
- `manifest.json`
- `src/` (HTML, JS, CSS, fonts, icons)
- `README.md`

## Technical Stack

- **Manifest V3**: Chrome Extension with modern API
- **Tailwind CSS**: Utility-first CSS framework (bundled locally)
- **Inter Font**: Professional typography (self-hosted, 4 weights)
- **Lucide Icons**: Beautiful SVG icons (inlined)
- **Chrome APIs**: alarms, storage, notifications, idle
- **Playwright**: Validation & behavioral test suite (23 tests)

### Design System

**Colours:**
- Light Background: `#f2f2f7` / Dark Background: `#000000`
- Light Card Background: `#FFFFFF` / Dark Card Background: `#1c1c1e`
- Brand Green: `#22C55E`
- Eye Break: `#92400e` (amber-800)
- Water Break: `#3b82f6` (blue-500)
- Walk Break: `#4b5563` (gray-600)
- Posture Check: `#8b5cf6` (violet-500)
- Hand & Wrist: `#f97316` (orange-500)
- Mental Reset: `#06b6d4` (cyan-500)
- Deep Breathing: `#10b981` (emerald-500)

**Typography:**
- Font: Inter (400, 500, 600, 700)
- Header Title: 16px (`text-base`)
- Break Card Title: 14px (`text-sm`)
- Secondary / Countdown Text: 12px (`text-xs`)

**Animations:**
- Toggle Switch: 0.35s cubic-bezier spring animation
- Card Expand: 0.3s ease height transition
- Hover Effects: 0.2s ease transitions

## Browser Support

- Chrome 88+
- Edge 88+
- Any Chromium-based browser supporting Manifest V3

## License

MIT License

## Acknowledgments

- Inter font by Rasmus Andersson
- Lucide icons by the Lucide team
- Tailwind CSS by Adam Wathan and team
