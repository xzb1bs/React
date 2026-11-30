import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, AppWindow, AudioLines, BatteryCharging, Check, ChevronDown, ChevronRight,
  Code2, Download, File, FileText, Folder, FolderOpen, Grid2X2, HardDrive, Headphones,
  LockKeyhole, Maximize2, Minus, Monitor, Palette, Power, Search, Settings2, ShieldAlert,
  Sparkles, Terminal, Trash2, Volume2, VolumeX, Wifi, X,
} from 'lucide-react';

const APP_LIST = [
  { id: 'terminal', title: 'CYBER_TERMINAL', short: 'Terminal', icon: Terminal, tint: 'mint' },
  { id: 'explorer', title: 'FILE_EXPLORER', short: 'Files', icon: FolderOpen, tint: 'blue' },
  { id: 'synth', title: 'SYNTH_WAVE_DECK', short: 'Synth', icon: AudioLines, tint: 'pink' },
  { id: 'paint', title: 'PIXEL_NET_PAINT', short: 'Pixel paint', icon: Palette, tint: 'purple' },
  { id: 'settings', title: 'SYS_SETTINGS', short: 'Settings', icon: Settings2, tint: 'orange' },
  { id: 'notes', title: 'DATA_PAD', short: 'Notes', icon: FileText, tint: 'blue' },
];

const DEFAULT_SETTINGS = { theme: 'cyan', scanlines: true };
const THEMES = {
  cyan: { label: 'CYBER CYAN', color: '#53f5e8', secondary: '#b6ff78', background: 'linear-gradient(137deg,#111b29 0%,#101722 41%,#0b1119 72%,#151528 100%)' },
  green: { label: 'MATRIX GREEN', color: '#a4ff70', secondary: '#5dffb4', background: 'linear-gradient(140deg,#0b2018 0%,#0c1917 48%,#07120e 100%)' },
  sunset: { label: 'SYNTHWAVE', color: '#ff75c3', secondary: '#ffb86b', background: 'linear-gradient(140deg,#21142c 0%,#27162a 42%,#111522 100%)' },
  classic: { label: 'CLASSIC 95', color: '#b9c9ff', secondary: '#b6ff78', background: 'linear-gradient(140deg,#253a63 0%,#162546 48%,#101a32 100%)' },
};

const INITIAL_FILES = {
  Documents: [
    { name: 'readme.txt', kind: 'text', content: 'NEXUS_OS // USER ARCHIVE\n\nWelcome to the last safe node.\nSomeone has been leaving breadcrumbs in the system logs.\nCheck the recent access report, then search the Trash.' },
    { name: 'access_log.txt', kind: 'text', content: 'ACCESS LOG :: 02:14 AM\n\nOperator K left in a hurry.\nThe archive key is the month and day of the blackout.\nHint: April is the fourth month. The old city blackout was on the 17th.' },
    { name: 'notes.txt', kind: 'text', content: 'A note from the previous sysadmin:\n\n"Nothing is ever really deleted. The Trash remembers what the system forgets."' },
  ],
  Encrypted: [
    { name: 'vault.lock', kind: 'locked', content: 'Encrypted archive. A four-digit key is required.' },
    { name: 'TOP_SECRET.exe', kind: 'secret', content: 'CLASSIFIED // PROJECT AFTERLIGHT\n\nThe signal is real. The city is not offline — it is listening.\n\nYou found the hidden transmission. Keep this key safe: NEXUS-0417.' },
  ],
  System: [
    { name: 'kernel.log', kind: 'text', content: 'KERNEL :: NODE 07\nBoot integrity: stable\nMemory check: passed\nUnknown signal: detected\nConnection: encrypted' },
    { name: 'system.cfg', kind: 'text', content: 'OS_VERSION=NEXUS_OS_2.099\nREGION=NEON_DISTRICT\nUPLINK=OFFLINE\nUSER=guest' },
  ],
  Trash: [
    { name: 'deleted_fragment.txt', kind: 'text', content: 'Recovered fragment // file integrity 63%\n\n...blackout on 04/17...\n...vault key cached before shutdown...\n\nThe four digits are the month followed by the day.' },
  ],
};

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? { ...fallback, ...JSON.parse(stored) } : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from local storage.`, error);
    return fallback;
  }
}

function App() {
  const [settings, setSettings] = useState(() => readStored('nexus-settings', DEFAULT_SETTINGS));
  const [userFiles, setUserFiles] = useState(() => readStored('nexus-files', { 'New note.txt': '' }));
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem('nexus-unlocked') === 'true');
  const [windows, setWindows] = useState([]);
  const [focused, setFocused] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [booting, setBooting] = useState(true);
  const [matrix, setMatrix] = useState(false);
  const [now, setNow] = useState(new Date());
  const [nextZ, setNextZ] = useState(4);
  const [soundReady, setSoundReady] = useState(false);
  const drag = useRef(null);
  const audioContext = useRef(null);
  const masterGain = useRef(null);
  const bootTimer = useRef(null);

  useEffect(() => {
    bootTimer.current = window.setTimeout(() => setBooting(false), 1850);
    return () => window.clearTimeout(bootTimer.current);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('nexus-settings', JSON.stringify(settings));
      localStorage.setItem('nexus-files', JSON.stringify(userFiles));
      localStorage.setItem('nexus-unlocked', String(unlocked));
    } catch (error) {
      console.error('Unable to persist NEXUS_OS data.', error);
    }
  }, [settings, userFiles, unlocked]);

  const initAudio = useCallback(() => {
    if (audioContext.current) {
      if (audioContext.current.state === 'suspended') audioContext.current.resume();
      return audioContext.current;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    const context = new AudioContextClass();
    const gain = context.createGain();
    gain.gain.value = muted ? 0 : 0.18;
    gain.connect(context.destination);
    audioContext.current = context;
    masterGain.current = gain;
    setSoundReady(true);
    return context;
  }, [muted]);

  const playTone = useCallback((frequency = 660, duration = 0.08, type = 'sine', volume = 0.3) => {
    const context = initAudio();
    if (!context || !masterGain.current || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(masterGain.current);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }, [initAudio, muted]);

  useEffect(() => {
    if (masterGain.current) masterGain.current.gain.setTargetAtTime(muted ? 0 : 0.18, audioContext.current.currentTime, 0.03);
  }, [muted]);

  const openApp = (id) => {
    const app = APP_LIST.find((item) => item.id === id);
    if (!app) return;
    if (windows.some((item) => item.id === id)) {
      focusWindow(id);
      setStartOpen(false);
      playTone(740, 0.07, 'triangle', 0.18);
      return;
    }
    setWindows((current) => {
      const offset = (current.length % 5) * 28;
      return [...current, {
        id, title: app.title, x: Math.max(12, 118 + offset), y: Math.max(20, 54 + offset),
        width: id === 'synth' ? 770 : id === 'explorer' ? 680 : id === 'paint' ? 650 : 620,
        height: id === 'synth' ? 540 : id === 'paint' ? 550 : 490,
        z: nextZ, minimized: false, maximized: false,
      }];
    });
    setFocused(id);
    setNextZ((z) => z + 1);
    setStartOpen(false);
    playTone(740, 0.07, 'triangle', 0.18);
  };

  const patchWindow = (id, patch) => setWindows((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));

  const focusWindow = (id) => {
    setFocused(id);
    setWindows((current) => {
      const ordered = [...current].sort((left, right) => left.z - right.z);
      const focusedWindow = ordered.find((item) => item.id === id);
      if (!focusedWindow) return current;
      const stack = [...ordered.filter((item) => item.id !== id), focusedWindow];
      return stack.map((item, index) => ({ ...item, z: index + 4, minimized: item.id === id ? false : item.minimized }));
    });
    setNextZ(windows.length + 4);
  };

  const closeWindow = (id) => {
    setWindows((current) => current.filter((item) => item.id !== id));
    if (focused === id) setFocused(windows.filter((item) => item.id !== id).at(-1)?.id ?? null);
    playTone(370, 0.06, 'triangle', 0.12);
  };

  const reboot = () => {
    setWindows([]);
    setFocused(null);
    setMatrix(false);
    setBooting(true);
    window.clearTimeout(bootTimer.current);
    bootTimer.current = window.setTimeout(() => setBooting(false), 1850);
  };

  const beginDrag = (event, item) => {
    if (event.button !== 0 || item.maximized || event.target.closest('button')) return;
    focusWindow(item.id);
    drag.current = { id: item.id, type: 'move', startX: event.clientX, startY: event.clientY, x: item.x, y: item.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePointer = (event) => {
    const currentDrag = drag.current;
    if (!currentDrag) return;
    const windowItem = windows.find((item) => item.id === currentDrag.id);
    if (!windowItem) return;
    const dx = event.clientX - currentDrag.startX;
    const dy = event.clientY - currentDrag.startY;
    if (currentDrag.type === 'move') {
      patchWindow(currentDrag.id, {
        x: Math.max(0, Math.min(window.innerWidth - 80, currentDrag.x + dx)),
        y: Math.max(0, Math.min(window.innerHeight - 130, currentDrag.y + dy)),
      });
    } else {
      patchWindow(currentDrag.id, {
        width: Math.max(340, Math.min(window.innerWidth - currentDrag.x, currentDrag.width + dx)),
        height: Math.max(280, Math.min(window.innerHeight - currentDrag.y - 54, currentDrag.height + dy)),
      });
    }
  };

  const finishPointer = () => { drag.current = null; };

  const beginResize = (event, item) => {
    event.stopPropagation();
    focusWindow(item.id);
    drag.current = { id: item.id, type: 'resize', startX: event.clientX, startY: event.clientY, width: item.width, height: item.height, x: item.x, y: item.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const unlockVault = (code) => {
    if (code === '0417') {
      setUnlocked(true);
      playTone(880, 0.12, 'sine', 0.22);
      window.setTimeout(() => playTone(1174, 0.18, 'sine', 0.2), 100);
      return true;
    }
    playTone(180, 0.14, 'square', 0.16);
    return false;
  };

  const appContent = (id) => {
    const shared = { playTone, unlocked, unlockVault, matrix, setMatrix, userFiles, setUserFiles };
    switch (id) {
      case 'terminal': return <TerminalApp {...shared} />;
      case 'explorer': return <ExplorerApp {...shared} />;
      case 'synth': return <SynthApp {...shared} audioContext={audioContext} masterGain={masterGain} muted={muted} initAudio={initAudio} />;
      case 'paint': return <PaintApp playTone={playTone} />;
      case 'settings': return <SettingsApp settings={settings} setSettings={setSettings} unlocked={unlocked} />;
      case 'notes': return <NotesApp userFiles={userFiles} setUserFiles={setUserFiles} playTone={playTone} />;
      default: return null;
    }
  };

  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  const overlayZ = Math.max(40, ...windows.map((item) => item.z + 1));

  return (
    <main
      className={`desktop theme-${settings.theme}${settings.scanlines ? ' scanlines' : ''}${matrix ? ' matrix-mode' : ''}`}
      style={{ '--accent': THEMES[settings.theme]?.color ?? THEMES.cyan.color, '--accent-2': THEMES[settings.theme]?.secondary ?? THEMES.cyan.secondary, '--wallpaper': THEMES[settings.theme]?.background ?? THEMES.cyan.background }}
      onPointerMove={movePointer}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onPointerDownCapture={(event) => {
        if (event.target.closest('button')) playTone(680, 0.025, 'sine', 0.025);
      }}
      onPointerDown={() => { if (startOpen) setStartOpen(false); }}
    >
      <div className="wallpaper-grid" aria-hidden="true" />
      {matrix && <MatrixRain />}
      <header className="desktop-header" style={{ zIndex: overlayZ }}>
        <div className="brand-lockup"><span className="brand-mark"><Activity size={17} /></span><span>NEXUS<span className="brand-muted">_OS</span></span><i>v2.099</i></div>
        <div className="header-status"><span><span className="status-dot" /> SYS ONLINE</span><span><Wifi size={13} /> NODE 07</span><span><BatteryCharging size={14} /> 92%</span></div>
        <div className="header-right"><span>NEON DISTRICT / UTC+9</span><span className="header-time">{time}</span></div>
      </header>

      <section className="desktop-icons" aria-label="Desktop applications">
        {APP_LIST.map((app) => {
          const Icon = app.icon;
          return (
            <button type="button" className="desktop-icon" key={app.id} onClick={() => openApp(app.id)}>
              <span className={`desktop-icon-graphic ${app.tint}`}><Icon size={22} strokeWidth={1.7} /></span>
              <span>{app.short}</span>
            </button>
          );
        })}
        <button type="button" className="desktop-icon" onClick={() => openApp('explorer')}>
          <span className="desktop-icon-graphic red"><Trash2 size={21} strokeWidth={1.7} /></span>
          <span>Trash</span>
        </button>
      </section>

      {windows.filter((item) => !item.minimized).map((item) => (
        <section
          key={item.id}
          className={`app-window${focused === item.id ? ' is-focused' : ''}${item.maximized ? ' is-maximized' : ''}`}
          style={{
            left: item.maximized ? 12 : item.x,
            top: item.maximized ? 52 : item.y,
            width: item.maximized ? 'calc(100vw - 24px)' : item.width,
            height: item.maximized ? 'calc(100vh - 118px)' : item.height,
            zIndex: item.z,
          }}
          onPointerDown={() => focusWindow(item.id)}
        >
          <div className="window-titlebar" onPointerDown={(event) => beginDrag(event, item)}>
            <div className="window-title"><span className="window-app-icon">{(() => { const Icon = APP_LIST.find((app) => app.id === item.id)?.icon ?? AppWindow; return <Icon size={14} />; })()}</span>{item.title}<span className="window-title-meta">— NEXUS_OS</span></div>
            <div className="window-controls">
              <button type="button" aria-label="Minimize window" onClick={() => patchWindow(item.id, { minimized: true })}><Minus size={14} /></button>
              <button type="button" aria-label="Maximize or restore window" onClick={() => patchWindow(item.id, { maximized: !item.maximized })}><Maximize2 size={12} /></button>
              <button type="button" aria-label="Close window" className="close-control" onClick={() => closeWindow(item.id)}><X size={14} /></button>
            </div>
          </div>
          <div className="window-body">{appContent(item.id)}</div>
          {!item.maximized && <div className="resize-grip" aria-label="Resize window" onPointerDown={(event) => beginResize(event, item)} />}
        </section>
      ))}

      {startOpen && (
        <div className="start-menu" style={{ zIndex: overlayZ + 1 }} onPointerDown={(event) => event.stopPropagation()}>
          <div className="start-profile"><div className="profile-orb"><Code2 size={19} /></div><div><b>GUEST_OPERATOR</b><small>ACCESS LEVEL 01</small></div><ShieldAlert className="profile-shield" size={16} /></div>
          <div className="start-label">PINNED APPLICATIONS <span>06</span></div>
          <div className="start-apps">
            {APP_LIST.map((app) => {
              const Icon = app.icon;
              return <button type="button" key={app.id} onClick={() => openApp(app.id)}><Icon size={17} /><span>{app.title}</span><ChevronRight size={13} /></button>;
            })}
          </div>
          <div className="start-footer"><span><Wifi size={13} /> NODE 07 / SECURE</span><button type="button" aria-label="System power" onClick={reboot}><Power size={16} /></button></div>
        </div>
      )}

      <nav className="taskbar" style={{ zIndex: overlayZ }} aria-label="System taskbar">
        <button type="button" className={`start-button${startOpen ? ' active' : ''}`} onClick={() => setStartOpen((open) => !open)}><Grid2X2 size={17} /><span>SYSTEM <b>//</b> START</span></button>
        <div className="taskbar-divider" />
        <div className="taskbar-windows">
          {windows.map((item) => {
            const Icon = APP_LIST.find((app) => app.id === item.id)?.icon ?? AppWindow;
            return <button type="button" key={item.id} title={item.title.replaceAll('_', ' ')} aria-label={`${item.title.replaceAll('_', ' ')}${focused === item.id && !item.minimized ? ', minimize window' : ', show window'}`} className={`task-tab${focused === item.id && !item.minimized ? ' selected' : ''}`} onClick={() => item.minimized || focused !== item.id ? focusWindow(item.id) : patchWindow(item.id, { minimized: true })}><Icon size={14} /><span>{item.title.replaceAll('_', ' ')}</span><i /></button>;
          })}
        </div>
        <div className="taskbar-tray">
          <span className="tray-health"><span className="status-dot" /> ONLINE</span>
          <button type="button" className="tray-button" aria-label={muted ? 'Unmute system sounds' : 'Mute system sounds'} onClick={() => { setMuted((value) => !value); initAudio(); }} title={muted ? 'Unmute audio' : 'Mute audio'}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <button type="button" className="tray-button" aria-label="Open system settings" onClick={() => openApp('settings')}><Monitor size={15} /></button>
          <div className="tray-clock"><span>{time}</span><small>{now.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</small></div>
        </div>
      </nav>

      {booting && <BootScreen onSkip={() => { window.clearTimeout(bootTimer.current); setBooting(false); }} />}
      {!booting && <div className="desktop-watermark"><span>NEON IS A LIFESTYLE.</span><small>MAKE YOURSELF AT HOME <span>↘</span></small></div>}
      {soundReady && <span className="sr-only" aria-live="polite">Audio system ready</span>}
    </main>
  );
}

function BootScreen({ onSkip }) {
  const [progress, setProgress] = useState(8);
  useEffect(() => {
    const timer = window.setInterval(() => setProgress((value) => Math.min(100, value + 7 + Math.random() * 15)), 150);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="boot-screen">
      <div className="boot-content">
        <div className="boot-emblem"><Activity size={32} /></div>
        <div className="boot-eyebrow">NEXUS SYSTEMS // SECURE BOOT</div>
        <h1>NEXUS<span>_OS</span><sup>2.099</sup></h1>
        <div className="boot-log"><span>&gt; INITIALIZING NEURAL INTERFACE</span><span>&gt; RESTORING USER ENVIRONMENT</span><span>&gt; ESTABLISHING SECURE NODE 07</span></div>
        <div className="boot-progress"><span style={{ width: `${progress}%` }} /></div>
        <div className="boot-meta"><span>BOOT SEQUENCE {Math.min(99, Math.floor(progress))}%</span><span>PRESS TO BYPASS</span></div>
        <button type="button" className="boot-skip" onClick={onSkip}>SKIP INTRO <ChevronRight size={14} /></button>
      </div>
      <div className="boot-corner">EST. 2099 <span>◆</span> AFTERLIGHT DIVISION</div>
    </div>
  );
}

function AppPanel({ children, className = '' }) {
  return <div className={`app-panel ${className}`}>{children}</div>;
}

function PanelTop({ eyebrow, title, action }) {
  return <div className="panel-top"><div><div className="panel-eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action}</div>;
}

function TerminalApp({ playTone, unlocked, unlockVault, matrix, setMatrix }) {
  const [lines, setLines] = useState([
    { type: 'muted', text: 'NEXUS SHELL [v2.099.4]  —  TYPE "help" FOR AVAILABLE COMMANDS' },
    { type: 'success', text: 'SECURE CONNECTION ESTABLISHED. WELCOME, OPERATOR.' },
  ]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [scanning, setScanning] = useState(false);
  const terminalEnd = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    terminalEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const execute = (raw) => {
    const command = raw.trim();
    if (!command) return;
    setLines((current) => [...current, { type: 'prompt', text: `guest@nexus:~$ ${command}` }]);
    setHistory((current) => [command, ...current]);
    setHistoryIndex(0);
    setValue('');
    const [verb, ...args] = command.toLowerCase().split(/\s+/);
    const fileName = args.join(' ');
    if (verb === 'help') setLines((current) => [...current, { type: 'plain', text: 'help · ls · cat <filename> · whoami · scan · matrix · clear · decrypt <code>' }]);
    else if (verb === 'ls') setLines((current) => [...current, { type: 'file', text: 'Documents/   Encrypted/   System/   Trash/   readme.txt   access_log.txt' }]);
    else if (verb === 'cat') {
      const files = Object.values(INITIAL_FILES).flat();
      const found = files.find((file) => file.name.toLowerCase() === fileName);
      setLines((current) => [...current, found ? { type: 'plain', text: found.content } : { type: 'error', text: `cat: ${fileName || 'missing filename'}: file not found. Try "ls".` }]);
    } else if (verb === 'whoami') setLines((current) => [...current, { type: 'success', text: `GUEST_OPERATOR // ACCESS LEVEL 01${unlocked ? ' // VAULT KEY HOLDER' : ''}` }]);
    else if (verb === 'scan') {
      if (scanning) return;
      setScanning(true);
      setLines((current) => [...current, { type: 'warning', text: 'TRACING SIGNAL ROUTE...' }]);
      window.setTimeout(() => {
        setScanning(false);
        setLines((current) => [...current, { type: 'success', text: '3 NODES FOUND  ·  10.44.0.7 [LOCAL]  ·  10.44.0.1 [GATEWAY]  ·  UNKNOWN [ENCRYPTED]' }]);
      }, 1100);
    } else if (verb === 'matrix') {
      setMatrix(!matrix);
      setLines((current) => [...current, { type: 'success', text: `DIGITAL RAIN ${matrix ? 'DISABLED' : 'ENABLED'}.` }]);
    } else if (verb === 'clear') setLines([]);
    else if (verb === 'decrypt') {
      const solved = unlockVault(args[0]);
      setLines((current) => [...current, solved ? { type: 'success', text: 'DECRYPTION SUCCESSFUL. VAULT ACCESS GRANTED. TOP_SECRET.exe UNLOCKED.' } : { type: 'error', text: 'KEY REJECTED. TRACE THE ARCHIVE LOGS FOR THE FOUR-DIGIT KEY.' }]);
    } else setLines((current) => [...current, { type: 'error', text: `command not found: ${verb}. Type "help" to see available commands.` }]);
    playTone(verb === 'decrypt' && !unlocked ? 240 : 570, 0.04, 'square', 0.09);
  };

  return (
    <AppPanel className="terminal-panel">
      <div className="terminal-toolbar"><span><span className="status-dot" /> LIVE SHELL</span><span>GUEST@NEXUS:~</span><span className="terminal-toolbar-right">UTF-8 <ChevronDown size={12} /></span></div>
      <div className="terminal-output" onClick={() => inputRef.current?.focus()}>
        {lines.map((line, index) => <pre key={`${line.text}-${index}`} className={`terminal-line ${line.type}`}>{line.text}</pre>)}
        {scanning && <div className="scan-progress"><span /></div>}
        <div ref={terminalEnd} />
      </div>
      <form className="terminal-input-row" onSubmit={(event) => { event.preventDefault(); execute(value); }}>
        <span className="terminal-prompt">guest@nexus:~$</span>
        <input ref={inputRef} aria-label="Terminal command" value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => {
          if (event.key === 'ArrowUp' && history.length) { event.preventDefault(); const next = Math.min(historyIndex, history.length - 1); setHistoryIndex(next + 1); setValue(history[next] ?? value); }
          if (event.key === 'ArrowDown') { event.preventDefault(); const next = Math.max(0, historyIndex - 1); setHistoryIndex(next); setValue(next === 0 ? '' : history[next - 1] ?? ''); }
        }} autoComplete="off" spellCheck="false" />
        <button type="submit" aria-label="Run command"><ChevronRight size={16} /></button>
      </form>
      <div className="terminal-status"><span>● SHELL READY</span><span>HISTORY {history.length}</span><span>{unlocked ? 'VAULT DECRYPTED' : 'ENCRYPTION ACTIVE'}</span></div>
    </AppPanel>
  );
}

function ExplorerApp({ unlocked, unlockVault, playTone }) {
  const [folder, setFolder] = useState('Documents');
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const folders = ['Documents', 'Encrypted', 'System', 'Trash'];
  const files = INITIAL_FILES[folder]
    .filter((file) => file.kind !== 'secret' || unlocked)
    .filter((file) => `${file.name} ${file.content}`.toLowerCase().includes(searchTerm.toLowerCase()));
  const selectFile = (file) => {
    if (file.kind === 'locked' && !unlocked) {
      setMessage('Vault locked. Clues are hidden in the archive logs.');
      return;
    }
    setSelectedFile(file.kind === 'locked'
      ? { ...file, content: 'VAULT DECRYPTED. TOP_SECRET.exe is available in this directory.' }
      : file);
    setMessage('');
    if (file.kind === 'secret') playTone(880, 0.1, 'sine', 0.16);
  };
  const submitCode = (event) => {
    event.preventDefault();
    if (unlockVault(code)) {
      setMessage('ACCESS GRANTED · TOP_SECRET.exe RESTORED');
      setCode('');
    } else setMessage('INCORRECT KEY · REVIEW THE FRAGMENT IN TRASH');
  };

  return (
    <AppPanel className="explorer-panel">
      <div className="explorer-toolbar"><div className="breadcrumb"><HardDrive size={14} /><ChevronRight size={12} /><span>NEXUS_DRIVE</span><ChevronRight size={12} /><b>{folder.toUpperCase()}</b></div><div className="explorer-tools">{searchOpen && <input className="explorer-search" aria-label="Search files" placeholder="FILTER FILES" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />}<button type="button" aria-label={searchOpen ? 'Close file search' : 'Search files'} onClick={() => { setSearchOpen((open) => !open); setSearchTerm(''); }}><Search size={15} /></button><span>{files.length} ITEMS</span></div></div>
      <div className="explorer-layout">
        <aside className="explorer-sidebar"><div className="sidebar-heading">LOCATIONS</div>{folders.map((name) => {
          const Icon = name === 'Trash' ? Trash2 : name === 'Encrypted' ? LockKeyhole : Folder;
          return <button type="button" key={name} className={folder === name ? 'active' : ''} onClick={() => { setFolder(name); setSelectedFile(null); setMessage(''); }}><Icon size={15} />{name}{name === 'Encrypted' && !unlocked && <span className="side-lock"><LockKeyhole size={10} /></span>}</button>;
        })}<div className="sidebar-storage"><div>NODE STORAGE</div><div className="storage-bar"><span /></div><small>2.4 GB <span>/ 8.0 GB</span></small></div></aside>
        <section className="explorer-main">
          <div className="file-grid">{files.map((file) => {
            const Icon = file.kind === 'locked' ? LockKeyhole : file.kind === 'secret' ? ShieldAlert : file.kind === 'text' ? FileText : File;
            return <button type="button" className={`file-item${selectedFile?.name === file.name ? ' selected' : ''}`} key={file.name} onClick={() => selectFile(file)}><span className={`file-icon ${file.kind}`}><Icon size={22} /></span><span>{file.name}</span><small>{file.kind === 'locked' && !unlocked ? 'ENCRYPTED' : file.kind === 'secret' ? 'EXECUTABLE' : 'TEXT DOCUMENT'}</small></button>;
          })}{files.length === 0 && <div className="empty-folder">THIS DIRECTORY IS EMPTY</div>}</div>
          {message && <div className={`explorer-message${message.startsWith('ACCESS') ? ' success' : ''}`}>{message}</div>}
          {selectedFile && <div className="file-preview"><div className="preview-heading"><span><FileText size={13} /> {selectedFile.name}</span><button type="button" aria-label="Close preview" onClick={() => setSelectedFile(null)}><X size={14} /></button></div><pre>{selectedFile.content}</pre></div>}
          {folder === 'Encrypted' && !unlocked && <form className="unlock-form" onSubmit={submitCode}><LockKeyhole size={15} /><input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 4))} aria-label="Four digit vault passcode" placeholder="ENTER 4-DIGIT KEY" maxLength={4} /><button type="submit">DECRYPT</button></form>}
        </section>
      </div>
      <div className="explorer-status"><span><FolderOpen size={12} /> {folder} // {files.length} ITEMS</span><span>LOCAL VOLUME · ENCRYPTED</span></div>
    </AppPanel>
  );
}

function SynthApp({ playTone, audioContext, masterGain, muted, initAudio }) {
  const [steps, setSteps] = useState(() => Array.from(
    { length: 4 },
    (_, row) => Array.from({ length: 8 }, (_, col) => (
      row === 0 ? [0, 4].includes(col)
        : row === 1 ? [2, 6].includes(col)
          : row === 2 ? col % 2 === 0
            : [3, 7].includes(col)
    )),
  ));
  const [playing, setPlaying] = useState(false);
  const [bpm, setBpm] = useState(112);
  const [activeStep, setActiveStep] = useState(-1);
  const [waveform, setWaveform] = useState(true);
  const canvasRef = useRef(null);
  const analyserRef = useRef(null);
  const stepsRef = useRef(steps);
  const stepRef = useRef(0);
  const timerRef = useRef(null);
  const tracks = ['KICK 01', 'SNARE 02', 'HI-HAT', 'BASS SYNTH'];
  const notes = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
  stepsRef.current = steps;

  const triggerSound = useCallback((row, frequency) => {
    const context = initAudio();
    if (!context || muted) return;
    if (!analyserRef.current) {
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(masterGain.current);
      analyserRef.current = analyser;
      masterGain.current.disconnect();
      masterGain.current.connect(context.destination);
    }
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const base = frequency ?? [90, 190, 7000, 110][row] ?? 220;
    oscillator.type = row === 1 ? 'triangle' : row === 3 ? 'sawtooth' : 'sine';
    oscillator.frequency.setValueAtTime(row === 0 ? base : base, context.currentTime);
    if (row === 0) oscillator.frequency.exponentialRampToValueAtTime(40, context.currentTime + 0.13);
    gain.gain.setValueAtTime(row === 2 ? 0.06 : 0.24, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + (row === 2 ? 0.04 : 0.18));
    oscillator.connect(gain);
    gain.connect(analyserRef.current);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.2);
    playTone(330 + row * 100, 0.035, 'sine', 0.03);
  }, [initAudio, masterGain, muted, playTone]);

  useEffect(() => {
    if (!playing) { window.clearInterval(timerRef.current); setActiveStep(-1); return undefined; }
    const tick = () => {
      const index = stepRef.current % 8;
      setActiveStep(index);
      stepsRef.current.forEach((row, rowIndex) => { if (row[index]) triggerSound(rowIndex); });
      stepRef.current = (index + 1) % 8;
    };
    tick();
    timerRef.current = window.setInterval(tick, 60000 / bpm / 2);
    return () => window.clearInterval(timerRef.current);
  }, [playing, bpm, triggerSound]);

  useEffect(() => {
    let frame;
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * 2 || canvas.height !== height * 2) {
        canvas.width = width * 2;
        canvas.height = height * 2;
      }
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(83,245,232,.08)';
      ctx.lineWidth = 1;
      for (let y = 10; y < height; y += 19) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
      ctx.beginPath();
      ctx.strokeStyle = '#53f5e8';
      ctx.lineWidth = 1.6;
      const data = new Uint8Array(analyserRef.current?.frequencyBinCount ?? 64);
      if (analyserRef.current) analyserRef.current.getByteTimeDomainData(data);
      for (let x = 0; x < width; x += 2) {
        const index = Math.floor(x / width * data.length);
        const wave = analyserRef.current ? (data[index] - 128) / 128 : Math.sin(x * 0.035 + performance.now() * 0.0012) * (playing ? 0.38 : 0.12);
        const y = height / 2 + wave * height * 0.34;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.18;
      ctx.lineTo(width, height / 2);
      ctx.lineTo(0, height / 2);
      ctx.closePath();
      ctx.fillStyle = '#53f5e8';
      ctx.fill();
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    if (waveform) frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [waveform, playing]);

  const toggleStep = (row, column) => setSteps((current) => current.map((item, rowIndex) => item.map((active, colIndex) => rowIndex === row && colIndex === column ? !active : active)));

  return (
    <AppPanel className="synth-panel">
      <div className="synth-header"><div><span className="panel-eyebrow">AUDIO WORKSTATION / 04 TRACKS</span><h2>AFTERLIGHT <span>BEAT LAB</span></h2></div><div className="synth-live"><span className={`status-dot${playing ? ' pulse' : ''}`} /> {playing ? 'PLAYING' : 'STANDBY'}</div></div>
      <div className="synth-visual"><div className="visual-label"><span><Activity size={13} /> REALTIME SIGNAL</span><button type="button" onClick={() => setWaveform((value) => !value)}>{waveform ? 'HIDE WAVE' : 'SHOW WAVE'}</button></div><canvas ref={canvasRef} /></div>
      <div className="sequencer">
        <div className="sequencer-head"><span>STEP SEQUENCER</span><span>01 — 08</span></div>
        <div className="sequencer-grid"><div className="track-names">{tracks.map((track, index) => <div key={track}><span className={`track-led led-${index}`} />{track}</div>)}</div><div className="steps-grid">{steps.map((row, rowIndex) => <div className="step-row" key={tracks[rowIndex]}>{row.map((active, column) => <button type="button" aria-label={`${tracks[rowIndex]} step ${column + 1}${active ? ' active' : ''}`} key={column} className={`step-cell${active ? ` on row-${rowIndex}` : ''}${activeStep === column ? ' current' : ''}`} onClick={() => toggleStep(rowIndex, column)} />)}</div>)}</div></div>
      </div>
      <div className="synth-bottom"><div className="mini-keyboard"><span className="keyboard-label">MINI SYNTH</span>{notes.map((note, index) => <button type="button" key={note} aria-label={`Play note ${index + 1}`} onPointerDown={(event) => { event.currentTarget.classList.add('pressed'); triggerSound(3, note); }} onPointerUp={(event) => event.currentTarget.classList.remove('pressed')} onPointerLeave={(event) => event.currentTarget.classList.remove('pressed')}>{['C', 'D', 'E', 'G', 'A', 'C', 'D', 'E'][index]}</button>)}</div><div className="synth-controls"><button type="button" className={`play-button${playing ? ' playing' : ''}`} onClick={() => { if (!audioContext.current) initAudio(); setPlaying((value) => !value); }}><span>{playing ? '■' : '▶'}</span>{playing ? 'STOP' : 'PLAY'}</button><div className="bpm-control"><div><span>BPM</span><b>{bpm}</b></div><input aria-label="Beats per minute" type="range" min="70" max="160" value={bpm} onChange={(event) => setBpm(Number(event.target.value))} /></div></div></div>
      <div className="synth-footer"><span><Headphones size={12} /> WEB AUDIO ENGINE {muted ? '· MUTED' : '· READY'}</span><span>NO EXTERNAL AUDIO</span></div>
    </AppPanel>
  );
}

const PALETTE = ['#53f5e8', '#b6ff78', '#ef78ff', '#ff6f78', '#ffb86b', '#a88bff', '#f4f3df', '#18232f'];

function PaintApp({ playTone }) {
  const [size, setSize] = useState(16);
  const [cells, setCells] = useState(() => Array(16 * 16).fill(''));
  const [color, setColor] = useState(PALETTE[0]);
  const [eraser, setEraser] = useState(false);
  const [grid, setGrid] = useState(true);
  const [painting, setPainting] = useState(false);
  const [saved, setSaved] = useState(false);
  const paintCell = (index) => {
    setCells((current) => {
      if (index < 0 || index >= size * size || current[index] === (eraser ? '' : color)) return current;
      const updated = [...current];
      updated[index] = eraser ? '' : color;
      return updated;
    });
    setSaved(false);
  };
  const changeSize = (nextSize) => { setSize(nextSize); setCells(Array(nextSize * nextSize).fill('')); };
  const exportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    cells.forEach((fill, index) => {
      if (fill) { context.fillStyle = fill; context.fillRect(index % size, Math.floor(index / size), 1, 1); }
    });
    const link = document.createElement('a');
    link.download = `nexus-pixel-art-${size}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setSaved(true);
    playTone(850, 0.07, 'triangle', 0.12);
  };
  const pixelIndexAt = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const column = Math.floor((event.clientX - bounds.left) / bounds.width * size);
    const row = Math.floor((event.clientY - bounds.top) / bounds.height * size);
    return row * size + column;
  };
  return (
    <AppPanel className="paint-panel">
      <div className="paint-toolbar"><div className="paint-tool-group"><span>CANVAS</span><button type="button" className={size === 16 ? 'chosen' : ''} onClick={() => changeSize(16)}>16 × 16</button><button type="button" className={size === 32 ? 'chosen' : ''} onClick={() => changeSize(32)}>32 × 32</button></div><div className="paint-tool-group paint-actions"><button type="button" className={eraser ? 'chosen' : ''} onClick={() => setEraser((value) => !value)}><span className="eraser-glyph">◩</span> ERASER</button><button type="button" onClick={() => { setCells(Array(size * size).fill('')); setSaved(false); }}><Trash2 size={13} /> CLEAR</button><button type="button" onClick={() => setGrid((value) => !value)} className={grid ? 'chosen' : ''}><Grid2X2 size={13} /> GRID</button></div></div>
      <div className="paint-workspace"><div className="paint-canvas-wrap"><div className={`pixel-canvas${grid ? ' show-grid' : ''}`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} onPointerDown={(event) => { setPainting(true); event.currentTarget.setPointerCapture(event.pointerId); paintCell(pixelIndexAt(event)); }} onPointerMove={(event) => { if (painting) paintCell(pixelIndexAt(event)); }} onPointerUp={() => setPainting(false)} onPointerCancel={() => setPainting(false)}>{cells.map((fill, index) => <div key={index} data-index={index} style={{ backgroundColor: fill || 'transparent' }} />)}</div><span className="canvas-dimensions">{size} × {size} PX // {cells.filter(Boolean).length} PIXELS</span></div><aside className="paint-palette"><span>NEON PALETTE</span><div className="swatch-grid">{PALETTE.map((swatch) => <button key={swatch} type="button" aria-label={`Color ${swatch}`} className={color === swatch && !eraser ? 'selected' : ''} style={{ backgroundColor: swatch }} onClick={() => { setColor(swatch); setEraser(false); }} />)}</div><button type="button" className="export-button" onClick={exportPng}><Download size={14} /> EXPORT PNG</button>{saved && <small className="export-success"><Check size={12} /> EXPORTED</small>}<div className="palette-tip"><Sparkles size={13} /> CLICK + DRAG TO DRAW</div></aside></div>
    </AppPanel>
  );
}

function SettingsApp({ settings, setSettings, unlocked }) {
  const [metrics, setMetrics] = useState(() => ({ cpu: 38, ram: 61, history: Array.from({ length: 20 }, () => 20 + Math.random() * 60) }));
  useEffect(() => {
    const timer = window.setInterval(() => setMetrics((current) => {
      const cpu = Math.min(96, Math.max(12, current.cpu + (Math.random() - 0.5) * 22));
      const ram = Math.min(90, Math.max(32, current.ram + (Math.random() - 0.5) * 8));
      return { cpu, ram, history: [...current.history.slice(1), cpu] };
    }), 1200);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <AppPanel className="settings-panel">
      <PanelTop eyebrow="SYSTEM CONTROL / NODE 07" title="PREFERENCES" action={<span className="settings-online"><span className="status-dot" /> ACTIVE</span>} />
      <section className="settings-section"><div className="settings-section-heading"><div><h3>WALLPAPER PROFILE</h3><p>Choose your system atmosphere</p></div><Palette size={17} /></div><div className="theme-options">{Object.entries(THEMES).map(([key, theme]) => <button type="button" key={key} className={`theme-option${settings.theme === key ? ' active' : ''}`} style={{ '--theme-color': theme.color, background: theme.background }} onClick={() => setSettings((current) => ({ ...current, theme: key }))}><span>{theme.label}</span>{settings.theme === key && <Check size={13} />}</button>)}</div></section>
      <section className="settings-section scanline-setting"><div><h3>CRT SCANLINES</h3><p>Simulate a vintage phosphor display</p></div><button type="button" role="switch" aria-checked={settings.scanlines} className={`toggle-switch${settings.scanlines ? ' on' : ''}`} onClick={() => setSettings((current) => ({ ...current, scanlines: !current.scanlines }))}><span /></button></section>
      <section className="settings-section monitor-section"><div className="settings-section-heading"><div><h3>LIVE SYSTEM MONITOR</h3><p>Resource telemetry · refresh 1.2s</p></div><Activity size={17} /></div><div className="monitor-stats"><div><span>CPU LOAD</span><b>{Math.round(metrics.cpu)}<small>%</small></b><div className="metric-bar"><span style={{ width: `${metrics.cpu}%` }} /></div></div><div><span>MEMORY</span><b>{Math.round(metrics.ram)}<small>%</small></b><div className="metric-bar ram"><span style={{ width: `${metrics.ram}%` }} /></div></div></div><div className="graph-bars" aria-label="Real-time CPU usage graph">{metrics.history.map((height, index) => <i key={index} style={{ height: `${height}%`, opacity: .35 + index / 32 }} />)}</div></section>
      <div className="settings-bottom"><span><HardDrive size={13} /> LOCAL STORAGE: ENCRYPTED</span><span><ShieldAlert size={13} /> {unlocked ? 'VAULT UNLOCKED' : 'VAULT LOCKED'}</span></div>
    </AppPanel>
  );
}

function NotesApp({ userFiles, setUserFiles, playTone }) {
  const [selected, setSelected] = useState(Object.keys(userFiles)[0] ?? 'New note.txt');
  const [newName, setNewName] = useState('');
  const names = Object.keys(userFiles);
  const saveText = (content) => setUserFiles((current) => ({ ...current, [selected]: content }));
  const createFile = (event) => {
    event.preventDefault();
    const name = newName.trim().replace(/[\\/:*?"<>|]/g, '');
    if (!name) return;
    const fileName = name.includes('.') ? name : `${name}.txt`;
    setUserFiles((current) => ({ ...current, [fileName]: '' }));
    setSelected(fileName);
    setNewName('');
    playTone(700, 0.06, 'triangle', 0.1);
  };
  const deleteFile = () => {
    if (names.length <= 1) return;
    const remaining = { ...userFiles };
    delete remaining[selected];
    setUserFiles(remaining);
    setSelected(Object.keys(remaining)[0]);
  };
  return (
    <AppPanel className="notes-panel"><div className="notes-sidebar"><div className="notes-heading">MY FILES <span>{names.length}</span></div>{names.map((name) => <button type="button" key={name} className={name === selected ? 'active' : ''} onClick={() => setSelected(name)}><FileText size={14} /><span>{name}</span></button>)}<form onSubmit={createFile}><input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="+ new file name" aria-label="New file name" /><button type="submit" aria-label="Create file"><ChevronRight size={14} /></button></form></div><div className="notes-editor"><div className="notes-editor-head"><span><File size={13} /> {selected}</span><button type="button" aria-label="Delete note" disabled={names.length <= 1} onClick={deleteFile}><Trash2 size={14} /></button></div><textarea aria-label="Edit note contents" value={userFiles[selected] ?? ''} onChange={(event) => saveText(event.target.value)} placeholder="Write something worth remembering..." /><div className="notes-editor-footer"><span><Check size={12} /> AUTOSAVED LOCALLY</span><span>{(userFiles[selected] ?? '').length} CHARS</span></div></div></AppPanel>
  );
}

function MatrixRain() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let columns = [];
    let frame;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Array(Math.ceil(canvas.width / 18)).fill(1);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      context.fillStyle = 'rgba(3, 10, 9, 0.08)';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = 'rgba(100, 255, 169, .45)';
      context.font = '12px monospace';
      columns.forEach((y, index) => {
        context.fillText(String.fromCharCode(0x30a0 + Math.random() * 96), index * 18, y * 18);
        if (y * 18 > canvas.height && Math.random() > 0.975) columns[index] = 0;
        columns[index] += 1;
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas className="matrix-canvas" ref={canvasRef} aria-hidden="true" />;
}

export default App;
