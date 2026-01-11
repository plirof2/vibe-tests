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
  var f = new File();
  var i = 1;
  for (i = 1; i < CSB.maxFilesOpen; i++) {
    if (CSB.GETFILE(i) === null) break;
  }
  fileTable[i].SetFile(f, name);
  CSB.GETFILETABLE(i).Enciphered(false);
  return sw(i);
};

CSB.CREATE = function(fname, flags, dieIfError) {
  var f = new File();
  var i = 1;
  for (i = 1; i < CSB.maxFilesOpen; i++) {
    if (CSB.GETFILE(i) === null) break;
  }
  if (i === CSB.maxFilesOpen) {
    if (dieIfError) die(141, "File table full");
    return -1;
  }
  fileTable[i].SetFile(f, fname);
  return sw(i);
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
  // Trigger UI redraw
};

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
