# NEXUS_OS v2.099

## Project idea

NEXUS_OS is a self-contained, interactive desktop simulator that blends the familiar layout of a 90s operating system with a neon-soaked cyberpunk interface. Users can open and manage desktop windows, investigate a small in-world mystery, compose sounds, draw pixel art, and personalize the system. The app runs entirely in the browser: it has no backend, and saves preferences, notes, and mystery progress locally.

## Original prompt

````
Build a fully functional, interactive, and visually striking Cyberpunk Retro OS Simulator web application ("NEXUS_OS v2.099") in React using Tailwind CSS and Lucide React icons.

### Visual Style & Atmosphere:
- Aesthetic: 90s retro desktop OS fused with dark cyberpunk terminal aesthetics (deep obsidian backgrounds, neon cyan/emerald/magenta accents, subtle CRT scanline overlay toggleable in settings, glowing borders, and monospace typography).
- Responsive layout: Works seamlessly on desktop (full draggable/resizable multi-window environment) and adapts cleanly to mobile/tablet screens (maximized app view with a bottom dock).

### Core Window Management System:
- Desktop grid with interactive icons (double-click or single-click to open) and a glowing bottom Taskbar with a "SYSTEM // START" menu, open window tabs, system audio mute toggle, and a live digital clock.
- Full window controls: Drag windows by their title bar, minimize to taskbar, maximize/restore, close, and bring clicked window to front (dynamic z-index management).
- Boot sequence: A fast, skippable 2-second BIOS/Cyberpunk boot animation on initial load.

### Built-in Interactive Mini-Apps (5+ functional apps):
1. **CYBER_TERMINAL (CLI):** Interactive command-line shell with command history (up/down arrows) and working commands: `help`, `ls`, `cat <filename>`, `whoami`, `scan` (simulated network trace animation), `matrix` (toggles digital rain background), `clear`, and a hidden `decrypt` puzzle command.
2. **FILE_EXPLORER & CASE_FILES:** Virtual file system with folders (`Documents`, `Encrypted`, `System`, `Trash`). Includes a mini-mystery narrative where the user reads text logs, inspects clues, and finds a 4-digit passcode hidden in the Trash/Encrypted files to unlock a secret `TOP_SECRET.exe` file.
3. **SYNTH_WAVE_DECK (Audio Synthesizer):** Built using the browser's native Web Audio API (no external audio files required). Features a 4-track, 8-step beat sequencer, playable mini synth keyboard, BPM slider, and real-time HTML5 Canvas audio waveform visualizer.
4. **PIXEL_NET_PAINT:** A functional 16x16 / 32x32 pixel art drawing canvas with neon color palette, eraser, clear button, grid toggle, and PNG export.
5. **SYS_SETTINGS & MONITOR:** Real-time simulated CPU/RAM usage graphs, wallpaper theme switcher (Cyber Cyan, Matrix Green, Synthwave Sunset, Classic Win95), and CRT scanline toggle.

### Polish & Technical Details:
- Synthesize subtle retro UI sound effects (window open, click, error beep, unlock chime) using Web Audio API (with a mute toggle in the taskbar).
- Persist settings, created notes/files, and unlocked secrets in `localStorage`.
- Ensure clean, modular React component architecture with zero external backend dependencies so it deploys out-of-the-box to Vercel.
````

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

This project has **not been deployed yet**. To publish it yourself:

1. Import the Git repository into Vercel.
2. Set **Root Directory** to `bonus task`.
3. Use the Vite defaults: **Build Command** `npm run build`, **Output Directory** `dist`, and no environment variables.
4. Select **Deploy**. Vercel will provide the published URL when the deployment finishes.
