// CSB Types - Converted from CSBTypes.h to ES5
// Defines basic types, enums, and utility functions

var CSB = CSB || {};

// ========================================
// Type Definitions
// ========================================

// JavaScript uses number for all numeric types
// These are type annotations for documentation
// 8-bit integers: number (0-255 or -128-127)
// 16-bit integers: number
// 32-bit integers: number (safe up to 2^53 - 1)
// 64-bit integers: number (may lose precision above 2^53)

// Type aliases for code clarity (these are just comments in JS)
// typedef signed char      i8;   // Use as:  number
// typedef unsigned char    ui8;  // Use as:  number
// typedef _int16          i16;  // Use as:  number
// typedef unsigned _int16  ui16;  // Use as:  number
// typedef _int32          i32;  // Use as:  number
// typedef unsigned _int32  ui32;  // Use as:  number
// typedef _int64          i64;  // Use as:  number (BigInt if needed)
// typedef unsigned _int64  ui64;  // Use as:  number (BigInt if needed)
// typedef i8              *pnt;  // Use as:  number (array index) or Uint8Array
// typedef ui8             *upnt; // Use as:  number (array index) or Uint8Array
// typedef unsigned int     bool32; // Use as:  boolean
// typedef unsigned _int16  HTIMER; // Use as:  number

// ========================================
// Endianness Constants
// ========================================

// JavaScript DataView handles endianness explicitly
// Use true for little-endian (DAT files are little-endian)
CSB.LITTLE_ENDIAN = true;
CSB.BIG_ENDIAN = false;

// ========================================
// Utility Macros as Functions
// ========================================

CSB._max = function(a, b) {
  return (a > b) ? a : b;
};

CSB._min = function(a, b) {
  return (a < b) ? a : b;
};

// ========================================
// Type Casting Helper Functions
// ========================================

// Use these when converting to a smaller type and you either:
// - Don't care if it fits
// - You can prove it fits

CSB.sb = function(x) {
  return (x & 0xFF) | ((x & 0x80) ? 0xFFFFFF00 : 0);
};

CSB.ub = function(x) {
  return x & 0xFF;
};

CSB.sw = function(x) {
  return (x & 0xFFFF) | ((x & 0x8000) ? 0xFFFF0000 : 0);
};

CSB.uw = function(x) {
  return x & 0xFFFF;
};

// ========================================
// Endianness Conversion Functions
// ========================================

// Convert 16-bit value from little-endian to host byte order
CSB.LE16 = function(w) {
  return ((w & 0xFF00) >> 8) | ((w & 0xFF) << 8);
};

// Convert 32-bit value from little-endian to host byte order
CSB.LE32 = function(lng) {
  return ((lng & 0xFF000000) >> 24) |
         ((lng & 0x00FF0000) >> 8) |
         ((lng & 0x0000FF00) << 8) |
         ((lng & 0x000000FF) << 24);
};

// Convert 16-bit value from big-endian to host byte order
CSB.BE16 = function(w) {
  return ((w & 0xFF00) >> 8) | ((w & 0xFF) << 8);
};

// Convert 32-bit value from big-endian to host byte order
CSB.BE32 = function(lng) {
  return ((lng & 0xFF000000) >> 24) |
         ((lng & 0x00FF0000) >> 8) |
         ((lng & 0x0000FF00) << 8) |
         ((lng & 0x000000FF) << 24);
};

// Load 16-bit value from word gear (4 bytes in little-endian)
CSB.wordGear = function(ptr) {
  return (ptr[1] << 8) | ptr[0];
};

// Load 32-bit value from long gear (4 bytes in little-endian)
CSB.LoadLong = function(ptr) {
  return (ptr[3] << 24) | (ptr[2] << 16) | (ptr[1] << 8) | ptr[0];
};

// Two-bit nibble extraction
CSB.TwoBitNibble = function(packedValue, nibbleNum) {
  return (packedValue >> (2 * nibbleNum)) & 3;
};

// TIMER_SEARCH class (stub implementation)
function TIMER_SEARCH() {
  this.m_index = -1;
  this.m_numEntry = 0; // Stub
}

TIMER_SEARCH.prototype.FindNextTimer = function() {
  // Stub - always return false
  return false;
};

TIMER_SEARCH.prototype.TimerAddr = function() {
  // Stub
  return null;
};

TIMER_SEARCH.prototype.AdjustTimerPriority = function() {
  // Stub
};

TIMER_SEARCH.prototype.DeleteTimer = function() {
  // Stub
};

CSB.TIMER_SEARCH = TIMER_SEARCH;

// ========================================
// Constants
// ========================================

CSB.MAX_SCROLL_LINE_LENGTH = 16;
CSB.MAX_LINES_IN_SCROLL = 9;

// ========================================
// Enums
// ========================================

CSB.STATE_OF_FEAR = {
  StateOfFear0: 0,
  StateOfFear2: 2,
  StateOfFear3: 3,
  StateOfFear4: 4,
  StateOfFear5: 5,
  StateOfFear6: 6,
  StateOfFear7: 7
};

// Cell flags - 8-bit value with various bit meanings
// CELLFLAG is just a number (ui8) in JavaScript

CSB.DBTYPE = {
  dbDOOR: 0,
  dbTELEPORTER: 1,
  dbTEXT: 2,
  dbACTUATOR: 3,
  dbMONSTER: 4,
  dbWEAPON: 5,
  dbCLOTHING: 6,
  dbSCROLL: 7,
  dbPOTION: 8,
  dbCHEST: 9,
  dbMISC: 10,
  dbEXPOOL: 11,
  db12: 12,
  db13: 13,
  dbMISSILE: 14,
  dbCLOUD: 15,
  dbUNKNOWN: 16
};

CSB.RNVAL = {
  RNeof: 0xfffe,
  RNnul: 0xffff,
  RNFireball: 0xff80,
  RNPoison: 0xff81,
  RNLightning: 0xff82,
  RNDispellMissile: 0xff83,
  RNZoSpell: 0xff84,
  RNPoisonBolt: 0xff86,
  RNPoisonCloud: 0xff87,
  RNMonsterDeath: 0xffa8,
  RNFluxCage: 0xffb2,
  RNffe4: 0xffe4,
  RNempty: 0x0000
};

CSB.PLACE = {
  PLACE_InDungeon: 1
};

CSB.MONSTER_DAMAGE_RESULT = {
  NO_MONSTER_DIED: 0,
  SOME_NOT_ALL_MONSTERS_DIED: 1,
  ALL_MONSTERS_DIED: 2
};

CSB.TT = {
  TT_MONSTER_Agroup: 32,
  TT_MONSTER_A0: 33,
  TT_MONSTER_A1: 34,
  TT_MONSTER_A2: 35,
  TT_MONSTER_A3: 36,
  TT_MONSTER_Bgroup: 37,
  TT_MONSTER_B0: 38,
  TT_MONSTER_B1: 39,
  TT_MONSTER_B2: 40,
  TT_MONSTER_B3: 41
};

// Aliases for convenience
CSB.TT_MONSTER_A0 = CSB.TT.TT_MONSTER_A0;
CSB.TT_MONSTER_A1 = CSB.TT.TT_MONSTER_A1;
CSB.TT_MONSTER_A2 = CSB.TT.TT_MONSTER_A2;
CSB.TT_MONSTER_A3 = CSB.TT.TT_MONSTER_A3;
CSB.TT_MONSTER_B0 = CSB.TT.TT_MONSTER_B0;
CSB.TT_MONSTER_B1 = CSB.TT.TT_MONSTER_B1;
CSB.TT_MONSTER_B2 = CSB.TT.TT_MONSTER_B2;
CSB.TT_MONSTER_B3 = CSB.TT.TT_MONSTER_B3;

// DELETEMONSTERWHY enum
CSB.DELETEMONSTERWHY = {
  DMW_Unknown: 0,
  DMW_Fusion: 1,
  DMW_MakeRoom: 2,
  DMW_Damage: 3,
  DMW_Movement1: 4,
  DMW_Movement2: 5,
  DMW_numWhy: 6
};

// Alias
CSB.DMW_Damage = CSB.DELETEMONSTERWHY.DMW_Damage;

// DELETEMONSTERPARAMETERS class
function DELETEMONSTERPARAMETERS(w, idx) {
  this.why = w;
  this.dropResidue = 0;
  this.deathCloud = 0;
  this.index = idx;
}

CSB.DELETEMONSTERPARAMETERS = DELETEMONSTERPARAMETERS;

// ========================================
// Global Variables (to be initialized)
// ========================================

CSB.dataTypeMap = null;
CSB.dataIndexMap = null;
CSB.dataMapLength = 0;

// ========================================
// RN Class - Record Name (ES5 Function Constructor)
// ========================================

// Represents a reference to a database record
// Similar to a pointer in original C++ code
function RN() {
  this.indirectIndex = 0xffff;
}

// Constructor with RN value
RN.prototype.constructorRN = function(rnval) {
  this.indirectIndex = rnval;
};

// Constructor with DB type and index
RN.prototype.constructorRN2 = function(dbType, dbIndex) {
  this.indirectIndex = ((dbIndex & 0x03FF) << 2) | ((dbType & 0x0F) << 12) | ((dbIndex & 0xFC00) >> 10);
};

// Constructor with position, DB, and index
RN.prototype.constructorRN3 = function(pos, db, idx) {
  this.indirectIndex = ((idx & 0x03FF) << 2) | ((db & 0x0F) << 12) | ((pos & 0x03) << 10);
};

RN.prototype.swap = function() {
  this.indirectIndex = CSB.LE16(this.indirectIndex);
};

RN.prototype.checkIndirectIndex = function() {
  return this.indirectIndex !== 0xffff;
};

RN.prototype.checkIndirectIndexAssert = function() {
  if (this.indirectIndex === 0xffff) {
    console.error("Bad indirectIndex: 0xffff");
  }
};

RN.prototype.dbType = function() {
  if (!this.checkIndirectIndex()) return CSB.DBTYPE.dbUNKNOWN;
  if (CSB.dataIndexMap[this.indirectIndex] === 0xffff) return CSB.DBTYPE.dbUNKNOWN;
  return CSB.dataTypeMap[this.indirectIndex] & 0xf;
};

RN.prototype.dbNum = function() {
  return this.dbType();
};

RN.prototype.pos = function() {
  this.checkIndirectIndexAssert();
  return (CSB.dataTypeMap[this.indirectIndex] >> 4) & 3;
};

RN.prototype.setPosition = function(p) {
  this.checkIndirectIndexAssert();
  CSB.dataTypeMap[this.indirectIndex] = (CSB.dataTypeMap[this.indirectIndex] & 0xcf) | ((p & 3) << 4);
  return this;
};

RN.prototype.idx = function() {
  this.checkIndirectIndexAssert();
  return CSB.dataIndexMap[this.indirectIndex];
};

RN.prototype.setIdx = function(value) {
  this.checkIndirectIndexAssert();
  CSB.dataIndexMap[this.indirectIndex] = value;
};

RN.prototype.ConvertToInteger = function() {
  return this.indirectIndex;
};

RN.prototype.IsMagicSpell = function() {
  return this.indirectIndex >= CSB.RNVAL.RNFireball;
};

RN.prototype.IsNonPhysicalSpell = function() {
  return this.indirectIndex >= CSB.RNVAL.RNDispellMissile;
};

RN.prototype.IsAKey = function() {
  return false;
};

RN.prototype.NonMaterial = function() {
  return false;
};

RN.prototype.Levitating = function() {
  return false;
};

RN.prototype.VerticalSize = function() {
  return 0;
};

RN.prototype.NameIndex = function() {
  return 0;
};

RN.prototype.DescIndex = function() {
  return 0;
};

RN.prototype.CreateSpell = function(n) {
  this.indirectIndex = CSB.RNVAL.RNFireball + n;
};

RN.prototype.GetSpellType = function() {
  return 0;
};

RN.prototype.LittleEndian = function() {
  this.indirectIndex = CSB.LE16(this.indirectIndex);
};

RN.prototype.Compare = function(rn) {
  return this.indirectIndex === rn.indirectIndex;
};

RN.prototype.Equals = function(rnval) {
  if (rnval >= 0xff00 || rnval === CSB.RNVAL.RNempty) {
    return this.indirectIndex === rnval;
  }
  return false;
};

RN.prototype.NotEquals = function(rnval) {
  if (rnval >= 0xff00 || rnval === 0) {
    return this.indirectIndex !== rnval;
  }
  return false;
};

RN.prototype.CompareRN = function(rn) {
  return this.indirectIndex === rn.indirectIndex;
};

RN.prototype.IsSameObjectAs = function(obj) {
  return this.indirectIndex === obj.indirectIndex;
};

RN.prototype.GreaterThan = function(rnval) {
  if (rnval >= 0xff00) {
    console.error("Illegal RN in GreaterThan");
    return false;
  }
  return this.indirectIndex > rnval;
};

RN.prototype.LessThan = function(rnval) {
  if (rnval >= 0xff00) {
    console.error("Illegal RN in LessThan");
    return false;
  }
  return this.indirectIndex < rnval;
};

RN.prototype.ConstructFromInteger = function(i) {
  this.indirectIndex = CSB.uw(i);
  this.checkIndirectIndexAssert();
};

RN.prototype.NonExtendedInteger = function(i) {
  this.indirectIndex = CSB.uw(i);
};

RN.prototype.checkIndirectIndexSafe = function(i) {
  return i < 0xff00;
};

// Static factory methods
RN.fromRNVAL = function(rnval) {
  var rn = new RN();
  rn.indirectIndex = rnval;
  return rn;
};

RN.fromDB = function(dbType, dbIndex) {
  var rn = new RN();
  rn.indirectIndex = ((dbIndex & 0x03FF) << 2) | ((dbType & 0x0F) << 12) | ((dbIndex & 0xFC00) >> 10);
  return rn;
};

RN.fromPosDB = function(pos, db, idx) {
  var rn = new RN();
  rn.indirectIndex = ((idx & 0x03FF) << 2) | ((db & 0x0F) << 12) | ((pos & 0x03) << 10);
  return rn;
};

RN.empty = function() {
  return new RN();
};

// Add RN to CSB namespace
CSB.RN = RN;

// ========================================
// SRCHPKT Struct (ES5 Function Constructor)
// ========================================

function SRCHPKT() {
  this.place = CSB.PLACE.PLACE_InDungeon;
  this.level = 0;
  this.x = 0;
  this.y = 0;
}

CSB.SRCHPKT = SRCHPKT;

// ========================================
// BUTTON_DEF Struct (ES5 Function Constructor)
// ========================================

function BUTTON_DEF() {
  this.x1 = 0;
  this.x2 = 0;
  this.y1 = 0;
  this.y2 = 0;
}

CSB.BUTTON_DEF = BUTTON_DEF;
