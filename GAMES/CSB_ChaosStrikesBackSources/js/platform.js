// platform.js - Platform Abstraction Layer
// Converted from CSBlinux.cpp, CSBwin.cpp, MacScreen.cpp
// Browser-specific implementations for all platform functions
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// Platform State
// ========================================

var platformInitialized = false;
var clipboardText = '';

// ========================================
// Platform Init
// ========================================

function PlatformInit() {
  console.log('PlatformInit: Initialize platform (web browser)');
  platformInitialized = true;
  // Initialize Web Audio if needed
  if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
    var AudioContextClass = typeof AudioContext !== 'undefined' ? AudioContext : webkitAudioContext;
    CSB.audioContext = new AudioContextClass();
    CSB.soundEnabled = true;
    CSB.soundMuted = false;
  }
}

function PlatformCleanup() {
  console.log('PlatformCleanup: Cleanup platform resources');
  platformInitialized = false;
  if (CSB.audioContext) {
    CSB.audioContext.close();
    CSB.audioContext = null;
  }
}

// ========================================
// Platform Sleep
// ========================================

function PlatformSleep(ms) {
  return new Promise(function(resolve) {
    setTimeout(resolve, ms);
  });
}

function PlatformGetTime() {
  return Date.now();
}

// ========================================
// Platform File I/O
// ========================================

var fileHandles = {};
var nextFileHandle = 1;

function PlatformOpenFile(filename, mode) {
  console.log('PlatformOpenFile: Open ' + filename + ' in mode ' + mode);

  // For web, we use fetch() for read and Blob/URL for write
  var handle = nextFileHandle++;
  fileHandles[handle] = {
    filename: filename,
    mode: mode,
    data: null,
    position: 0
  };

  return handle;
}

function PlatformCloseFile(handle) {
  console.log('PlatformCloseFile: Close file handle ' + handle);
  if (fileHandles[handle]) {
    fileHandles[handle] = null;
  }
}

function PlatformReadFile(handle, buffer, size) {
  console.log('PlatformReadFile: Read from file handle ' + handle);
  if (!fileHandles[handle]) {
    return 0;
  }

  var file = fileHandles[handle];
  var bytesRead = 0;

  if (file.mode === 'r' && file.data) {
    var available = file.data.length - file.position;
    var toRead = Math.min(size, available);

    for (var i = 0; i < toRead; i++) {
      buffer[i] = file.data[file.position + i];
      bytesRead++;
    }

    file.position += toRead;
  }

  return bytesRead;
}

function PlatformWriteFile(handle, buffer, size) {
  console.log('PlatformWriteFile: Write to file handle ' + handle + ' size=' + size);
  if (!fileHandles[handle]) {
    return 0;
  }

  var file = fileHandles[handle];
  if (file.mode === 'w') {
    if (!file.data) {
      file.data = [];
    }
    for (var i = 0; i < size; i++) {
      file.data[file.position + i] = buffer[i];
    }
    file.position += size;
  }

  return size;
}

function PlatformCreateDirectory(path) {
  console.log('PlatformCreateDirectory: Create directory ' + path);
  // For web, directories don't exist in traditional sense
  // We use localStorage and IndexedDB for storage
  return 0;
}

function PlatformGetConfigPath() {
  console.log('PlatformGetConfigPath: Get config directory');
  return './config';
}

function PlatformGetSavePath() {
  console.log('PlatformGetSavePath: Get save directory');
  return './saves';
}

// ========================================
// Platform Clipboard
// ========================================

function PlatformSetClipboardText(text) {
  console.log('PlatformSetClipboardText: Set clipboard to "' + text + '"');
  clipboardText = text;

  if (typeof navigator.clipboard !== 'undefined' && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(function(err) {
      console.error('Clipboard write failed:', err);
    });
  } else {
    // Fallback for older browsers
    var textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }
}

function PlatformGetClipboardText() {
  console.log('PlatformGetClipboardText: Get clipboard text');
  if (typeof navigator.clipboard !== 'undefined' && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(function(text) {
      clipboardText = text;
    }).catch(function(err) {
      console.error('Clipboard read failed:', err);
      return '';
    });
  }
  return clipboardText;
}

// ========================================
// Platform Message Box
// ========================================

function PlatformShowMessageBox(title, message) {
  console.log('PlatformShowMessageBox: Show message box: ' + title + ' - ' + message);
  return confirm(title + '\n\n' + message) ? 1 : 0;
}

// ========================================
// Platform Screen
// ========================================

function PlatformGetScreenWidth() {
  return window.innerWidth;
}

function PlatformGetScreenHeight() {
  return window.innerHeight;
}

function PlatformSetWindowTitle(title) {
  console.log('PlatformSetWindowTitle: Set window title to "' + title + '"');
  document.title = title;
}

function PlatformSetWindowSize(width, height) {
  console.log('PlatformSetWindowSize: Set window size to ' + width + 'x' + height);
  // In browser, we can't directly set window size
  // The user controls this
}

function PlatformGetMousePosition() {
  return { x: 0, y: 0 };
}

function PlatformSetMousePosition(x, y) {
  console.log('PlatformSetMousePosition: Set mouse to ' + x + ', ' + y);
  // In browser, we can't directly set mouse position
}

function PlatformShowCursor(visible) {
  console.log('PlatformShowCursor: Show/hide cursor (' + visible + ')');
  document.body.style.cursor = visible ? 'default' : 'none';
}

// ========================================
// Platform Sound - Simple Beep
// ========================================

function PlatformBeep(frequency, duration) {
  if (!CSB.soundEnabled || CSB.soundMuted) {
    return;
  }

  if (!CSB.audioContext) {
    return;
  }

  try {
    var oscillator = CSB.audioContext.createOscillator();
    var gainNode = CSB.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(CSB.audioContext.destination);

    oscillator.type = 'square';
    oscillator.frequency.value = frequency || 440;
    gainNode.gain.value = 0.1;

    var startTime = CSB.audioContext.currentTime;
    oscillator.start(startTime);
    oscillator.stop(startTime + (duration || 100) / 1000);
  } catch (e) {
    console.error('Beep failed:', e);
  }
}

function PlatformSetMute(muted) {
  console.log('PlatformSetMute: ' + (muted ? 'Mute' : 'Unmute') + ' sound');
  CSB.soundMuted = muted;
}

function PlatformIsMuted() {
  return CSB.soundMuted;
}

// ========================================
// Platform Storage - localStorage helpers
// ========================================

function PlatformLocalStorageGet(key, defaultValue) {
  try {
    var value = localStorage.getItem(key);
    return value ? value : defaultValue;
  } catch (e) {
    console.error('localStorage get failed:', e);
    return defaultValue;
  }
}

function PlatformLocalStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return 0;
  } catch (e) {
    console.error('localStorage set failed:', e);
    return -1;
  }
}

function PlatformLocalStorageRemove(key) {
  try {
    localStorage.removeItem(key);
    return 0;
  } catch (e) {
    console.error('localStorage remove failed:', e);
    return -1;
  }
}

// ========================================
// Export to CSB namespace
// ========================================

CSB.PlatformInit = PlatformInit;
CSB.PlatformCleanup = PlatformCleanup;
CSB.PlatformSleep = PlatformSleep;
CSB.PlatformGetTime = PlatformGetTime;
CSB.PlatformOpenFile = PlatformOpenFile;
CSB.PlatformCloseFile = PlatformCloseFile;
CSB.PlatformReadFile = PlatformReadFile;
CSB.PlatformWriteFile = PlatformWriteFile;
CSB.PlatformCreateDirectory = PlatformCreateDirectory;
CSB.PlatformGetConfigPath = PlatformGetConfigPath;
CSB.PlatformGetSavePath = PlatformGetSavePath;
CSB.PlatformSetClipboardText = PlatformSetClipboardText;
CSB.PlatformGetClipboardText = PlatformGetClipboardText;
CSB.PlatformShowMessageBox = PlatformShowMessageBox;
CSB.PlatformGetScreenWidth = PlatformGetScreenWidth;
CSB.PlatformGetScreenHeight = PlatformGetScreenHeight;
CSB.PlatformSetWindowTitle = PlatformSetWindowTitle;
CSB.PlatformSetWindowSize = PlatformSetWindowSize;
CSB.PlatformGetMousePosition = PlatformGetMousePosition;
CSB.PlatformSetMousePosition = PlatformSetMousePosition;
CSB.PlatformShowCursor = PlatformShowCursor;

CSB.PlatformBeep = PlatformBeep;
CSB.PlatformSetMute = PlatformSetMute;
CSB.PlatformIsMuted = PlatformIsMuted;

CSB.PlatformLocalStorageGet = PlatformLocalStorageGet;
CSB.PlatformLocalStorageSet = PlatformLocalStorageSet;
CSB.PlatformLocalStorageRemove = PlatformLocalStorageRemove;

console.log('platform.js loaded - Platform abstraction layer');
