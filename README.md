# YouTube Speed Control

A lightweight Chrome extension that provides precise control over YouTube video playback speed through an intuitive interface, customizable keyboard shortcuts, and independent per-tab speed management.

Built using Vanilla JavaScript and Chrome Extension Manifest V3, the extension leverages native browser APIs to deliver playback control without requiring external dependencies or backend services.

## Features

- **Precise Playback Control:** Adjust playback speed from 0.25× to 4× in increments of 0.25×.
- **Quick Speed Presets:** Choose from 10 predefined playback speeds.
- **Fine-Tuning Controls:** Increase, decrease, or reset playback speed instantly.
- **Keyboard Shortcuts:** Control playback speed without opening the extension popup.
- **Per-Tab Speed Memory:** Store and restore independent playback speeds for individual browser tabs.
- **On-Screen Indicator:** Display a temporary floating indicator whenever playback speed changes.
- **Dynamic Toolbar Badge:** Display playback speed on the extension icon.
- **Customizable Preferences:** Enable or disable speed memory and on-screen indicators.
- **Modern Dark Interface:** Clean and intuitive interface inspired by YouTube's dark theme.
- **Lightweight Architecture:** No external libraries, frameworks, or backend dependencies.

## Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript (ES6+) | Application logic and event handling |
| HTML5 | Popup interface structure |
| CSS3 | Styling, layouts, and animations |
| Manifest V3 | Chrome extension configuration |
| Chrome Scripting API | Webpage script execution |
| Chrome Storage API | Preference and session management |
| Chrome Commands API | Keyboard shortcut handling |
| HTML Media API | Native video playback control |

## System Architecture

The extension follows a modular, event-driven, client-side architecture consisting of three primary components:

### Popup Interface

Handles user interactions, speed selection, preference management, and dynamic interface updates.

### Background Service Worker

Manages keyboard shortcuts, browser-level events, script injection, and per-tab playback state.

### Content Script

Interacts directly with the YouTube DOM, monitors playback-rate changes, and renders the floating speed indicator.

## How It Works

1. The extension identifies and validates the active YouTube tab.
2. The Chrome Scripting API retrieves the current video playback rate.
3. User-selected playback speed is rounded and validated against predefined limits.
4. The extension modifies the native HTML5 video playbackRate property.
5. The content script detects the ratechange event and displays a floating speed indicator.
6. Playback preferences are stored using Chrome Storage APIs.
7. The popup interface and toolbar badge are updated.

## Installation

### Load Unpacked Extension

1. Clone the repository:

       git clone https://github.com/XREETESHX/youtube-speed-control.git
       cd youtube-speed-control

2. Open Google Chrome.
3. Navigate to chrome://extensions/.
4. Enable Developer Mode in the upper-right corner.
5. Click Load unpacked.
6. Select the project directory containing manifest.json.
7. Pin the extension to the Chrome toolbar.
8. Open a YouTube video and start controlling its playback speed.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Alt + Up Arrow | Increase speed by 0.25× |
| Alt + Down Arrow | Decrease speed by 0.25× |
| Alt + 0 | Reset speed to 1× |

Keyboard shortcuts can be customized through chrome://extensions/shortcuts.

## Project Structure

    youtube-speed-control/
    ├── icons/
    │   ├── icon16.png
    │   ├── icon48.png
    │   └── icon128.png
    ├── manifest.json
    ├── background.js
    ├── content.js
    ├── popup.html
    ├── popup.css
    ├── popup.js
    ├── icons.xml
    └── README.md

## Component Overview

| File | Description |
|---|---|
| manifest.json | Extension metadata, permissions, and command registration |
| background.js | Background events, keyboard shortcuts, and script injection |
| content.js | Video monitoring and floating speed indicator |
| popup.html | Extension popup structure |
| popup.css | Interface styling, responsive layouts, and animations |
| popup.js | Playback control, state management, and user interactions |
| icons/ | Extension branding and toolbar icons |

## Technical Highlights

- Event-driven programming using native browser events.
- Asynchronous JavaScript using Promises and async/await.
- Cross-context communication through Chrome message-passing APIs.
- Tab-specific state management using chrome.storage.session.
- Persistent preference management using chrome.storage.sync.
- Dynamic DOM manipulation and event listener management.
- Playback speed validation through rounding and clamping.
- Reduced script execution through separate slider input and change events.
- Lazy initialization of on-screen indicators.

## Privacy and Security

The extension performs playback control entirely within the browser. It does not require a remote backend, transmit video content, collect user credentials, or integrate third-party analytics.

Host permissions are restricted to YouTube domains, and active-tab URLs are validated before playback-control scripts are executed.

## Current Limitations

- Saved playback speeds are restored when the extension popup is opened.
- Video element detection currently uses periodic polling.
- Playback controls depend on the availability of a compatible HTML5 video element.
- Toolbar badge synchronization can be improved across multiple tabs.


---

Built with JavaScript and native Chrome Extension APIs.
