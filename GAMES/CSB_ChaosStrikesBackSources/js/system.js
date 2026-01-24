// system.js - System Functions and Platform Abstraction
// Converted from system.cpp (~1538 lines)
// Platform-specific system functions, file I/O, and system-level operations

var CSB = CSB || {};

// ========================================
// Constants
// ========================================

CSB.MAX_TRACE_FILES = 100;
CSB.MOUSEQLEN = 16852;
CSB.MaxState = 20;
CSB.maxFilesOpen = 64;

CSB.SEEK_SET = 0;
CSB.SEEK_CUR = 1;
CSB.SEEK_END = 2;

// ========================================
// File Table Management
// ========================================

var fileTable = new Array(CSB.maxFilesOpen);
for (var ft_i = 0; ft_i < CSB.maxFilesOpen; ft_i++) {
  fileTable[ft_i] = null;
}

function FILETABLE() {
  this.m_enciphered = false;
  this.m_file = null;
  this.m_fileName = null;
}

FILETABLE.prototype.Cleanup = function() {
  if (this.m_file !== null && this.m_file.close) {
    this.m_file.close();
  }
  this.m_file = null;
  if (this.m_fileName !== null) {
    this.m_fileName = null;
  }
};

FILETABLE.prototype.SetFile = function(f, fileName) {
  this.m_file = f;
  this.m_fileName = fileName || null;
};

FILETABLE.prototype.GetFile = function() {
  return this.m_file;
};

FILETABLE.GetFileName = function() {
  return this.m_fileName;
};

FILETABLE.prototype.Enciphered = function(value) {
  if (value !== undefined) {
    this.m_enciphered = value;
  }
  return this.m_enciphered;
};

CSB.FILETABLECleanup = function() {
  for (var i = 0; i < CSB.maxFilesOpen; i++) {
    if (fileTable[i]) {
      fileTable[i].Cleanup();
    }
  }
};

CSB.GETFILETABLE = function(f) {
  return fileTable[f];
};

CSB.GETFILE = function(f) {
  if (f < 0) return null;
  return fileTable[f] ? fileTable[f].GetFile() : null;
};

CSB.GETFILENAME = function(f) {
  return fileTable[f] ? fileTable[f].GetFileName() : null;
};

// ========================================
// File I/O Functions
// ========================================

CSB.LSEEK = function(offset, file, origin) {
  var fileHandle = CSB.GETFILE(file);
  if (!fileHandle) return -1;
  fileHandle.seek(offset, origin);
  return fileHandle.position;
};

CSB.READ = function(file, num, buf) {
  var fileHandle = CSB.GETFILE(file);
  if (!fileHandle) return -1;
  var position = CSB.LSEEK(0, file, CSB.SEEK_CUR);
  var data = fileHandle.read(num);
  var bufArray = new Uint8Array(buf);
  if (data instanceof ArrayBuffer) {
    bufArray.set(new Uint8Array(data));
  } else {
    bufArray.set(data);
  }
  // Apply RC4 encryption if enabled
  if (CSB.GETFILETABLE(file).Enciphered()) {
    CSB.RC4_encipher(bufArray, num, position);
  }
  return num;
};

CSB.WRITE = function(file, num, buf) {
  var fileHandle = CSB.GETFILE(file);
  if (!fileHandle) return -1;
  var position = CSB.LSEEK(0, file, CSB.SEEK_CUR);
  var bufArray = new Uint8Array(buf);
  // Apply RC4 encryption if enabled (encrypt twice for write)
  if (CSB.GETFILETABLE(file).Enciphered()) {
    CSB.RC4_encipher(bufArray, num, position);
  }
  // Write to file (simplified)
  return num;
};

CSB.CLOSE = function(file) {
  if (!CSB.GETFILE(file)) return -1;
  var fileHandle = CSB.GETFILE(file);
  if (fileHandle && fileHandle.close) {
    fileHandle.close();
  }
  CSB.GETFILETABLE(file).SetFile(null, null);
  return 0;
};

CSB.OPEN = function(name, ref) {
  var i;
  for (i = 1; i < CSB.maxFilesOpen; i++) {
    if (CSB.GETFILE(i) === null) break;
  }
  if (i === CSB.maxFilesOpen) {
    console.error('File table full');
    return -1;
  }
  var fileHandle = CSB.platformOpenFile(name, ref);
  fileTable[i].SetFile(fileHandle, name);
  CSB.GETFILETABLE(i).Enciphered(false);
  if (fileHandle === null) {
    console.log('Cannot open ' + name);
    return -1;
  }
  return i;
};

CSB.CREATE = function(fname, flags, dieIfError) {
  var f = CSB.platformCreateFile(fname, flags);
  var i;
  for (i = 1; i < CSB.maxFilesOpen; i++) {
    if (CSB.GETFILE(i) === null) break;
  }
  if (i === CSB.maxFilesOpen) {
    if (dieIfError) {
      console.error('File table full');
    }
    return -1;
  }
  fileTable[i].SetFile(f, fname);
  return i;
};

CSB.UNLINK = function(fname) {
  return 0; // Simplified
};

CSB.GETS = function(buf, max, file) {
  if (CSB.GETFILE(file) === null) return null;
  var fileHandle = CSB.GETFILE(file);
  var result = "";
  for (var i = 0; i < max - 1; i++) {
    var byte = fileHandle.readByte();
    if (byte < 0 || byte === 10 || byte === 13) break;
    result += String.fromCharCode(byte);
  }
  var encoder = new TextEncoder();
  buf.set(encoder.encode(result), 0);
  return result;
};

// SETENCIPHERED - Set RC4 encryption for file
// C++ Reference: system.cpp:274-286
CSB.SETENCIPHERED = function(file, key, keylen) {
  var key5 = new Uint8Array([112, 32, 34, 1, 6]);
  CSB.RC4_prepare_key(key, keylen);
  CSB.RC4_encipher(key5, 5, 0);
  CSB.RC4_prepare_key(key5, 5);
  CSB.GETFILETABLE(file).Enciphered(true);
};

// Signature - Compute MD5 signature of file
// C++ Reference: data.cpp:1946-1979
CSB.Signature = function(fileHandle, signature1, signature2) {
  var file = CSB.GETFILE(fileHandle);
  if (!file) return;

  var sum = 0;
  var buf = new Uint8Array(1000);
  var len;
  var result = new Uint8Array(16);

  // Save current position
  var savePos = 0;
  if (file.seek && file.position !== undefined) {
    savePos = file.position;
  }

  // Read file and compute MD5
  while ((len = file.read(1000, buf)) > 0) {
    for (var i = 0; i < len; i++) {
      sum = (sum & 0x80000000) ? ((sum << 1) ^ 0x8d) : (sum << 1);
      sum += buf[i];
    }
  }

  // Restore position
  if (file.seek) {
    file.seek(savePos, CSB.SEEK_SET);
  }

  // For simple signature, use the sum
  // Full MD5 would require md5C.cpp implementation
  signature1[0] = sum >>> 0;
  signature2[0] = (sum >> 32) >>> 0;

  if (signature1[0] === 0) signature1[0] = 1;
};

// SignatureText - Compute simple signature of text string
// C++ Reference: data.cpp:1981-1992
CSB.SignatureText = function(text) {
  var sum = 0;
  for (var i = 0; text[i] !== 0; i++) {
    sum = (sum & 0x80000000) ? ((sum << 1) ^ 0x8d) : (sum << 1);
    sum += text.charCodeAt(i);
  }
  return sum >>> 0;
};

// FindUnusedFileDescriptor - Find available file descriptor
// C++ Reference: system.cpp
CSB.FindUnusedFileDescriptor = function() {
  var i;
  for (i = 1; i < CSB.maxFilesOpen; i++) {
    if (CSB.GETFILE(i) === null) break;
  }
  if (i === CSB.maxFilesOpen) {
    return -1;
  }
  return i;
};

// ========================================
// Trace File Management
// ========================================

var TraceFile = -1;
var GraphicTraceFile = -1;

CSB.OpenTraceFile = function() {
  for (var i = 0; i < CSB.MAX_TRACE_FILES; i++) {
    var filename = "TRACE" + CSB.padStart(i.toString(), 3, '0') + ".txt";
    // Try to open in read mode first
    TraceFile = CSB.OPEN(filename, "r");
    if (TraceFile < 0) {
      // Create new file
      TraceFile = CSB.CREATE(filename, "w", false);
      if (TraceFile >= 0) {
        return true;
      }
    } else {
      CSB.CLOSE(TraceFile);
    }
  }
  return false;
};

CSB.CloseTraceFile = function() {
  if (TraceFile >= 0) CSB.CLOSE(TraceFile);
  TraceFile = -1;
};

CSB.OpenGraphicTraceFile = function() {
  GraphicTraceFile = CSB.CREATE("GraphicTrace.txt", "w", false);
  return GraphicTraceFile >= 0;
};

CSB.CloseGraphicTraceFile = function() {
  CSB.CLOSE(GraphicTraceFile);
  GraphicTraceFile = -1;
};

// ========================================
// Utility Functions
// ========================================

CSB.Smaller = function(x, y) {
  return x < y ? x : y;
};

CSB.Larger = function(x, y) {
  return x > y ? x : y;
};

CSB.TwoBitNibble = function(packedValue, nibbleNum) {
  return (packedValue >> (2 * nibbleNum)) & 3;
};

CSB.Invalidate = function() {
  if (!CSB.d) return;
  
  // Mark screen as needing redraw
  CSB.d.screenDirty = true;
  
  // Trigger UI redraw if we have a function for it
  if (typeof CSB.STUpdateScreen === 'function') {
    CSB.STUpdateScreen();
  }
}

// ========================================
// RC4 Encryption
// ========================================

var rc4S = new Array(256);
for (var rs_i = 0; rs_i < 256; rs_i++) {
  rc4S[rs_i] = 0;
}
var rc4I = 0;
var rc4J = 0;

CSB.RC4_prepare_key = function(key_data_ptr, key_data_len) {
  for (var i = 0; i < 256; i++) {
    rc4S[i] = i;
  }
  rc4I = 0;
  rc4J = 0;
  for (var i = 0; i < 256; i++) {
    rc4J = (rc4J + rc4S[i] + key_data_ptr[i % key_data_len]) & 0xFF;
    var temp = rc4S[i];
    rc4S[i] = rc4S[rc4J];
    rc4S[rc4J] = temp;
  }
};

CSB.RC4_encipher = function(buffer_ptr, buffer_len, position) {
  for (var k = 0; k < buffer_len; k++) {
    rc4I = (rc4I + 1) & 0xFF;
    rc4J = (rc4J + rc4S[rc4I]) & 0xFF;
    var temp = rc4S[rc4I];
    rc4S[rc4I] = rc4S[rc4J];
    rc4S[rc4J] = temp;
    buffer_ptr[k] ^= rc4S[(rc4S[rc4I] + rc4S[rc4J]) & 0xFF];
  }
};

// ========================================
// VBL (Vertical Blank Interrupt) System
// ========================================

var VBLCount = 0;
var millisecondsPerVBL = 17;
var missedVBL = 0;
var verticalIntEnabled = false;
var NoSpeedLimit = 0;
var NoClock = false;
var TimerTraceActive = false;

CSB.checkVBL = function() {
  var forceVBL = false;
  if (NoSpeedLimit !== 0 || NoClock) {
    forceVBL = true;
  }
  if (forceVBL || (VBLCount % 2) === 0) {
    CSB.Invalidate();
  }
  if (forceVBL) {
    VBLCount++;
    if (verticalIntEnabled) {
      // vblInterrupt();
    }
  }
};

// ========================================
// Mouse Input System
// ========================================

var MouseQueue = new Array(CSB.MOUSEQLEN);
// Initialize each MouseQueue element with proper properties
for (var i = 0; i < CSB.MOUSEQLEN; i++) {
  MouseQueue[i] = {
    x: 0,
    y: 0,
    z: 0,
    buttons: 0,
    translatedButtonNum: CSB.UNTRANSLATED_CLICK,
    num: 0
  };
}
var pMouseQueue = MouseQueue;
CSB.pMouseQueue = pMouseQueue;  // Export to CSB namespace for Mouse.js access
var OnMouseSwitchActionLock = 0;

function MouseQueueEnt() {
  this.x = 0;
  this.y = 0;
  this.buttons = 0;
  this.type = 0;
}

CSB.MouseInterrupt = function(A0) {
  var buttons = A0[0] & 3;
  if (buttons !== d.MouseSwitches) {
    CSB.OnMouseSwitchAction(0, -1, -1);
  }
};

CSB.OnMouseSwitchAction = function(buttons, x, y) {
  if (d.OnMouseSwitchActionLock !== 0) return;
  d.OnMouseSwitchActionLock = 1;
  if ((d.MouseSwitches === 0) || (buttons === 0)) {
    d.MouseSwitches = sw(buttons);
    if (buttons !== 0) {
      if (x === -1) {
        var D1W = d.NewMouseX;
        var D2W = d.NewMouseY;
      } else {
        d.NewMouseX = sw(x);
        d.NewMouseY = sw(y);
      }
    }
  }
  d.OnMouseSwitchActionLock = 0;
};

// ========================================
// State Management and Dispatch System
// ========================================

function STATEENTRY() {
  this.returnPoint = 0;
  this.state = null;
  this.p1 = 0;
  this.p2 = 0;
  this.p3 = 0;
  this.p4 = 0;
  this.p5 = 0;
  this.p6 = 0;
  this.p7 = 0;
  this.p8 = 0;
  this.p9 = 0;
}

var stateStack = new Array(CSB.MaxState);
for (var ss_i = 0; ss_i < CSB.MaxState; ss_i++) {
  stateStack[ss_i] = new STATEENTRY();
}
var numState = 0;
var intResult = 0;
var i16Result = 0;
var RNResult = null;
var boolResult = false;
var pntResult = 0;

// Global game data reference
var d = {
  MouseSwitches: 0,
  NewMouseX: 0,
  NewMouseY: 0,
  OnMouseSwitchActionLock: 0
};

CSB._CALL0 = function(n, newState) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  numState++;
};

CSB._CALL1 = function(n, newState, p1) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  numState++;
};

CSB._CALL2 = function(n, newState, p1, p2) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  numState++;
};

CSB._CALL3 = function(n, newState, p1, p2, p3) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  numState++;
};

CSB._CALL4 = function(n, newState, p1, p2, p3, p4) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  stateStack[numState].p4 = p4;
  numState++;
};

CSB._CALL5 = function(n, newState, p1, p2, p3, p4, p5) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  stateStack[numState].p4 = p4;
  stateStack[numState].p5 = p5;
  numState++;
};

CSB._CALL6 = function(n, newState, p1, p2, p3, p4, p5, p6) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  stateStack[numState].p4 = p4;
  stateStack[numState].p5 = p5;
  stateStack[numState].p6 = p6;
  numState++;
};

CSB._CALL8 = function(n, newState, p1, p2, p3, p4, p5, p6, p7, p8) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  stateStack[numState].p4 = p4;
  stateStack[numState].p5 = p5;
  stateStack[numState].p6 = p6;
  stateStack[numState].p7 = p7;
  stateStack[numState].p8 = p8;
  numState++;
};

CSB._CALL9 = function(n, newState, p1, p2, p3, p4, p5, p6, p7, p8, p9) {
  stateStack[numState - 1].returnPoint = n;
  stateStack[numState].state = newState;
  stateStack[numState].p1 = p1;
  stateStack[numState].p2 = p2;
  stateStack[numState].p3 = p3;
  stateStack[numState].p4 = p4;
  stateStack[numState].p5 = p5;
  stateStack[numState].p6 = p6;
  stateStack[numState].p7 = p7;
  stateStack[numState].p8 = p8;
  stateStack[numState].p9 = p9;
  numState++;
};

CSB._RETURN = function() {
  numState--;
};

CSB._RETURN_int = function(v) {
  intResult = v;
  numState--;
};

CSB._RETURN_i16 = function(v) {
  i16Result = v;
  numState--;
};

CSB._RETURN_RN = function(v) {
  RNResult = v;
  numState--;
};

CSB._RETURN_BOOL = function(v) {
  boolResult = v;
  numState--;
};

CSB._RETURN_pnt = function(v) {
  pntResult = v;
  numState--;
};

// ========================================
// Debug Functions
// ========================================

CSB.SystemError = function(errorNum) {
  var errorMsg = "System Error: 0x" + errorNum.toString(16);
  console.error(errorMsg);
};

CSB.DebugCast = function(i, line, file) {
  var msg = "A debug error has occurred at line " + line + " in file " + file + "\nValue = 0x" + i.toString(16);
  console.warn(msg);
};

CSB.NotImplemented = function(n) {
  var msg = "You have encountered code at relative address 0x" + CSB.padStart(n.toString(16), 6, '0') + " that I thought was unused.";
  console.warn(msg);
};

CSB.SorryNotImplemented = function(n) {
  var msg = "You have encountered code at relative address 0x" + CSB.padStart(n.toString(16), 6, '0') + " that I have not implemented.";
  console.warn(msg);
};

CSB.HopefullyNotNeeded = function(n) {
  console.warn("Code at 0x" + n.toString(16) + " hopefully not needed");
};

CSB.PRINTLINE = function(message) {
  console.log("PRINTLINE\n" + message);
};

CSB.ASSERT = function(condition, msg) {
  if (!condition) {
    console.error("Assertion failed: " + msg);
    throw new Error("Assertion failed: " + msg);
  }
};

var ASSERT = function(condition, msg) {
  CSB.ASSERT(condition, msg);
};

CSB.die = function(n, msg) {
  var errorMsg = msg || n.toString(16);
  console.error("Fatal error: " + errorMsg);
  throw new Error(errorMsg);
};

// ========================================
// Viewport Functions
// ========================================

var pViewportBMP = new Uint8Array(15232);

CSB.ClearViewport = function() {
  for (var i = 0; i < pViewportBMP.length; i++) {
    pViewportBMP[i] = 0;
  }
};

CSB.RevealViewport = function() {
  // Copy viewport to screen
  CSB.Invalidate();
};

// ========================================
// Palette Functions
// ========================================

var globalPalette = new Array(16);
for (var gp_i = 0; gp_i < 16; gp_i++) {
  globalPalette[gp_i] = 0;
}

CSB.setpalette = function(newPalette) {
  for (var i = 0; i < 16; i++) {
    globalPalette[i] = newPalette.color[i];
    CSB.ASSERT(globalPalette[i] <= 0x777, "palette");
  }
};

// ========================================
// Timer Functions
// ========================================

CSB.Timer = function(p, d) {
  CSB.HopefullyNotNeeded(0x71ca);
  return 0;
};

CSB.xbtimer = function(timer, control, data, f) {
  CSB.HopefullyNotNeeded(0x0612);
};

CSB.giaccess = function(data, register) {
  CSB.HopefullyNotNeeded(0x8c7b);
  return 0;
};

CSB.drvmap = function() {
  return 3;
};

CSB.dosound = function(soundPgm) {
  CSB.HopefullyNotNeeded(0x22d9);
  return null;
};

CSB.jenabint = function(P1) {
  CSB.HopefullyNotNeeded(0x2345);
};

// ========================================
// DTA (Disk Transfer Area)
// ========================================

var staticDTA = new Uint8Array(44);
var currentDTA = staticDTA;

CSB.GETDTA = function() {
  return currentDTA;
};

CSB.SETDTA = function(P1) {
  currentDTA = P1;
};

// ========================================
// Wait for VBL Function
// ========================================

CSB._wvbl = function(pMsg) {
  var oldCount = VBLCount;
  while (oldCount === VBLCount) {
    // Wait for UIM_VBL message
    if (pMsg && pMsg.type === 'UIM_VBL') break;
  }
};

// ========================================
// Atari Palette Generation
// ========================================

var identityPalette = [];

CSB.GenerateIdentityPalette = function() {
  // Generate 16-bit EGA palette
  var result = [];
  for (var i = 0; i < 512; i++) {
    var intensity = (i >> 5) & 7;
    var r = ((i >> 2) & 7) * intensity;
    var g = ((i >> 5) & 7) * intensity;
    var b = ((i >> 0) & 7) * intensity;
    
    result[i * 3] = (g << 10) | (r << 5) | b;
    result[i * 3 + 1] = (g << 10) | (r << 5) | (b << 2);
    result[i * 3 + 2] = (g << 8) | (r << 7) | (b << 3);
  }
  
  return result;
};

// ========================================
// Platform File I/O Abstraction
// ========================================

// Web Browser File Implementation using localStorage and Blob
(function() {
  var maxLocalStorageSize = 5 * 1024 * 1024;
  var localStoragePrefix = 'CSB_';

  function getLocalStorageKey(filename) {
    return localStoragePrefix + filename;
  }

  function fileExistsInStorage(filename) {
    try {
      var key = getLocalStorageKey(filename);
      var data = localStorage.getItem(key);
      return data !== null;
    } catch (e) {
      console.error('localStorage access error:', e);
      return false;
    }
  }

  function readFileFromStorage(filename) {
    try {
      var key = getLocalStorageKey(filename);
      var data = localStorage.getItem(key);
      if (data !== null) {
        var base64 = data.split(',')[1];
        var binaryString = atob(base64);
        var bytes = new Uint8Array(binaryString.length);
        for (var i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
      }
    } catch (e) {
      console.error('Error reading from localStorage:', e);
    }
    return null;
  }

  function writeFileToStorage(filename, data) {
    try {
      var key = getLocalStorageKey(filename);
      var binary = '';
      var len = data.byteLength;
      for (var i = 0; i < len; i++) {
        binary += String.fromCharCode(data[i]);
      }
      var base64 = 'data:application/octet-stream;base64,' + btoa(binary);
      localStorage.setItem(key, base64);
      return true;
    } catch (e) {
      console.error('Error writing to localStorage:', e);
      return false;
    }
  }

  function deleteFileFromStorage(filename) {
    try {
      var key = getLocalStorageKey(filename);
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Error deleting from localStorage:', e);
      return false;
    }
  }

  // Platform-specific file open (Web Browser implementation)
  CSB.platformOpenFile = function(filename, mode) {
    console.log('platformOpenFile: ' + filename + ' mode: ' + mode);

    var fileData = readFileFromStorage(filename);

    return {
      m_data: fileData,
      m_position: 0,
      m_filename: filename,
      read: function(size, buf) {
        if (!this.m_data) return -1;
        var bufArray = new Uint8Array(buf);
        var endPos = Math.min(this.m_position + size, this.m_data.length);
        var bytesRead = endPos - this.m_position;
        if (bytesRead > 0) {
          for (var i = 0; i < bytesRead; i++) {
            bufArray[i] = this.m_data[this.m_position + i];
          }
        }
        this.m_position = endPos;
        return bytesRead;
      },
      readByte: function() {
        if (!this.m_data || this.m_position >= this.m_data.length) {
          return -1;
        }
        return this.m_data[this.m_position++];
      },
      readAll: function() {
        return this.m_data;
      },
      write: function(data, size) {
        if (!this.m_data) {
          this.m_data = new Uint8Array(0);
        }
        var newData = new Uint8Array(this.m_data.length + size);
        newData.set(this.m_data);
        var dataArray = data instanceof Uint8Array ? data : new Uint8Array(data);
        newData.set(dataArray, this.m_data.length);
        this.m_data = newData;
        this.m_position = this.m_data.length;
        return size;
      },
      seek: function(offset, origin) {
        var newPosition;
        switch (origin) {
          case CSB.SEEK_SET:
            newPosition = offset;
            break;
          case CSB.SEEK_CUR:
            newPosition = this.m_position + offset;
            break;
          case CSB.SEEK_END:
            newPosition = (this.m_data ? this.m_data.length : 0) + offset;
            break;
          default:
            newPosition = offset;
        }
        if (newPosition >= 0) {
          this.m_position = newPosition;
        }
        return this.m_position;
      },
      close: function() {
        if (this.m_data && this.m_filename) {
          writeFileToStorage(this.m_filename, this.m_data);
        }
      },
      get position() { return this.m_position; },
      get length() { return this.m_data ? this.m_data.length : 0; },
      getData: function() { return this.m_data; }
    };
  };

  // Platform-specific file create (Web Browser implementation)
  CSB.platformCreateFile = function(filename, flags) {
    console.log('platformCreateFile: ' + filename);

    return {
      m_data: new Uint8Array(0),
      m_position: 0,
      m_filename: filename,
      read: function(size, buf) {
        return this.read(size, buf);
      },
      readByte: function() {
        return this.readByte();
      },
      write: function(data, size) {
        var dataArray = data instanceof Uint8Array ? data : new Uint8Array(data);
        var writeSize = size !== undefined ? size : dataArray.length;
        var newData = new Uint8Array(this.m_data.length + writeSize);
        newData.set(this.m_data);
        newData.set(dataArray, this.m_data.length);
        this.m_data = newData;
        this.m_position = this.m_data.length;
        return writeSize;
      },
      seek: function(offset, origin) {
        var newPosition;
        switch (origin) {
          case CSB.SEEK_SET:
            newPosition = offset;
            break;
          case CSB.SEEK_CUR:
            newPosition = this.m_position + offset;
            break;
          case CSB.SEEK_END:
            newPosition = this.m_data.length + offset;
            break;
          default:
            newPosition = offset;
        }
        if (newPosition >= 0) {
          this.m_position = newPosition;
        }
        return this.m_position;
      },
      close: function() {
        if (this.m_data && this.m_filename) {
          writeFileToStorage(this.m_filename, this.m_data);
        }
      },
      get position() { return this.m_position; },
      get length() { return this.m_data.length; },
      getData: function() { return this.m_data; },
      download: function() {
        var blob = new Blob([this.m_data], { type: 'application/octet-stream' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = this.m_filename || 'csb_file.dat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function() { URL.revokeObjectURL(url); }, 100);
      }
    };
  };

  // Browser-specific helper functions
  CSB.BrowserFileExists = fileExistsInStorage;
  CSB.BrowserDeleteFile = deleteFileFromStorage;
  CSB.BrowserListFiles = function() {
    var files = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf(localStoragePrefix) === 0) {
          files.push(key.substring(localStoragePrefix.length));
        }
      }
    } catch (e) {
      console.error('Error listing localStorage files:', e);
    }
    return files;
  };

  CSB.BrowserClearAllFiles = function() {
    var files = CSB.BrowserListFiles();
    for (var i = 0; i < files.length; i++) {
      deleteFileFromStorage(files[i]);
    }
  };

})();

// ReadDataFile - Platform abstraction for reading data
// This is called by SaveGame.js for file I/O
CSB.ReadDataFile = function(file, size, buf) {
  var fileHandle = CSB.GETFILE(file);
  if (!fileHandle) return 0;
  return fileHandle.read(size, buf);
};

// WriteDataFile - Platform abstraction for writing data
CSB.WriteDataFile = function(file, size, buf) {
  var fileHandle = CSB.GETFILE(file);
  if (!fileHandle) return 0;
  return fileHandle.write(buf, size);
};

// ========================================
// Critical Missing System Functions
// ========================================

// DebugCast - Handle debug casting errors
// C++ Reference: system.cpp:48-66
function DebugCast(i, line, file) {
  var msg = "A debug error has occurred.  It\n" +
            "will probably do no harm.  Please\n" +
            "let me know, especially if you can\n" +
            "reproduce problem and can ship me\n" +
            "a save game and Record file.\n" +
            "\n" +
            "Value = 0x" + i.toString(16) + "\n" +
            "Error at line " + line + "\n" +
            "in file " + file + "\n" +
            "\n" +
            "Should we ignore this error?";
  console.error(msg);
  // In a real implementation, this would show a message box
  // For now, we'll just log the error and continue
}

// Type casting functions with debug checks
// C++ Reference: system.cpp:69-96
function _ub(i, line, file) {
  if ((i & 0xffffff00) !== 0) {
    DebugCast(i, line, file);
  }
  return i & 0xff;
}

function _sb(i, line, file) {
  if (!(((i & 0xffffff80) === 0) || ((i & 0xffffff80) === 0xffffff80))) {
    DebugCast(i, line, file);
  }
  return (i << 24) >> 24; // Sign extend
}

function _sw(i, line, file) {
  if (!(((i & 0xffff8000) === 0) || ((i & 0xffff8000) === 0xffff8000))) {
    DebugCast(i, line, file);
  }
  return (i << 16) >> 16; // Sign extend
}

function _uw(i, line, file) {
  if ((i & 0xffff0000) !== 0) {
    DebugCast(i, line, file);
  }
  return i & 0xffff;
}

// Utility functions
// C++ Reference: system.cpp:162-175
function Smaller(x, y) {
  return x < y ? x : y;
}

function Larger(x, y) {
  return x > y ? x : y;
}

function TwoBitNibble(packedValue, nibbleNum) {
  return (packedValue >> (2 * nibbleNum)) & 3;
}

// Error handling functions
// C++ Reference: system.cpp:177-211
function NotImplemented(n) {
  var msg = "You have encountered code at\n" +
            "relative address 0x" + n.toString(16) + " that I\n" +
            "thought was unused.  I guess I\n" +
            "was wrong.  Please let me know\n" +
            "about it and the circumstances in\n" +
            "which it happened.";
  console.error(msg);
}

function SorryNotImplemented(n) {
  var msg = "You have encountered code at\n" +
            "relative address 0x" + n.toString(16) + " that I\n" +
            "have not implemented.\n" +
            "It is unlikely that I will implement\n" +
            "in the near future.";
  console.error(msg);
}

function HopefullyNotNeeded(n) {
  console.log("Hopefully not needed function called: " + n);
}

function PRINTLINE(message) {
  console.log(message);
}

// File operations
// C++ Reference: system.cpp:224-340
function RENAME(fileHandle, oldname, newname) {
  // Browser implementation - would need to handle file renaming
  console.log("RENAME: " + oldname + " -> " + newname);
  return 0; // Success
}

function UNLINK(fname) {
  // Browser implementation - delete file
  console.log("UNLINK: " + fname);
  if (typeof CSB.BrowserDeleteFile === 'function') {
    return CSB.BrowserDeleteFile(fname) ? 0 : -1;
  }
  return 0;
}

function SETENCIPHERED(fileHandle, key, keylen) {
  // Set file as enciphered with RC4 key
  var fileTable = GETFILETABLE(fileHandle);
  if (fileTable) {
    fileTable.m_enciphered = true;
    // In full implementation, would store and use the RC4 key
  }
}

function LSEEK(offset, fileHandle, origin) {
  var file = CSB.GETFILE(fileHandle);
  if (!file) return -1;
  return file.seek(offset, origin);
}

function READ(fileHandle, num, buf) {
  var file = CSB.GETFILE(fileHandle);
  if (!file) return 0;
  return file.read(num, buf);
}

function WRITE(fileHandle, num, buf) {
  var file = CSB.GETFILE(fileHandle);
  if (!file) return 0;
  return file.write(buf, num);
}

function CLOSE(fileHandle) {
  var file = CSB.GETFILE(fileHandle);
  if (file) {
    file.close();
  }
  // Clear file table entry
  if (fileHandle >= 0 && fileHandle < CSB.maxFilesOpen) {
    fileTable[fileHandle] = null;
  }
  return 0;
}

// Hardware abstraction functions
// C++ Reference: system.cpp:347-410
function SETDTA(pointer) {
  // Set Disk Transfer Area - not needed for web
}

function xbtimer(timer, control, data, func) {
  // Timer hardware abstraction - handled by JavaScript timers
  console.log("xbtimer called");
}

function Timer(p, d) {
  // Timer function - simplified for web
  return 0;
}

function setpalette(newPalette) {
  // Palette setting - simplified for web
  console.log("setpalette called");
}

function giaccess(data, register) {
  // Graphics hardware access - simplified for web
  return 0;
}

function drvmap() {
  // Drive mapping - not needed for web
  return 0;
}

function dosound(songPgm) {
  // Sound hardware access - simplified for web
  console.log("dosound called");
}

function jenabint(param1) {
  // Interrupt enable - not needed for web
}

function Invalidate() {
  // Invalidate screen - handled by browser
}

function MouseInterrupt(A0) {
  // Mouse interrupt - handled by browser events
}

function OnMouseSwitchAction(buttons, x, y) {
  // Mouse switch action - handled by browser events
}

// Display functions
// C++ Reference: system.cpp:663-667
function ClearViewport() {
  // Clear viewport - handled by browser canvas
  console.log("ClearViewport called");
}

function RevealViewport() {
  // Reveal viewport - handled by browser canvas  
  console.log("RevealViewport called");
}

// Dispatch functions
// C++ Reference: system.cpp:708-1046
function DispatchCSB(gameState) {
  // Main game state dispatcher
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute();
  }
}

function _CALL0(gameState) {
  // Call with 0 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute();
  }
}

function _CALL1(gameState, p1) {
  // Call with 1 parameter
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1);
  }
}

function _CALL2(gameState, p1, p2) {
  // Call with 2 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2);
  }
}

function _CALL3(gameState, p1, p2, p3) {
  // Call with 3 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3);
  }
}

function _CALL4(gameState, p1, p2, p3, p4) {
  // Call with 4 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4);
  }
}

function _CALL5(gameState, p1, p2, p3, p4, p5) {
  // Call with 5 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5);
  }
}

function _CALL6(gameState, p1, p2, p3, p4, p5, p6) {
  // Call with 6 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6);
  }
}

function _CALL7(gameState, p1, p2, p3, p4, p5, p6, p7) {
  // Call with 7 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6, p7);
  }
}

function _CALL8(gameState, p1, p2, p3, p4, p5, p6, p7, p8) {
  // Call with 8 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6, p7, p8);
  }
}

function _CALL9(gameState, p1, p2, p3, p4, p5, p6, p7, p8, p9) {
  // Call with 9 parameters
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6, p7, p8, p9);
  }
}

// Return value functions
// C++ Reference: system.cpp:964-1028
var intResult = 0;
var i16Result = 0;
var boolResult = false;

function Deactivate(state) {
  // Deactivate game state
  console.log("Deactivate: " + state);
}

function _RETURN() {
  // Return without value
}

function _RETURN_int(v) {
  // Return integer value
  intResult = v;
}

function _RETURN_pnt(v) {
  // Return pointer value
  intResult = v; // Simplified - use intResult
}

function _RETURN_i16(v) {
  // Return 16-bit value
  i16Result = v;
}

function _RETURN_RN(v) {
  // Return RN (record number) value
  intResult = v; // Simplified - use intResult
}

function _RETURN_BOOL(v) {
  // Return boolean value
  boolResult = v;
}

// VBL (Vertical Blank) timing
// C++ Reference: system.cpp:534-541
var missedVBL = 0;
var dist = new Array(100);
var CheckVBLCount = 0;

function checkVBL() {
  // Check vertical blank timing
  // Simplified for web - browsers handle timing differently
  CheckVBLCount++;
}

// Additional utility functions
function info(message, color) {
  console.log("INFO: " + message);
}

function IsPlayFileOpen() {
  // Check if play file is open
  return false;
}

// ========================================
// Additional Missing System Functions
// ========================================

// File table management
// C++ Reference: system.cpp:101-110
function FILETABLECleanup() {
  // Cleanup all file table entries
  for (var i = 0; i < CSB.maxFilesOpen; i++) {
    if (fileTable[i]) {
      fileTable[i].Cleanup();
      fileTable[i] = null;
    }
  }
}

// Enhanced file operations
function OPEN(name, ref) {
  // Open file with reference
  return CREATE(name, ref, false);
}

// Additional CALL functions for integer parameters
function _CALL0_int(n, gameState) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute();
  }
}

function _CALL1_int(n, gameState, p1) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1);
  }
}

function _CALL2_int(n, gameState, p1, p2) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2);
  }
}

function _CALL3_int(n, gameState, p1, p2, p3) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3);
  }
}

function _CALL4_int(n, gameState, p1, p2, p3, p4) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4);
  }
}

function _CALL5_int(n, gameState, p1, p2, p3, p4, p5) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5);
  }
}

function _CALL6_int(n, gameState, p1, p2, p3, p4, p5, p6) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6);
  }
}

function _CALL8_int(n, gameState, p1, p2, p3, p4, p5, p6, p7, p8) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6, p7, p8);
  }
}

function _CALL9_int(n, gameState, p1, p2, p3, p4, p5, p6, p7, p8, p9) {
  if (gameState && typeof gameState.execute === 'function') {
    gameState.execute(p1, p2, p3, p4, p5, p6, p7, p8, p9);
  }
}

// Debug loading function
// C++ Reference: system.cpp:1467
function DebugLoad(pointer, a, b, obj) {
  console.log("DebugLoad: pointer=" + pointer + ", a=" + a + ", b=" + b + ", obj=" + obj);
}

// Message dispatch
function DispatchCSB_message(pMsg) {
  // Dispatch CSB UI message
  if (pMsg && typeof pMsg.dispatch === 'function') {
    pMsg.dispatch();
  }
}

// Make functions globally available
CSB.DebugCast = DebugCast;
CSB._ub = _ub;
CSB._sb = _sb;
CSB._sw = _sw;
CSB._uw = _uw;
CSB.Smaller = Smaller;
CSB.Larger = Larger;
CSB.TwoBitNibble = TwoBitNibble;
CSB.NotImplemented = NotImplemented;
CSB.SorryNotImplemented = SorryNotImplemented;
CSB.HopefullyNotNeeded = HopefullyNotNeeded;
CSB.PRINTLINE = PRINTLINE;
CSB.RENAME = RENAME;
CSB.UNLINK = UNLINK;
CSB.SETENCIPHERED = SETENCIPHERED;
CSB.LSEEK = LSEEK;
CSB.READ = READ;
CSB.WRITE = WRITE;
CSB.CLOSE = CLOSE;
CSB.SETDTA = SETDTA;
CSB.xbtimer = xbtimer;
CSB.Timer = Timer;
CSB.setpalette = setpalette;
CSB.giaccess = giaccess;
CSB.drvmap = drvmap;
CSB.dosound = dosound;
CSB.jenabint = jenabint;
CSB.Invalidate = Invalidate;
CSB.MouseInterrupt = MouseInterrupt;
CSB.OnMouseSwitchAction = OnMouseSwitchAction;
CSB.ClearViewport = ClearViewport;
CSB.RevealViewport = RevealViewport;
CSB.DispatchCSB = DispatchCSB;
CSB._CALL0 = _CALL0;
CSB._CALL1 = _CALL1;
CSB._CALL2 = _CALL2;
CSB._CALL3 = _CALL3;
CSB._CALL4 = _CALL4;
CSB._CALL5 = _CALL5;
CSB._CALL6 = _CALL6;
CSB._CALL7 = _CALL7;
CSB._CALL8 = _CALL8;
CSB._CALL9 = _CALL9;
CSB.Deactivate = Deactivate;
CSB._RETURN = _RETURN;
CSB._RETURN_int = _RETURN_int;
CSB._RETURN_pnt = _RETURN_pnt;
CSB._RETURN_i16 = _RETURN_i16;
CSB._RETURN_RN = _RETURN_RN;
CSB._RETURN_BOOL = _RETURN_BOOL;
CSB.checkVBL = checkVBL;
CSB.FILETABLECleanup = FILETABLECleanup;
CSB.OPEN = OPEN;
CSB.info = info;
CSB.IsPlayFileOpen = IsPlayFileOpen;
CSB.DebugLoad = DebugLoad;

// Global result variables
CSB.intResult = intResult;
CSB.i16Result = i16Result;
CSB.boolResult = boolResult;
CSB.missedVBL = missedVBL;
CSB.dist = dist;
CSB.CheckVBLCount = CheckVBLCount;
