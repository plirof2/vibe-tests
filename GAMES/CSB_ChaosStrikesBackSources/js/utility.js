// utility.js - Utility Functions (ES5 version)
// Converted from utility.cpp (~887 lines)
// File I/O, memory allocation and helper functions

var CSB = CSB || {};

// ========================================
// Error Handling
// ========================================

CSB.NotImplemented = function(n) {
  var msg = 'You have encountered code at relative address 0x' + n.toString(16) + ' that I thought was unused.\n' +
             'I guess I was wrong. Please let me know about it and circumstances in which it happened.';
  console.error(msg);
};

// ========================================
// UI Keyboard Input
// ========================================

// Extended keyboard constants
CSB.KEY_ESC = 27;
CSB.KEY_UP = 1001;
CSB.KEY_DOWN = 1002;
CSB.KEY_LEFT = 1003;
CSB.KEY_RIGHT = 1004;
CSB.KEY_ENTER = 13;
CSB.KEY_SPACE = 32;
CSB.KEY_F1 = 1005;
CSB.KEY_F2 = 1006;
CSB.KEY_F3 = 1007;
CSB.KEY_F4 = 1008;
CSB.KEY_F5 = 1009;
CSB.KEY_F6 = 1010;
CSB.KEY_F7 = 1011;
CSB.KEY_F8 = 1012;
CSB.KEY_F9 = 1013;
CSB.KEY_F10 = 1014;

var keyboardBuffer = [];
var keyboardBufferHead = 0;
var keyboardBufferTail = 0;

CSB.UI_CONSTAT = function() {
  return keyboardBufferTail - keyboardBufferHead;
};

CSB.UI_DIRECT_CONIN = function() {
  if (keyboardBufferHead === keyboardBufferTail) {
    return 0;
  }
  var ch = keyboardBuffer[keyboardBufferHead];
  keyboardBufferHead = (keyboardBufferHead + 1) & 0x7f;
  return ch;
};

CSB.UI_PushKey = function(ch) {
  if (keyboardBufferTail - keyboardBufferHead < 127) {
    keyboardBuffer[keyboardBufferTail] = ch;
    keyboardBufferTail = (keyboardBufferTail + 1) & 0x7f;
  }
};

CSB.UI_ClearKeyboard = function() {
  keyboardBufferHead = 0;
  keyboardBufferTail = 0;
};

// Get readable key name for debugging
CSB.GetKeyName = function(keyCode) {
  var keyNames = {};
  keyNames[CSB.KEY_ESC] = 'ESC';
  keyNames[CSB.KEY_ENTER] = 'ENTER';
  keyNames[CSB.KEY_UP] = 'UP';
  keyNames[CSB.KEY_DOWN] = 'DOWN';
  keyNames[CSB.KEY_LEFT] = 'LEFT';
  keyNames[CSB.KEY_RIGHT] = 'RIGHT';
  keyNames[CSB.KEY_F1] = 'F1';
  keyNames[CSB.KEY_F2] = 'F2';
  keyNames[CSB.KEY_F3] = 'F3';
  keyNames[CSB.KEY_F4] = 'F4';
  keyNames[CSB.KEY_F5] = 'F5';
  keyNames[CSB.KEY_F6] = 'F6';
  keyNames[CSB.KEY_F7] = 'F7';
  keyNames[CSB.KEY_F8] = 'F8';
  keyNames[CSB.KEY_F9] = 'F9';
  keyNames[CSB.KEY_F10] = 'F10';
  return keyNames[keyCode] || String.fromCharCode(keyCode) || 'UNKNOWN(' + keyCode + ')';
};

// Add document keyboard event listener for web
if (typeof document !== 'undefined' && !CSB.keyboardListenerAdded) {
  CSB.keyboardListenerAdded = true;
  document.addEventListener('keydown', function(e) {
    var ch = e.which || e.keyCode;
    
    // Printable ASCII (32-126)
    if (ch >= 32 && ch <= 126) {
      CSB.UI_PushKey(ch);
    }
    
    // Special keys
    if (ch === 27) { CSB.UI_PushKey(CSB.KEY_ESC); }  // Escape
    if (ch === 13) { CSB.UI_PushKey(CSB.KEY_ENTER); }  // Enter
    if (ch === 32) { CSB.UI_PushKey(CSB.KEY_SPACE); }  // Space
    
    // Arrow keys
    if (ch === 38) { CSB.UI_PushKey(CSB.KEY_UP); }
    if (ch === 40) { CSB.UI_PushKey(CSB.KEY_DOWN); }
    if (ch === 37) { CSB.UI_PushKey(CSB.KEY_LEFT); }
    if (ch === 39) { CSB.UI_PushKey(CSB.KEY_RIGHT); }
    
    // Function keys F1-F10
    if (ch === 112) { CSB.UI_PushKey(CSB.KEY_F1); }
    if (ch === 113) { CSB.UI_PushKey(CSB.KEY_F2); }
    if (ch === 114) { CSB.UI_PushKey(CSB.KEY_F3); }
    if (ch === 115) { CSB.UI_PushKey(CSB.KEY_F4); }
    if (ch === 116) { CSB.UI_PushKey(CSB.KEY_F5); }
    if (ch === 117) { CSB.UI_PushKey(CSB.KEY_F6); }
    if (ch === 118) { CSB.UI_PushKey(CSB.KEY_F7); }
    if (ch === 119) { CSB.UI_PushKey(CSB.KEY_F8); }
    if (ch === 120) { CSB.UI_PushKey(CSB.KEY_F9); }
    if (ch === 121) { CSB.UI_PushKey(CSB.KEY_F10); }
    
    // Prevent default for game keys
    if (ch >= 37 && ch <= 40) e.preventDefault();  // Arrows
    if (ch >= 112 && ch <= 121) e.preventDefault();  // F1-F10
    if (ch === 27) e.preventDefault();  // Escape
  }, false);
}

CSB.die = function(n, msg) {
  var errorMsg = msg || n.toString(16);
  console.error('Fatal error: ' + errorMsg);
  throw new Error(errorMsg);
};

CSB.TAG000a60 = function(errorCode) {
  var errorMsg = 'Loader Error\n0x' + CSB.padStart(errorCode.toString(16), 8, '0');
  console.error(errorMsg);
  CSB.die(errorCode);
};

CSB.TAG0009ee = function(code) {
  return 0;
};

// ========================================
// Memory Allocation
// ========================================

// JavaScript's garbage collector handles memory automatically
// We use Arrays and TypedArrays instead of malloc/free

CSB.MALLOC067 = 67;

CSB.MALLOC = function(size) {
  if (size === -1) return new Uint8Array(1000000);
  return new Uint8Array(size);
};

CSB.MFREE = function(address) {
  // Free memory - automatic in JavaScript (no-op, garbage collector handles it)
};

CSB.MallocMemory = function(size) {
  var p_4 = CSB.MALLOC(size);
  if (p_4 === null || p_4.length === 0) {
    CSB.TAG000a60(1);
  }
  return p_4;
};

CSB.FreeMemory = function(address) {
  if (address !== null && address !== undefined) {
    CSB.MFREE(address);
  }
};

// ========================================
// File I/O - Replaced with Fetch API
// ========================================

CSB.SEEK_SET = 0;
CSB.SEEK_CUR = 1;
CSB.SEEK_END = 2;

// Note: In a browser environment, file access is async
// We use fetch() with ArrayBuffer

function File() {
  this.handle = null;
  this.position = 0;
}

File.prototype.open = function(filename, mode) {
  mode = mode || 'rb';
  return fetch(filename)
    .then(function(response) { return response.arrayBuffer(); })
    .then(function(buffer) {
      this.handle = buffer;
      this.position = 0;
    }.bind(this));
};

File.prototype.read = function(length) {
  if (!this.handle) {
    throw new Error("File not open");
  }
  var endPosition = Math.min(this.position + length, this.handle.byteLength);
  var result = this.handle.slice(this.position, endPosition);
  this.position += length;
  return result;
};

File.prototype.readString = function(length) {
  var bytes = this.read(length);
  var result = "";
  for (var i = 0; i < bytes.length; i++) {
    result += String.fromCharCode(bytes[i]);
  }
  return result;
};

File.prototype.readByte = function() {
  if (this.position >= this.handle.byteLength) {
    return -1;
  }
  var byte = this.handle[this.position++];
  return byte & 0xFF;
};

File.prototype.readInt16 = function() {
  if (this.position + 2 > this.handle.byteLength) {
    return -1;
  }
  var bytes = this.handle.slice(this.position, this.position + 2);
  this.position += 2;
  var view = new DataView(bytes.buffer);
  return view.getInt16(0, true);
};

File.prototype.readInt32 = function() {
  if (this.position + 4 > this.handle.byteLength) {
    return -1;
  }
  var bytes = this.handle.slice(this.position, this.position + 4);
  this.position += 4;
  var view = new DataView(bytes.buffer);
  return view.getInt32(0, true);
};

File.prototype.readInt16_LE = function() {
  if (this.position + 2 > this.handle.byteLength) {
    return -1;
  }
  var bytes = this.handle.slice(this.position, this.position + 2);
  this.position += 2;
  var view = new DataView(bytes.buffer);
  return view.getInt16(0, true);
};

File.prototype.readInt32_LE = function() {
  if (this.position + 4 > this.handle.byteLength) {
    return -1;
  }
  var bytes = this.handle.slice(this.position, this.position + 4);
  this.position += 4;
  var view = new DataView(bytes.buffer);
  return view.getInt32(0, true);
};

File.prototype.seek = function(offset, origin) {
  origin = origin || CSB.SEEK_SET;
  if (origin === CSB.SEEK_SET) {
    this.position = offset;
  } else if (origin === CSB.SEEK_CUR) {
    this.position += offset;
  } else if (origin === CSB.SEEK_END) {
    this.position = this.handle.byteLength + offset;
  }
};

File.prototype.write = function(bytes) {
  if (!this.handle) {
    throw new Error("File not open");
  }
  var writeHandle = new Uint8Array(bytes);
  this.handle = writeHandle;
};

File.prototype.writeByte = function(byte) {
  if (!this.handle) {
    throw new Error("File not open");
  }
  this.handle[this.position++] = byte & 0xFF;
};

File.prototype.writeInt16 = function(value) {
  var view = new DataView(this.handle.buffer);
  view.setInt16(this.position, value, true);
  this.position += 2;
};

File.prototype.writeInt32 = function(value) {
  var view = new DataView(this.handle.buffer);
  view.setInt32(this.position, value, true);
  this.position += 4;
};

File.prototype.close = function() {
  this.handle = null;
};

// Add File to CSB namespace
CSB.File = File;

// File I/O helper functions

CSB.LSEEK = function(offset, file, origin) {
  if (!file || !file.seek) return -1;
  file.seek(offset, origin);
  return file.position;
};

CSB.READ = function(file, len, buf) {
  if (!file) return -1;
  var data = file.read(len);
  if (data instanceof ArrayBuffer) {
    new Uint8Array(buf).set(new Uint8Array(data));
  } else {
    new Uint8Array(buf).set(data);
  }
  return len;
};

CSB.CLOSE = function(handle) {
  if (handle && handle.close) {
    handle.close();
  }
  return 0;
};

CSB.FileSeek = function(handle, offset) {
  var result = CSB.LSEEK(offset, handle, CSB.SEEK_SET);
  if (result !== offset) {
    CSB.TAG000a60(3);
  }
};

CSB.ReadFile = function(handle, size, buffer) {
  var result = CSB.READ(handle, size, buffer);
  if (result !== size) {
    CSB.TAG000a60(4);
  }
};

// ========================================
// Utility Functions
// ========================================

CSB.strCopy = function(dest, src) {
  var A3 = dest;
  var A2 = src;
  var p_4 = 0;
  while (true) {
    A3[p_4] = A2[p_4];
    if (A3[p_4] === 0) break;
    p_4++;
  }
  return A3;
};

CSB.memCopy = function(dest, src, size) {
  var result = new Uint8Array(dest);
  result.set(src.subarray(0, size), 0);
  return result;
};

CSB.memset = function(array, value, size) {
  for (var i = 0; i < size; i++) {
    array[i] = value;
  }
  return array;
};

CSB.memcmp = function(buf1, buf2, size) {
  for (var i = 0; i < size; i++) {
    if (buf1[i] !== buf2[i]) {
      return buf1[i] - buf2[i];
    }
  }
  return 0;
};

CSB.sprintf = function(format) {
  var result = format;
  for (var i = 1; i < arguments.length; i++) {
    var arg = arguments[i];
    result = result.replace(/%[sdXx]/, arg);
  }
  return result;
};

// ========================================
// Endianness Functions
// ========================================

CSB.LittleEndianWord = function(w) {
  return ((w & 0xFF00) >> 8) | ((w & 0xFF) << 8);
};

CSB.LittleEndianDword = function(d) {
  return ((d & 0xFF000000) >>> 24) |
         ((d & 0x00FF0000) >>> 8) |
         ((d & 0x0000FF00) << 8) |
         ((d & 0x000000FF) << 24);
};

CSB.littleEndian = function(W) {
  return ((W * 0x10001) >> 8) & 0xFFFF;
};

// ========================================
// Checksum Functions
// ========================================

CSB.CheckSum = function(P1, P2) {
  var ubA3 = P1;
  var D6W = 0;
  for (var D7W = 4; D7W < 20; D7W++) {
    D6W = CSB.sw(D6W + D7W * ubA3[D7W]);
  }
  var ubA3_2 = P2;
  var wordGearValue = CSB.wordGear(new Uint16Array(P1.buffer, 18, 1)[0]);
  var D5L = 12 * wordGearValue;
  for (var D7W = 0; D7W < D5L; D7W++) {
    var D0W = ubA3_2[D7W];
    D6W = CSB.sw(D6W + D0W * ((D7W & 255) + 1));
  }
  return D6W;
};

CSB.TAG0012f6 = function(P1, size) {
  var uwA3 = new Uint16Array(P1.buffer, P1.byteOffset, size / 2);
  var D6W = 0;
  for (var D7W = CSB.sw(size); D7W > 0; D7W -= 2) {
    var idx = (size - D7W) / 2;
    D6W = CSB.uw(D6W + CSB.littleEndian(uwA3[idx]));
  }
  return D6W;
};

CSB.TAG00132a = function(P1, size) {
  var ubA3 = P1;
  var D6W = 0;
  for (var D7L = size; D7L > 0; D7L--) {
    var idx = size - D7L;
    D6W = CSB.uw(D6W + ubA3[idx]);
  }
  return D6W;
};

// ========================================
// Program Loader Structures
// ========================================

CSB.SEGMENTDESC = function() {
  return {
    SegmentNumber: 0,
    One: 0,
    Offset: 0,
    Length: 0
  };
};

CSB.ITEM20 = function() {
  return {
    Long0: 0,
    Word4: 0,
    Long6: 0,
    Word10: 0,
    Word12: 0,
    Long14: 0,
    Word18: 0
  };
};

CSB.STRUCT148 = function() {
  return {
    malloc: null,
    free: null,
    seek: null,
    read: null,
    handle: -1,
    i_20: 0,
    p_24: null,
    pJumpTable: null,
    p_32: null,
    p_36: null
  };
};

// Global structure for old Atari compatibility
CSB.b = {
  uWord1752: 0x200,
  uWord158: 0,
  uWord160: 0,
  Byte274: new Uint8Array(4),
  Byte290: new Uint8Array(16),
  Item20: CSB.arrayFrom(73, CSB.ITEM20),
  Word2132: CSB.arrayFill(76, 0),
  Long112: 0,
  Byte108: new Uint8Array(13),
  IBank: 0,
  uWord1828: 0
};

CSB.TAG001e5e = function() {
  CSB.b.Byte274.set([65, 58, 92, 70]);
  CSB.b.Byte290.set([
    48, 49, 50, 51, 52, 53, 54, 55,
    56, 57, 65, 66, 67, 68, 69, 70
  ]);
  CSB.b.Item20[0] = { Long0: 0, Word4: 0, Long6: 0, Word10: 9, Word12: 0x8300, Long14: 0, Word18: 0 };
  CSB.b.Item20[1] = { Long0: 0, Word4: 0, Long6: 0, Word10: 258, Word12: 0x8300, Long14: 0, Word18: 0x200 };
  CSB.b.Item20[2] = { Long0: 0, Word4: 0, Long6: 0, Word10: 0x102, Word12: 0x8300, Long14: 0, Word18: 0x200 };
  CSB.b.uWord1752 = 0x200;
};

CSB.TAG001b82 = function(P1) {
  for (var i = 0; i < 76; i++) {
    var D0W = CSB.b.Word2132[2 * i];
    if (D0W === P1) {
      CSB.b.Word2132[2 * i] = 0;
    }
  }
};
