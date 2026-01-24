// *********************************************************
//  This collection of code is a translation of the
//  'Create New Adventure' function.  It reads an
//  old Dungeon Master  or Prison save file and creates
//  a new Chaos Strikes Back  save file.
// *********************************************************

var CSB = CSB || {};

// Type definitions (local to this file for simplicity)
var pnt = null; // Pointer type

// Structure definitions - converted to ES5 function prototypes
function DlgButton(byte0, byte1, rectPos2, byte10, byte11) {
  this.byte0 = byte0 || 0;
  this.byte1 = byte1 || 0;
  this.rectPos2 = rectPos2 || { x1: 0, y1: 0, x2: 0, y2: 0 };
  this.byte10 = byte10 || 0;
  this.byte11 = byte11 || 0;
}

function S12406(byte0, byte1, pDlgButton2, pnt6, pnt10) {
  this.byte0 = byte0 || 0;
  this.byte1 = byte1 || 0;
  this.pDlgButton2 = pDlgButton2 || null;
  this.pnt6 = pnt6 || null;
  this.pnt10 = pnt10 || null;
}

function STRUCT6(int0, word4) {
  this.int0 = int0 || 0;
  this.word4 = word4 || 0;
}

function STRUCT12(long0, word4, word6, fnc8) {
  this.long0 = long0 || 0;
  this.word4 = word4 || 0;
  this.word6 = word6 || 0;
  this.fnc8 = fnc8 || null;
}

function ARRAY_092(uWord_0, uLong_2) {
  this.uWord_0 = uWord_0 || 0;
  this.uLong_2 = uLong_2 || 0;
}

function STRUCT070(uBytes_0) {
  this.uBytes_0 = uBytes_0 || new Uint8Array(3);
}

function PORTRAIT() {
  this.name_000 = "";
  this.title_008 = "";
  this.uByte_28 = 0;
  this.uByte_29 = 0;
  this.uByte_30 = 0;
  this.uByte_31 = 0;
  this.Byte_32 = 0;
  this.uByte_33 = 0;
  this.uByte_34 = 0;
  this.fill_35 = new Uint8Array(5);
  this.uByte_40 = 0;
  this.uByte_41 = 0;
  this.uByte_42 = 0;
  this.fill_43 = new Uint8Array(1);
  this.uWord_44 = 0;
  this.uWord_46 = 0;
  this.uWord_48 = 0;
  this.uWord_50 = 0;
  this.uWord_52 = 0;
  this.health_054 = 0;
  this.uWord_056 = 0;
  this.stamina_058 = 0;
  this.uWord_060 = 0;
  this.mana_062 = 0;
  this.uWord_064 = 0;
  this.uWord_066 = 0;
  this.uWord_068 = 0;
  this.struct070 = [];
  for (var i = 0; i < 7; i++) {
    this.struct070[i] = new STRUCT070();
  }
  this.fill_091 = new Uint8Array(1);
  this.array_092 = [];
  for (var i = 0; i < 20; i++) {
    this.array_092[i] = new ARRAY_092();
  }
  this.uWord_212 = new Uint16Array(30);
  this.uWord_272 = 0;
  this.uWord_274 = 0;
  this.fill_276 = new Uint8Array(60);
  this.pixels_336 = new Uint8Array(464);
}

function BLOCK1_FMTx() {
  this.ubytes_000 = new Uint8Array(256);
  this.ubytes_256 = new Uint8Array(32);
  this.ubytes_288 = new Uint8Array(8);
  this.ubytes_296 = new Uint8Array(2);
  this.ubyte_298 = 0;
  this.ubyte_299 = 0;
  this.ubyte_300 = 0;
  this.ubyte_301 = 0;
  this.ubytes_302 = new Uint8Array(8);
  this.ubytes_310 = new Uint8Array(32);
  this.ubytes_342 = new Uint8Array(32);
  this.uword_374 = 0;
  this.uword_376 = 0;
  this.uword_378 = 0;
  this.ubytes_380 = new Uint8Array(134);
}

function BLOCK1_FMT2() {
  this.ubytes_000 = new Uint8Array(256);
  this.ubytes_256 = new Uint8Array(32);
  this.ubytes_288 = new Uint8Array(8);
  this.ubytes_296 = new Uint8Array(2);
  this.ubyte_298 = 0;
  this.ubyte_299 = 0;
  this.ubyte_300 = 0;
  this.ubyte_301 = 0;
  this.ubytes_302 = new Uint8Array(6);
  this.ulong_308 = 0;
  this.ubytes_312 = new Uint8Array(30);
  this.ubytes_342 = new Uint8Array(32);
  this.uword_374 = 0;
  this.uword_376 = 0;
  this.uword_378 = 0;
  this.ubytes_380 = new Uint8Array(134);
}

function BLOCK2() {
  this.bytes_000 = new Uint8Array(6);
  this.word_006 = 0;
  this.bytes_008 = new Uint8Array(2);
  this.numCharacter_010 = 0;
  this.fill_12 = 0;
  this.bytes_014 = new Uint8Array(14);
  this.numTimers_028 = 0;
  this.bytes_030 = new Uint8Array(16);
  this.word_046 = 0;
  this.bytes_048 = new Uint8Array(80);
}

function DUNGEON_DAT_INDEX() {
  this.bytes_00 = new Uint8Array(2);
  this.cellArraySize_2 = 0;
  this.numLevel_04 = 0;
  this.bytes_05 = new Uint8Array(1);
  this.numIndirectText_06 = 0;
  this.bytes_08 = new Uint8Array(2);
  this.numObj_10 = 0;
  this.numDBEnt_12 = new Uint16Array(16);
}

function LEVEL_DESCRIPTOR() {
  this.bytes_00 = new Uint8Array(8);
  this.word_08 = 0;
  this.bytes_10 = new Uint8Array(6);
}

function OBJECT_LIST_INDEX(word_00) {
  this.word_00 = word_00 || 0;
}

function GAMESTRUCT() {
  this.word_0000 = 0;
  this.word_0002 = 0;
  this.filename_0004 = "";
  this.word_0036 = 0;
  this.block1_0038 = { block1Fmt1: new BLOCK1_FMTx(), block1Fmt2: new BLOCK1_FMT2() };
  this.block2_0550 = new BLOCK2();
  this.pIndirectTextIndex_0678 = null;
  this.pCellArray_682 = null;
  this.pLevelDescriptors_0686 = null;
  this.pDungeonDatIndex_0690 = null;
  this.pObjectListIndex_0694 = null;
  this.pWords_0698 = null;
  this.numObj_0702 = 0;
  this.pWord_0704 = null;
  this.pDB_0708 = [];
  for (var i = 0; i < 16; i++) {
    this.pDB_0708[i] = null;
  }
  this.portrait_0772 = [];
  for (var i = 0; i < 4; i++) {
    this.portrait_0772[i] = new PORTRAIT();
  }
  this.bytes_3972 = new Uint8Array(128);
  this.pointer_4100 = null;
  this.pointer_4104 = null;
  this.pointer_4108 = null;
}

function ARRAY_5202(pntr_0, ubyte_4, fill_5) {
  this.pntr_0 = pntr_0 || null;
  this.ubyte_4 = ubyte_4 || 0;
  this.fill_5 = fill_5 || 0;
}

function CHARACTER_IMAGE() {
  this.ubytes = new Uint8Array(464);
}

function STRUCT422A(long_0, pointer_4, pointer_8) {
  this.long_0 = long_0 || 0;
  this.pointer_4 = pointer_4 || null;
  this.pointer_8 = pointer_8 || null;
}

function STRUCT422() {
  this.pointer_0 = null;
  this.Word_4 = 0;
  this.DBankLen_6 = 0;
  this.pointer_10 = null;
  this.bytesRemaining_14 = 0;
}

function HANDLELIST() {
  this.memSize_0 = 0;
  this.byte_4 = 0;
  this.byte_5 = 0;
  this.next_6 = null;
  this.maxHandles_10 = 0;
  this.numHandles_12 = 0;
  this.searchStartIndex_14 = 0;
}

function OBJHEADER() {
  this.length_0 = 0;
  this.byte_4 = 0;
  this.byte_5 = 0;
  this.self_6 = null;
  this.word_10 = 0;
}

function E() {
  this.numCharacter_24814 = 0;
  this.pGames_24812 = null;
  this.Word24808 = 0;
  this.Word24806 = 0;
  this.Word24804 = 0;
  this.Word24802 = 0;
  this.Word24800 = 0;
  this.Word24798 = 0;
  this.Word24796 = 0;
  this.Word24794 = 0;
  this.Pnt24792 = null;
  this.Long24300 = 0;
  this.allocatedHandles_24296 = [];
  for (var i = 0; i < 100; i++) {
    this.allocatedHandles_24296[i] = null;
  }
  this.allocatedObjects_23896 = [];
  for (var i = 0; i < 100; i++) {
    this.allocatedObjects_23896[i] = null;
  }
  this.numAllocatedObjects_23496 = 0;
  this.Byte23494 = new Uint8Array(1);
  this.Byte23394 = new Uint8Array(10608);
  this.Word23398 = 0;
  this.Word23396 = 0;
  this.Word12196 = 0;
  this.GameFile = 0;
  this.Word12184 = 0;
  this.palette10938 = null;
  this.Long9220 = 0;
  this.FirstQueuedMouseEvent = 0;
  this.LastQueuedMouseEvent = 0;
  this.Byte9212 = 0;
  this.Byte9211 = 0;
  this.Word9210 = 0;
  this.Word9208 = 0;
  this.Word9206 = 0;
  this.Word9204 = 0;
  this.Byte9202 = new Uint8Array(30);
  this.Byte9172 = new Uint8Array(6);
  this.Word9124 = 0;
  this.Word9122 = 0;
  this.Word9120 = 0;
  this.Word9116 = 0;
  this.Word9110 = 0;
  this.Word9108 = 0;
  this.Word9106 = 0;
  this.Word9104 = 0;
  this.Word9102 = 0;
  this.Word9098 = 0;
  this.Word8842 = new Int16Array(1);
  this.Word8330 = new Int16Array(1);
  this.Word8328 = new Int16Array(1);
  this.Word8074 = 0;
  this.Word8072 = 0;
  this.Word8070 = 0;
  this.Word8068 = 0;
  this.Word8066 = 0;
  this.align8064 = new Int16Array(3);
  this.Pnt8064 = null;
  this.Pnt8060 = null;
  this.Word8056 = 0;
  this.Word8054 = 0;
  this.PhysicalBase = null;
  this.Word8048 = 0;
  this.Word7062 = 0;
  this.ActualCharacter = 0;
  this.characterImages_7058 = [];
  for (var i = 0; i < 4; i++) {
    this.characterImages_7058[i] = new CHARACTER_IMAGE();
  }
  this.array_5202 = [];
  for (var i = 0; i < 4; i++) {
    this.array_5202[i] = new ARRAY_5202();
  }
  this.Word5178 = 0;
  this.wRectPos5176 = { x1: 0, y1: 0, x2: 0, y2: 0 };
  this.Word5168 = 0;
  this.EditBoxSelected = 0;
  this.EditBoxPosition = 0;
  this.Byte4930 = new Uint8Array(1);
  this.Byte4694 = new Uint8Array(464);
  this.Byte4228 = new Uint8Array(464);
  this.Byte3764 = new Uint8Array(880);
  this.Word3122 = 0;
  this.Word826 = new Int16Array(5);
  this.Word816 = new Int16Array(16);
  this.Word784 = new Int16Array(17);
  this.Word750 = new Int16Array(8);
  this.Word734 = new Int16Array(6);
  this.Word722 = new Int16Array(6);
  this.Pnt714 = [];
  for (var i = 0; i < 7; i++) {
    this.Pnt714[i] = null;
  }
  this.Word686 = 0;
  this.pw664 = null;
  this.Pnt660 = null;
  this.pw656 = null;
  this.pw652 = null;
  this.pAllocDBank434 = null;
  this.objList430 = null;
  this.Word426 = 0;
  this.numHeap_424 = 1;
  this.struct422 = new STRUCT422();
}

// Global E instance
var e = new E();

// Selected color
var SelectedColor = 0;

// Utility function: Times
function Times(P1, P2) {
  return P1 * P2;
}

// Utility function: Reverse BMP
function reverseBMP(bmp, n) {
  for (var i = 0; i < n; i++) {
    // Assuming little-endian
    bmp[i] = LE32(bmp[i]);
  }
}

// Utility function: Store Long
function StoreLong(addr, data) {
  var view = new DataView(new ArrayBuffer(4));
  view.setInt32(0, data, true);
  addr[0] = view.getUint8(0);
  addr[1] = view.getUint8(1);
  addr[2] = view.getUint8(2);
  addr[3] = view.getUint8(3);
}

// Utility function: Load Long
function LoadLong(addr) {
  return (addr[0] | (addr[1] << 8) | (addr[2] << 16) | (addr[3] << 24));
}

// Utility function: Initialize E
function InitializeE() {
  e.numCharacter_24814 = 0;
  e.pGames_24812 = null;
  e.Word24808 = 0;
  e.Word24806 = 0;
  e.Word24804 = 0;
  e.Word24802 = 0;
  e.Word24800 = 0;
  e.Word24798 = 0;
  e.Word24796 = 0;
  e.Word24794 = 0;
  e.Pnt24792 = null;
  e.Long24300 = 0;
  for (var i = 0; i < 100; i++) {
    e.allocatedHandles_24296[i] = null;
    e.allocatedObjects_23896[i] = null;
  }
  e.numAllocatedObjects_23496 = 0;
  e.Byte23494 = new Uint8Array(1);
  e.Byte23394 = new Uint8Array(10608);
  e.Word23398 = 0;
  e.Word23396 = 0;
  e.Word12196 = 0;
  e.GameFile = 0;
  e.Word12184 = 0;
  e.Word8074 = 0;
  e.Word8072 = 0;
  e.Word8070 = 0;
  e.Word8068 = 0;
  e.Word8066 = 0;
  e.Word8056 = 0;
  e.Word8054 = 0;
  e.PhysicalBase = null;
  e.Word8048 = 0;
  e.Word7062 = 0;
  e.ActualCharacter = 0;
  e.Word5178 = 0;
  e.EditBoxSelected = 0;
  e.EditBoxPosition = 0;
  e.Word3122 = 0;
  e.Word686 = 0;
  e.pw664 = null;
  e.Pnt660 = null;
  e.pw656 = null;
  e.pw652 = null;
  e.pAllocDBank434 = null;
  e.objList430 = null;
  e.Word426 = 0;
  e.numHeap_424 = 1;
}

// Utility function: TAG0002d0 (Initialize object lists)
function TAG0002d0() {
  e.numAllocatedObjects_23496 = 0;
  for (var i = 0; i < 100; i++) {
    e.allocatedObjects_23896[i] = null;
    e.allocatedHandles_24296[i] = null;
  }
  TAG007e42(100, 50);
}

// Utility function: TAG00031c (Cleanup)
function TAG00031c() {
  TAG007f54();
}

// Utility function: AllocateMemory
function AllocateMemory(P1) {
  var pnt_4 = TAG007f64(P1, 0x400);
  if (pnt_4 === null) {
    console.error("FATAL ERROR: OUT OF MEMORY REBOOT");
    throw new Error("OUT OF MEMORY");
  }
  var pnt_8 = ObjHandle2ObjData(pnt_4);
  e.allocatedObjects_23896[e.numAllocatedObjects_23496] = pnt_8;
  e.allocatedHandles_24296[e.numAllocatedObjects_23496] = pnt_4;
  e.numAllocatedObjects_23496++;
  return pnt_8;
}

// Utility function: RemoveObjectAndHandle
function RemoveObjectAndHandle(index) {
  var last = e.numAllocatedObjects_23496;
  e.allocatedHandles_24296[index] = e.allocatedHandles_24296[last];
  e.allocatedObjects_23896[index] = e.allocatedObjects_23896[last];
}

// Utility function: ReleaseObject
function ReleaseObject(P1) {
  var pnt_4 = null;
  for (var w_6 = 0; w_6 < e.numAllocatedObjects_23496; w_6++) {
    if (P1 === e.allocatedObjects_23896[w_6]) {
      pnt_4 = e.allocatedHandles_24296[w_6];
      e.numAllocatedObjects_23496--;
      if (w_6 < e.numAllocatedObjects_23496) {
        RemoveObjectAndHandle(w_6);
      }
      e.allocatedObjects_23896[e.numAllocatedObjects_23496] = null;
      e.allocatedHandles_24296[e.numAllocatedObjects_23496] = null;
      break;
    }
  }
  if (pnt_4 === null) return;
  DecrementReferenceCount(pnt_4);
  TAG007f92(pnt_4);
}

// Utility function: GetSubString
function GetSubString(P1, P2, P3) {
  var A4 = P1;
  var A3 = P2;
  var D7B = P3;
  var pnt_4 = null;

  for (var i = 0; A4[i] !== 0; i++) {
    var D6B = A4[i];
    if (D6B === D7B) {
      P2[0] = 0;
      return A4 + i + 1;
    }
    if (D6B === 64) {
      pnt_4 = "DRIVE B:";
      break;
    }
    if (D6B !== 35) continue;
    pnt_4 = "DRIVE A:";
    break;
  }

  if (pnt_4 !== null) {
    P2[0] = pnt_4[0];
    return null;
  }

  P2[0] = 0;
  return null;
}

// Simple handle-based memory management for JavaScript
var handleTable = [];
var nextHandleId = 1;

// Initialize handle system
function TAG007e42(count, ratio) {
  handleTable = [];
  nextHandleId = 1;
}

// Cleanup handle system
function TAG007f54() {
  handleTable = [];
  nextHandleId = 1;
}

// Allocate memory and return handle
function TAG007f64(size, memType) {
  var handleId = nextHandleId++;
  var data = new Uint8Array(size);
  var handle = {
    id: handleId,
    data: data,
    refCount: 0,
    memType: memType
  };
  handleTable[handleId] = handle;
  return handleId;
}

// Get object data from handle
function ObjHandle2ObjData(handle) {
  var h = handleTable[handle];
  if (h) {
    h.refCount++;
    return h.data;
  }
  return null;
}

// Decrement reference count
function DecrementReferenceCount(handle) {
  var h = handleTable[handle];
  if (h && h.refCount > 0) {
    h.refCount--;
  }
}

// Free handle
function TAG007f92(handle) {
  if (handleTable[handle]) {
    delete handleTable[handle];
  }
}

// Utility function: LE32 (Little Endian 32-bit)
function LE32(value) {
  return ((value & 0xff) << 24) |
         (((value >> 8) & 0xff) << 16) |
         ((value >> 16) & 0xff) << 8 |
         ((value >> 24) & 0xff);
}

// Export to CSB namespace
CSB.DlgButton = DlgButton;
CSB.S12406 = S12406;
CSB.STRUCT6 = STRUCT6;
CSB.STRUCT12 = STRUCT12;
CSB.ARRAY_092 = ARRAY_092;
CSB.STRUCT070 = STRUCT070;
CSB.PORTRAIT = PORTRAIT;
CSB.BLOCK1_FMTx = BLOCK1_FMTx;
CSB.BLOCK1_FMT2 = BLOCK1_FMT2;
CSB.BLOCK2 = BLOCK2;
CSB.DUNGEON_DAT_INDEX = DUNGEON_DAT_INDEX;
CSB.LEVEL_DESCRIPTOR = LEVEL_DESCRIPTOR;
CSB.OBJECT_LIST_INDEX = OBJECT_LIST_INDEX;
CSB.GAMESTRUCT = GAMESTRUCT;
CSB.ARRAY_5202 = ARRAY_5202;
CSB.CHARACTER_IMAGE = CHARACTER_IMAGE;
CSB.STRUCT422A = STRUCT422A;
CSB.STRUCT422 = STRUCT422;
CSB.HANDLELIST = HANDLELIST;
CSB.OBJHEADER = OBJHEADER;
CSB.E = E;
CSB.e = e;
CSB.SelectedColor = SelectedColor;
CSB.Times = Times;
CSB.reverseBMP = reverseBMP;
CSB.StoreLong = StoreLong;
CSB.LoadLong = LoadLong;
CSB.InitializeE = InitializeE;
CSB.TAG0002d0 = TAG0002d0;
CSB.TAG00031c = TAG00031c;
CSB.AllocateMemory = AllocateMemory;
CSB.RemoveObjectAndHandle = RemoveObjectAndHandle;
CSB.ReleaseObject = ReleaseObject;
CSB.GetSubString = GetSubString;
CSB.TAG007f64 = TAG007f64;
CSB.ObjHandle2ObjData = ObjHandle2ObjData;
CSB.DecrementReferenceCount = DecrementReferenceCount;
CSB.TAG007f92 = TAG007f92;
CSB.TAG007e42 = TAG007e42;
CSB.TAG007f54 = TAG007f54;
CSB.LE32 = LE32;
