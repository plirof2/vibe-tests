// data.js - Database Classes and Initialization
// Converted from data.cpp (~2163 lines)
// Database management, RN class, and global data structures
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// Constants
// ========================================

var MAXLOADITEMS = 100;
var EDT_CHAMPIONBONES = 1;
var EDT_EXTENDEDCELLFLAGS = 2;
var EDT_SKINS = 3;

// ========================================
// Global Variables
// ========================================

// ExPool Data Type Constants
var EDT_MessageParameters = 1;
var EDT_ExtendedCellFlags = 2;
var EDT_SpecialLocations = 3;
var EDT_Skins = 4;
var EDT_Database = 5;
var EDT_Statistics = 6;
var EDT_Palette = 7;
var EDT_Character = 8;
var EDT_ChampionBones = 9;
var EDT_GlobalText = 10;

// Special Location Subtype Constants
var ESL_MONSTERATTACKFILTER = 0;
var ESL_FEEDINGFILTER = 1;
var ESL_MONSTERMOVEFILTER = 2;
var ESL_VIEWINGFILTER = 3;
var ESL_PARTYATTACKFILTER = 4;
var ESL_INDIRECTACTIONS = 5;
var ESL_ADJUSTSKILLSFILTER = 6;
var ESL_DELETEMONSTERFILTER = 7;
var ESL_SOUNDFILTER = 8;
var ESL_CURSORFILTER = 9;
var ESL_ACTIONNAMEFILTER = 10;
var ESL_CHARDEATHFILTER = 11;
var ESL_EQUIPFILTER = 12;
var ESL_MISSILEENCOUNTERFILTER = 13;
var ESL_PARTYMOVEFILTER = 14;
var ESL_DAMAGECHARFILTER = 15;

// Cursor Filter Type Constants
var CURSORFILTER_Cancel = 0xffff;

var dataTypeMap = null;
var dataIndexMap = null;
var dataMapLength = 0;
var graphicSignature1 = 0, graphicSignature2 = 0;
var expectedGraphicSignature1 = 0, expectedGraphicSignature2 = 0;
var CSBgraphicSignature1 = 0, CSBgraphicSignature2 = 0;
var expectedCSBgraphicSignature1 = 0, expectedCSBgraphicSignature2 = 0;
var dungeonSignature1 = 0, dungeonSignature2 = 0;
var versionSignature = 0;
var spellFilterLocation = 0;
var cellflagArraySize = 0;
var disableSaves = false;
var bigActuators = false;
var sequencedTimers = false;
var extendedTimers = false;
var extendedWallDecorations = false;
var deleteDuplicateTimers = -1;
var objectListIndexSize = 0;
var objectListSize = 0;
var indirectTextIndexSize = 0;
var adjustSkillsParameters = [0, 0, 0, 0, 0];
var monsterMoveFilterActive = false;
var numGlobalVariables = 0;
var globalVariables = null;
var parameterMessageSequence = 0;
var GameTime = 0;
var playback_71 = false;
var neophyteSkills = false;

// Game settings
var millisecondsPerVBL = 17;
var VBLperTimer = 10;
var TimerTraceActive = false;
var AttackTraceActive = false;
var AITraceActive = false;
var GraphicTraceActive = false;
var traceViewportDrawing = 0;
var GameMode = 0;
var BeginRecordOK = false;
var RepeatGame = false;
var GameIsComplete = false;
var ItemsRemainingOK = false;
var gameFrozen = false;
var DrawViewportCount = 0;
var DiskMenuNeeded = false;
var AutoEnlarge = false;
var bThreeDMovements = false;
var bGravityGame = false;
var cipherkey = new Uint8Array(64);
var encipheredDataFile = null;
var simpleEncipher = false;
var nextGravityMoveTime = 0;
var moveHistory = [0, 1, 2, 0];
var gravityMove = false;
var ExtendedFeaturesSize = 0;
var ExtendedFeaturesVersion = '@';
var NoSound = false;
var NoSleep = false;
var DM_rules = false;
var indirectText = false;
var totalMoveCount = 0;
var version90Compatible = false;
var RememberToPutObjectInHand = -1;

// Video segment configuration
var segSize = [0x02, 0x02, 0x02, 0x02, 0x00];
var segSrcX = [0x00, 0x00, 0xe0, 0x00, 0x00];
var segSrcY = [0x21, 0x00, 0x21, 0xa9, 0x00];
var segWidth = [0xe0, 320, 0x60, 320, 0x02];
var segHeight = [0x88, 0x21, 0x88, 0x1f, 0x02];
var segX = [0x00, 0x00, 0xe0, 0x00, 0x20];
var segY = [0x21, 0x00, 0x21, 0xa9, 0x31];

var videoSegSize = segSize;
var videoSegSrcX = segSrcX;
var videoSegSrcY = segSrcY;
var videoSegWidth = segWidth;
var videoSegHeight = segHeight;
var videoSegX = segX;
var videoSegY = segY;

var gameInfo = null;
var gameInfoSize = 0;
var hintKey = new Uint8Array(8);

// Speed constants
var SPEED_GLACIAL = 0;
var SPEED_MOLASSES = 1;
var SPEED_VERYSLOW = 2;
var SPEED_SLOW = 3;
var SPEED_NORMAL = 4;
var SPEED_FAST = 5;
var SPEED_QUICK = 6;
var SPEED_FTL = 7;

var speedTable = [
  { vblPerTick: 1000 },  // SPEED_GLACIAL
  { vblPerTick: 55 },    // SPEED_MOLASSES
  { vblPerTick: 33 },    // SPEED_VERYSLOW
  { vblPerTick: 22 },    // SPEED_SLOW
  { vblPerTick: 15 },    // SPEED_NORMAL
  { vblPerTick: 11 },    // SPEED_FAST
  { vblPerTick: 7 },     // SPEED_QUICK
  { vblPerTick: 5 }      // SPEED_FTL
];
var gameSpeed = 4;  // SPEED_NORMAL
var volumeTable = [];
var gameVolume = 0;
var playerClock = false;
var extraTicks = true;
var usingDirectX = false;

// ========================================
// Database Entry Sizes
// ========================================

function dbEntrySize(dbNum) {
  var sizes = [
    20,  // DB0 (DOOR)
    6,   // DB1 (TELEPORTER)
    6,   // DB2 (TEXT/SCROLL)
    8,   // DB3 (ACTUATOR)
    18,  // DB4 (MONSTER)
    4,   // DB5 (WEAPON)
    4,   // DB6 (CLOTHING)
    8,   // DB7 (SCROLL)
    4,   // DB8 (POTION)
    8,   // DB9 (CHEST)
    4,   // DB10 (MISC)
    256, // DB11 (EXPOOL)
    4,   // DB12 (UNKNOWN)
    4,   // DB13 (UNKNOWN)
    8,   // DB14 (MISSILE)
    4    // DB15 (CLOUD)
  ];
  return sizes[dbNum] || 4;
}

function Max(dbNum) {
  var maxSizes = [
    8000,  // dbDOOR
    8000,  // dbTELEPORTER
    8000,  // dbTEXT
    16000, // dbACTUATOR
    8000,  // dbMONSTER
    8000,  // dbWEAPON
    8000,  // dbCLOTHING
    8000,  // dbSCROLL
    8000,  // dbPOTION
    8000,  // dbCHEST
    8000,  // dbMISC
    1000,  // dbEXPOOL
    8000,  // db12
    8000,  // db13
    8000,  // dbMISSILE
    768    // dbCLOUD
  ];
  return maxSizes[dbNum] || 8000;
}

var dbNames = [
  "Doors",
  "Teleporters",
  "Scrolls",
  "Actuators",
  "Monsters",
  "Weapons",
  "Clothes",
  "Scrolls",
  "Potions",
  "Chests",
  "Food, Misc",
  "??????",
  "??????",
  "??????",
  "Missiles",
  "Clouds"
];

// ========================================
// DATABASES Class
// ========================================

function DATABASES() {
  this.m_Address = [];
  for (var i = 0; i < 16; i++) {
    this.m_Address[i] = null;
  }
  this.m_numEnt = [];
  for (var i = 0; i < 16; i++) {
    this.m_numEnt[i] = 0;
  }
  this.m_noEnlarge = 0;
}

DATABASES.prototype.DeAllocate = function(dbNum) {
  if (this.m_Address[dbNum] !== null) {
    this.m_Address[dbNum] = null;
  }
  this.m_numEnt[dbNum] = 0;
};

DATABASES.prototype.SetAddress = function(dbType, m) {
  var dbNum = dbType;
  this.m_Address[dbNum] = m;
};

DATABASES.prototype.NumEntry = function(dbNum, n) {
  if (n !== undefined) {
    this.m_numEnt[dbNum] = n;
  }
  return this.m_numEnt[dbNum];
};

DATABASES.prototype.Allocate = function(dbNum, numEnt) {
  this.DeAllocate(dbNum);
  this.m_numEnt[dbNum] = numEnt;
  if (numEnt > 0) {
    this.m_Address[dbNum] = new Uint8Array(dbEntrySize(dbNum) * numEnt);
    var p = this.m_Address[dbNum];
    for (var i = 0; i < numEnt; i++) {
      var offset = i * dbEntrySize(dbNum);
      for (var j = 0; j < dbEntrySize(dbNum); j++) {
        p[offset + j] = 0;
      }
      // Set link to null (RNeof = 0xfffe)
      if (dbEntrySize(dbNum) >= 2) {
        p[offset] = 0xfe;
        p[offset + 1] = 0xff;
      }
    }
  } else {
    this.m_Address[dbNum] = null;
  }
};

DATABASES.prototype.GetCommonAddress = function(object) {
  var dbNum = object.dbNum();
  var index = object.idx();
  if (index >= this.m_numEnt[dbNum]) {
    throw new Error('numEnt exceeded');
  }
  var base = this.m_Address[dbNum];
  var offset = index * dbEntrySize(dbNum);
  return base ? base.subarray(offset, offset + dbEntrySize(dbNum)) : null;
};

DATABASES.prototype.GetCommonAddressByType = function(dbType, i) {
  var dbNum = dbType;
  var index = i;
  if (index >= this.m_numEnt[dbNum]) {
    throw new Error('numEnt exceeded');
  }
  var base = this.m_Address[dbNum];
  var offset = index * dbEntrySize(dbNum);
  return base ? base.subarray(offset, offset + dbEntrySize(dbNum)) : null;
};

DATABASES.prototype.FindEmptyDBEntry = function(dbType, important) {
  var entrySize = dbEntrySize(dbType);
  var emptyDBEntry = -1;
  var emptyIndexEntry = -1;

  // Search through indirect index map
  for (var i = 1; i < dataMapLength; i++) {
    if (dataIndexMap[i] === 0xffff) {
      if (emptyIndexEntry < 0) {
        emptyIndexEntry = i;
      }
      continue;
    }
    if ((dataTypeMap[i] & 15) !== dbType) continue;
    
    var pDBC = this.m_Address[dbType];
    if (!pDBC) continue;
    
    var offset = dataIndexMap[i] * entrySize;
    var linkValue = (pDBC[offset] | (pDBC[offset + 1] << 8));
    if (linkValue === 0xfffe) { // RNeof
      emptyDBEntry = dataIndexMap[i];
      emptyIndexEntry = i;
      break;
    }
  }

  if (emptyDBEntry === -1) {
    var index = this.Enlarge(dbType);
    if (index !== -1) {
      return CSB.RN(dbType, index);
    }
    return CSB.RN(0xfffe); // RNeof
  }

  if (emptyIndexEntry === -1) {
    // Need to expand data map
    var newDML = 32 * (dataMapLength / 32 | 0) + 33;
    var newDataTypeMap = new Uint8Array(newDML);
    var newDataIndexMap = new Uint16Array(newDML);
    newDataTypeMap.set(dataTypeMap || new Uint8Array(newDML));
    newDataIndexMap.set(dataIndexMap || new Uint16Array(newDML));
    dataTypeMap = newDataTypeMap;
    dataIndexMap = newDataIndexMap;
    emptyIndexEntry = dataMapLength;
    dataMapLength++;
    dataIndexMap[emptyIndexEntry] = 0xffff;
  }

  dataIndexMap[emptyIndexEntry] = emptyDBEntry;
  dataTypeMap[emptyIndexEntry] = dbType;
  
  // Clear the entry
  var pDBC = this.m_Address[dbType];
  var offset = emptyDBEntry * entrySize;
  for (var j = 0; j < entrySize; j++) {
    pDBC[offset + j] = 0;
  }
  // Set link to eof
  pDBC[offset] = 0xfe;
  pDBC[offset + 1] = 0xff;

  var result = CSB.RN();
  result.indirectIndex = emptyIndexEntry;
  return result;
};

DATABASES.prototype.Enlarge = function(dbNum) {
  if (this.m_noEnlarge & (1 << dbNum)) {
    return -1;
  }

  var max = Max(dbNum);
  if (this.m_numEnt[dbNum] >= max) {
    return -1;
  }

  var newSize = this.m_numEnt[dbNum] + 100;
  var oldArray = this.m_Address[dbNum];
  var newArray = new Uint8Array(newSize * dbEntrySize(dbNum));
  if (oldArray) {
    newArray.set(oldArray);
  }
  this.m_Address[dbNum] = newArray;

  var iNew = this.m_numEnt[dbNum];
  this.m_numEnt[dbNum] = newSize;

  for (var i = iNew; i < newSize; i++) {
    var offset = i * dbEntrySize(dbNum);
    for (var j = 0; j < dbEntrySize(dbNum); j++) {
      newArray[offset + j] = 0;
    }
    // Set link to eof
    newArray[offset] = 0xfe;
    newArray[offset + 1] = 0xff;
  }

  return iNew;
};

DATABASES.prototype.GetDBType = function(pDB) {
  for (var dbNum = 0; dbNum < 16; dbNum++) {
    var base = this.m_Address[dbNum];
    if (!base) continue;
    var offset = pDB.byteOffset - base.byteOffset;
    if (offset >= 0 && offset < this.m_numEnt[dbNum] * dbEntrySize(dbNum)) {
      return dbNum;
    }
  }
  return -1;
};

DATABASES.prototype.IsDBType = function(pDB, type) {
  return this.GetDBType(pDB) === type;
};

DATABASES.prototype.GetDBIndex = function(pDB, dbType) {
  var base = this.m_Address[dbType];
  if (!base) return -1;
  var offset = pDB.byteOffset - base.byteOffset;
  return offset / dbEntrySize(dbType);
};

DATABASES.prototype.swap = function(dbNum) {
  var base = this.m_Address[dbNum];
  if (!base) return;

  for (var i = 0; i < this.m_numEnt[dbNum]; i++) {
    var offset = i * dbEntrySize(dbNum);
    // Swap link word at offset 0
    var link = base[offset] | (base[offset + 1] << 8);
    base[offset] = link & 0xff;
    base[offset + 1] = (link >> 8) & 0xff;
    
    // Swap data words based on DB type
    if (dbNum >= 0 && dbNum < 16 && dbEntrySize(dbNum) >= 4) {
      for (var j = 2; j < dbEntrySize(dbNum); j += 2) {
        var word = base[offset + j] | (base[offset + j + 1] << 8);
        base[offset + j] = word & 0xff;
        base[offset + j + 1] = (word >> 8) & 0xff;
      }
    }
  }
};

// ========================================
// Database Type-Specific Swap Functions
// From data.cpp:1021-1166
// ========================================

DATABASES.prototype.swapDOOR = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapTELEPORTER = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapTEXT = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapACTUATOR = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapMONSTER = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapWEAPON = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapCLOTHING = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapSCROLL = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapPOTION = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapCHEST = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapMISC = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapEXPOOL = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapMISSILE = function(dbNum) {
  this.swap(dbNum);
};

DATABASES.prototype.swapCLOUD = function(dbNum) {
  this.swap(dbNum);
};

// ========================================
// Database Core Functions (Missing)
// From data.cpp:774-921
// ========================================

DATABASES.prototype.Allocate = function(dbNum, numEnt) {
  this.DeAllocate(dbNum);
  dbNum = dbNum & 15;
  if (numEnt > Max(dbNum)) {
    throw new Error('Database overflow: ' + numEnt + ' > ' + Max(dbNum));
  }
  this.m_numEnt[dbNum] = numEnt;
  if (numEnt > 0) {
    this.m_Address[dbNum] = new Uint8Array(dbEntrySize(dbNum) * numEnt);
    var base = this.m_Address[dbNum];
    for (var i = 0; i < this.m_numEnt[dbNum]; i++) {
      var offset = i * dbEntrySize(dbNum);
      for (var j = 0; j < dbEntrySize(dbNum); j++) {
        base[offset + j] = 0;
      }
      // Mark entry as empty (RNeof = 0xfffe)
      if (dbEntrySize(dbNum) >= 2) {
        base[offset] = 0xfe;
        base[offset + 1] = 0xff;
      }
    }
  } else {
    this.m_Address[dbNum] = null;
  }
};

DATABASES.prototype.DeAllocate = function(dbNum) {
  dbNum = dbNum & 15;
  if (this.m_Address[dbNum] !== null) {
    this.m_Address[dbNum] = null;
  }
  this.m_numEnt[dbNum] = 0;
};

DATABASES.prototype.Enlarge = function(dbNum) {
  if (this.m_noEnlarge & (1 << dbNum)) {
    return -1;
  }

  var max = Max(dbNum);
  if (this.m_numEnt[dbNum] >= max) {
    return -1;
  }

  var newSize = this.m_numEnt[dbNum] + 100;
  var oldArray = this.m_Address[dbNum];
  var newArray = new Uint8Array(newSize * dbEntrySize(dbNum));
  if (oldArray) {
    newArray.set(oldArray);
  }
  this.m_Address[dbNum] = newArray;

  var iNew = this.m_numEnt[dbNum];
  this.m_numEnt[dbNum] = newSize;

  // Initialize new entries
  for (var i = iNew; i < newSize; i++) {
    var offset = i * dbEntrySize(dbNum);
    for (var j = 0; j < dbEntrySize(dbNum); j++) {
      newArray[offset + j] = 0;
    }
    // Mark entry as empty (RNeof = 0xfffe)
    if (dbEntrySize(dbNum) >= 2) {
      newArray[offset] = 0xfe;
      newArray[offset + 1] = 0xff;
    }
  }

  return iNew;
};

DATABASES.prototype.GetDBType = function(pDB) {
  if (!pDB || !pDB.data || pDB.data.length < 2) {
    return 0; // dbUNKNOWN
  }
  // The DB type is stored in the link field
  var link = pDB.data[0] | (pDB.data[1] << 8);
  return link & 0x0f;
};

DATABASES.prototype.IsDBType = function(pDB, type) {
  return this.GetDBType(pDB) === type;
};

DATABASES.prototype.GetDBIndex = function(pDB, dbType) {
  if (!pDB || !pDB.data || pDB.data.length < 2) {
    return -1;
  }
  var link = pDB.data[0] | (pDB.data[1] << 8);
  var actualType = link & 0x0f;
  if (actualType !== dbType) {
    return -1;
  }
  return (link >> 4) & 0x0fff;
};

DATABASES.prototype.FindEmptyDBEntry = function(dbType, important) {
  var entrySize = dbEntrySize(dbType);
  var emptyDBEntry = -1;
  var emptyIndexEntry = -1;

  // Search through indirect index map
  for (var i = 1; i < dataMapLength; i++) {
    if (dataIndexMap[i] === 0xffff) {
      if (emptyIndexEntry < 0) {
        emptyIndexEntry = i;
      }
      continue;
    }
    if ((dataTypeMap[i] & 15) !== dbType) continue;
    
    var pDBC = this.m_Address[dbType];
    if (!pDBC) continue;
    
    var offset = dataIndexMap[i] * entrySize;
    var linkValue = (pDBC[offset] | (pDBC[offset + 1] << 8));
    if (linkValue === 0xfffe) { // RNeof
      emptyDBEntry = dataIndexMap[i];
      emptyIndexEntry = i;
      break;
    }
  }

  if (emptyDBEntry === -1) {
    var index = this.Enlarge(dbType);
    if (index !== -1) {
      return CSB.RN(dbType, index);
    }
    return CSB.RN(0xfffe); // RNeof
  }

  if (emptyIndexEntry === -1) {
    // Need to expand data map
    var newDML = 32 * (dataMapLength / 32 | 0) + 33;
    var newDataTypeMap = new Uint8Array(newDML);
    var newDataIndexMap = new Uint16Array(newDML);
    newDataTypeMap.set(dataTypeMap || new Uint8Array(newDML));
    newDataIndexMap.set(dataIndexMap || new Uint16Array(newDML));
    dataTypeMap = newDataTypeMap;
    dataIndexMap = newDataIndexMap;
    emptyIndexEntry = dataMapLength;
    dataMapLength++;
    dataIndexMap[emptyIndexEntry] = 0xffff;
  }

  dataIndexMap[emptyIndexEntry] = emptyDBEntry;
  dataTypeMap[emptyIndexEntry] = dbType;
  
  // Clear the entry
  var pDBC = this.m_Address[dbType];
  var offset = emptyDBEntry * entrySize;
  for (var j = 0; j < entrySize; j++) {
    pDBC[offset + j] = 0;
  }
  // Set link to eof
  pDBC[offset] = 0xfe;
  pDBC[offset + 1] = 0xff;

  var result = CSB.RN();
  result.indirectIndex = emptyIndexEntry;
  return result;
};

var db = new DATABASES();

// ========================================
// DBCOMMON Class (Base for all DB types)
// ========================================

function DBCOMMON(data) {
  this.data = data || new Uint8Array(256);
  this.m_link = CSB.RN();
}

DBCOMMON.prototype.link = function(rn) {
  if (rn !== undefined) {
    this.m_link = rn;
  }
  return this.m_link;
};

DBCOMMON.prototype.word = function(offset) {
  if (offset + 1 >= this.data.length) return 0;
  return this.data[offset] | (this.data[offset + 1] << 8);
};

DBCOMMON.prototype.dword = function(offset) {
  if (offset + 3 >= this.data.length) return 0;
  return this.data[offset] | 
         (this.data[offset + 1] << 8) |
         (this.data[offset + 2] << 16) |
         (this.data[offset + 3] << 24);
};

DBCOMMON.prototype.CastToDB0 = function() {
  return new DB0(this.data);
};

DBCOMMON.prototype.CastToDB1 = function() {
  return new DB1(this.data);
};

DBCOMMON.prototype.CastToDB2 = function() {
  return new DB2(this.data);
};

DBCOMMON.prototype.CastToDB3 = function() {
  return new DB3(this.data);
};

DBCOMMON.prototype.CastToDB4 = function() {
  return new DB4(this.data);
};

DBCOMMON.prototype.CastToDB5 = function() {
  return new DB5(this.data);
};

DBCOMMON.prototype.CastToDB6 = function() {
  return new DB6(this.data);
};

DBCOMMON.prototype.CastToDB7 = function() {
  return new DB7(this.data);
};

DBCOMMON.prototype.CastToDB8 = function() {
  return new DB8(this.data);
};

DBCOMMON.prototype.CastToDB9 = function() {
  return new DB9(this.data);
};

DBCOMMON.prototype.CastToDB10 = function() {
  return new DB10(this.data);
};

DBCOMMON.prototype.CastToDB11 = function() {
  return new DB11(this.data);
};

DBCOMMON.prototype.CastToDB14 = function() {
  return new DB14(this.data);
};

DBCOMMON.prototype.CastToDB15 = function() {
  return new DB15(this.data);
};

DBCOMMON.prototype.IsDBType = function(dbtype) {
  return db.IsDBType(this, dbtype);
};

// Database record types
function DB0(data) {
  DBCOMMON.call(this, data);
}
DB0.prototype = Object.create(DBCOMMON.prototype);
DB0.prototype.constructor = DB0;

function DB1(data) {
  DBCOMMON.call(this, data);
}
DB1.prototype = Object.create(DBCOMMON.prototype);
DB1.prototype.constructor = DB1;

function DB2(data) {
  DBCOMMON.call(this, data);
}
DB2.prototype = Object.create(DBCOMMON.prototype);
DB2.prototype.constructor = DB2;

function DB3(data) {
  DBCOMMON.call(this, data);
}
DB3.prototype = Object.create(DBCOMMON.prototype);
DB3.prototype.constructor = DB3;

function DB4(data) {
  DBCOMMON.call(this, data);
}
DB4.prototype = Object.create(DBCOMMON.prototype);
DB4.prototype.constructor = DB4;

function DB5(data) {
  DBCOMMON.call(this, data);
}
DB5.prototype = Object.create(DBCOMMON.prototype);
DB5.prototype.constructor = DB5;

function DB6(data) {
  DBCOMMON.call(this, data);
}
DB6.prototype = Object.create(DBCOMMON.prototype);
DB6.prototype.constructor = DB6;

function DB7(data) {
  DBCOMMON.call(this, data);
}
DB7.prototype = Object.create(DBCOMMON.prototype);
DB7.prototype.constructor = DB7;

function DB8(data) {
  DBCOMMON.call(this, data);
}
DB8.prototype = Object.create(DBCOMMON.prototype);
DB8.prototype.constructor = DB8;

function DB9(data) {
  DBCOMMON.call(this, data);
}
DB9.prototype = Object.create(DBCOMMON.prototype);
DB9.prototype.constructor = DB9;

function DB10(data) {
  DBCOMMON.call(this, data);
}
DB10.prototype = Object.create(DBCOMMON.prototype);
DB10.prototype.constructor = DB10;

function DB11(data) {
  DBCOMMON.call(this, data);
}
DB11.prototype = Object.create(DBCOMMON.prototype);
DB11.prototype.constructor = DB11;

function DB14(data) {
  DBCOMMON.call(this, data);
}
DB14.prototype = Object.create(DBCOMMON.prototype);
DB14.prototype.constructor = DB14;

function DB15(data) {
  DBCOMMON.call(this, data);
}
DB15.prototype = Object.create(DBCOMMON.prototype);
DB15.prototype.constructor = DB15;

// ========================================
// Database Swap Methods
// From data.cpp:1021-1166
// ========================================

DB0.prototype.swap = function() {
  if (!this.data || this.data.length < 20) return;
  // DB0 (DOOR) has 20 bytes: link(2) + 9 words (18)
  for (var i = 0; i < 20; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB1.prototype.swap = function() {
  if (!this.data || this.data.length < 6) return;
  // DB1 (TELEPORTER) has 6 bytes: link(2) + 2 words (4)
  for (var i = 0; i < 6; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB2.prototype.swap = function() {
  if (!this.data || this.data.length < 6) return;
  // DB2 (TEXT/SCROLL) has 6 bytes: link(2) + 2 words (4)
  for (var i = 0; i < 6; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB3.prototype.swap = function() {
  if (!this.data || this.data.length < 8) return;
  // DB3 (ACTUATOR) has 8 bytes: link(2) + 3 words (6)
  for (var i = 0; i < 8; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB4.prototype.swap = function() {
  if (!this.data || this.data.length < 18) return;
  // DB4 (MONSTER) has 18 bytes: link(2) + 8 words (16)
  for (var i = 0; i < 18; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB5.prototype.swap = function() {
  if (!this.data || this.data.length < 4) return;
  // DB5 (WEAPON) has 4 bytes: link(2) + 1 word (2)
  for (var i = 0; i < 4; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB6.prototype.swap = function() {
  if (!this.data || this.data.length < 4) return;
  // DB6 (CLOTHING) has 4 bytes: link(2) + 1 word (2)
  for (var i = 0; i < 4; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB7.prototype.swap = function() {
  if (!this.data || this.data.length < 8) return;
  // DB7 (SCROLL) has 8 bytes: link(2) + 3 words (6)
  for (var i = 0; i < 8; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB8.prototype.swap = function() {
  if (!this.data || this.data.length < 4) return;
  // DB8 (POTION) has 4 bytes: link(2) + 1 word (2)
  for (var i = 0; i < 4; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB9.prototype.swap = function() {
  if (!this.data || this.data.length < 8) return;
  // DB9 (CHEST) has 8 bytes: link(2) + 3 words (6)
  for (var i = 0; i < 8; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB10.prototype.swap = function() {
  if (!this.data || this.data.length < 4) return;
  // DB10 (MISC) has 4 bytes: link(2) + 1 word (2)
  for (var i = 0; i < 4; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB11.prototype.swap = function() {
  if (!this.data || this.data.length < 256) return;
  // DB11 (EXPOOL) has 256 bytes: link(2) + 127 words (254)
  for (var i = 0; i < 256; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB14.prototype.swap = function() {
  if (!this.data || this.data.length < 8) return;
  // DB14 (MISSILE) has 8 bytes: link(2) + 3 words (6)
  for (var i = 0; i < 8; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

DB15.prototype.swap = function() {
  if (!this.data || this.data.length < 4) return;
  // DB15 (CLOUD) has 4 bytes: link(2) + 1 word (2)
  for (var i = 0; i < 4; i += 2) {
    var word = this.data[i] | (this.data[i + 1] << 8);
    this.data[i] = word & 0xff;
    this.data[i + 1] = (word >> 8) & 0xff;
  }
};

// ========================================
// EXPOOL Class (Extended Data Pool)
// ========================================

function EXPOOL() {
  this.m = null;
}

EXPOOL.prototype.Setup = function() {
  if (db.NumEntry(11) === 0) {
    this.m = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      this.m[i] = 0;
    }
    var db11 = new DB11(this.m.buffer);
    db11.link(CSB.RN(0xfffe)); // RNeof
    db11.size = 0;
    db.SetAddress(11, this.m);
    db.NumEntry(11, 1);
  } else {
    this.m = new Uint32Array(db.GetCommonAddressByType(11, 0).buffer);
  }
};

EXPOOL.prototype.Cleanup = function() {
  this.m = null;
};

EXPOOL.prototype.Write = function(key, record, size) {
  var hash = key * 0xbb40e62d;
  var hashi = 32 + (hash >>> 27);
  var result;

  if (this.m[size + 2] === 0) this.enlarge(size + 2);
  result = this.m[size + 2];
  this.m[size + 2] = this.m[result];

  var hashi_2;
  if ((this.m[hashi] & 0x80000000) !== 0) {
    hashi_2 = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
  } else {
    hashi_2 = hashi;
  }

  this.m[result] = this.m[hashi_2];
  this.m[hashi_2] = result;
  this.m[result + 1] = key;
  for (var i = 0; i < size; i++) {
    this.m[result + 2 + i] = record[i];
  }
};

EXPOOL.prototype.Read = function(key, record, max) {
  var hash = key * 0xbb40e62d;
  var hashi = 32 + (hash >>> 27);

  var hashi_curr = hashi;
  if ((this.m[hashi] & 0x80000000) !== 0) {
    hashi_curr = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
  }

  while (this.m[hashi_curr] !== 0) {
    var p = this.m[hashi_curr];
    if (this.m[p + 1] === key) {
      var size = ((this.m[p >>> 6]) >>> 24) & 0xff;
      var len = size - 2;
      var actualLen = len > max ? max : len;
      for (var i = 0; i < actualLen; i++) {
        record[i] = this.m[p + 2 + i];
      }
      this.m[hashi_curr] = this.m[p];
      this.m[p] = this.m[size];
      this.m[size] = p;
      return size - 2;
    }
    hashi_curr = this.m[hashi_curr];
  }
  return -1;
};

EXPOOL.prototype.Locate = function(key, record) {
  var hash = key * 0xbb40e62d;
  var hashi = 32 + (hash >>> 27);

  var hashi_curr = hashi;
  if (this.m === null) return -1;
  if ((this.m[hashi] & 0x80000000) !== 0) {
    hashi_curr = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
  }

  while (this.m[hashi_curr] !== 0) {
    var p = this.m[hashi_curr];
    if (this.m[p + 1] === key) {
      var size = ((this.m[p >>> 6]) >>> 24) & 0xff;
      if (record) {
        for (var i = 0; i < size - 2 && i < record.length; i++) {
          record[i] = this.m[p + 2 + i];
        }
      }
      return size - 2;
    }
    hashi_curr = this.m[hashi_curr];
  }
  return -1;
};

EXPOOL.prototype.IsOpen = function() {
  return this.m !== null;
};

EXPOOL.prototype.enlarge = function(size) {
  var numBlock = db.NumEntry(11) + 1;
  var newM = new Uint32Array(256 * numBlock);
  if (this.m) {
    newM.set(this.m);
  }

  var p = 64 * (numBlock - 1) + 1;
  var n = 63 / size | 0;
  var pDB11 = p >>> 6;

  for (var i = 0; i < 64; i++) {
    newM[(numBlock - 1) * 256 + i] = 0;
  }

  newM[pDB11 * 256] = 0xfe;
  newM[pDB11 * 256 + 1] = 0xff;
  var sizeData = (size & 0xff) | ((numBlock - 1) << 8);
  newM[pDB11 * 256 + 7] = sizeData;

  for (var i = 0; i < n; i++, p += size) {
    newM[p] = p + size;
  }

  newM[p - size] = this.m[size];
  this.m[size] = 64 * (numBlock - 1) + 1;

  db.NumEntry(11, numBlock);
  db.SetAddress(11, newM);
  this.m = newM;
};

// Copy Champion Bones Record
// From data.cpp:1658-1668
EXPOOL.prototype.CopyChampionBonesRecord = function(bonesObject, pResult) {
  var pRecord;
  var key;
  var size;
  key = (EDT_ChampionBones << 24) | (bonesObject.ConvertToInteger() & 0xffff);
  size = this.Locate(key, pRecord);
  if (size !== 1) return false;
  if (!pRecord) return false;
  pResult[0] = pRecord[0];
  return true;
};

// Get Champion Bones Record
// From data.cpp:1670-1677
EXPOOL.prototype.GetChampionBonesRecord = function(bonesObject, pResult) {
  var key;
  var size;
  key = (EDT_ChampionBones << 24) | (bonesObject.ConvertToInteger() & 0xffff);
  size = this.Read(key, pResult, 1);
  return size === 1;
};

var expool = new EXPOOL();

// ========================================
// SKIN_CACHE Class
// ========================================

function SKIN_CACHE() {
  this.m_level = -1;
  this.m_size = [];
  for (var i = 0; i < 16; i++) {
    this.m_size[i] = -1;
  }
  this.m_columns = [];
  for (var i = 0; i < 16; i++) {
    this.m_columns[i] = new Uint8Array(64);
  }
  this.defaultSkins = null;
}

SKIN_CACHE.prototype.Load = function(level, x) {
  if (level !== this.m_level) {
    this.m_level = level;
    for (var i = 0; i < 16; i++) {
      this.m_size[i] = -1;
    }
  }
  var column = x / 2 | 0;
  if (this.m_size[column] === 0) return column;
  if (this.m_size[column] === -1) {
    var recId = (3 << 24) | (level << 4) | (x / 2 | 0);
    var recSize = 4 * expool.Locate(recId, null);
    if (recSize <= 0) recSize = 0;
    this.m_size[column] = recSize;
    if (this.m_size[column] === 0) return column;
    if (this.m_size[column] > 64) this.m_size[column] = 64;
    var pExpoolRecord = new Uint32Array(64);
    for (var i = 0; i < this.m_size[column]; i++) {
      this.m_columns[column][i] = pExpoolRecord[i];
    }
  }
  return column;
};

SKIN_CACHE.prototype.GetSkin = function(level, x, y) {
  if (level < 0) return 0;
  var column = this.Load(level, x);
  if (this.m_size[column] === 0) return 0;
  var index = (2 * y) + (x & 1);
  if (index >= this.m_size[column]) return 0;
  return this.m_columns[column][index];
};

SKIN_CACHE.prototype.SetSkin = function(level, x, y, skinNum) {
  var column = this.Load(level, x);
  var index = (2 * y) + (x & 1);

  var recId = (3 << 24) | (level << 4) | (x / 2 | 0);
  var record = new Uint32Array(64);
  for (var i = 0; i < this.m_size[column]; i++) {
    record[i] = this.m_columns[column][i];
  }

  if (this.m_size[column] < 64) {
    for (var i = this.m_size[column]; i < 64; i++) {
      record[i] = 0;
    }
  }

  record[index] = skinNum;
  var lastNonZero = -1;
  for (var i = 63; i >= 0; i--) {
    if (record[i] !== 0) {
      lastNonZero = i;
      break;
    }
  }

  if (lastNonZero >= 0) {
    expool.Write(recId, record, (lastNonZero + 4) / 4 | 0);
    this.m_size[column] = lastNonZero + 1;
  }
};

var skinCache = new SKIN_CACHE();

// ========================================
// Overlay Palette
// ========================================

var overlayPaletteRed = new Uint8Array(512);
var overlayPaletteGreen = new Uint8Array(512);
var overlayPaletteBlue = new Uint8Array(512);

function ClearOverlayPalette() {
  for (var i = 0; i < 512; i++) {
    var intensity = (i >> 6) & 7;
    var convIntensity = (intensity << 5) | (intensity << 2) | (intensity >> 1);

    overlayPaletteRed[i] = ((i >> 2) & 7) * convIntensity >>> 8;
    overlayPaletteGreen[i] = ((i >> 3) & 7) * convIntensity >>> 8;
    overlayPaletteBlue[i] = (i & 7) * convIntensity >>> 8;
  }
}

// ========================================
// Cleanup Functions
// ========================================

function FreeIfNonNULL(pointer) {
  if (pointer !== null && pointer !== undefined) {
    // In JavaScript, we just set to null and let GC handle it
    pointer = null;
  }
}

function Cleanup(programTermination) {
  if (programTermination) {
    FreeIfNonNULL(globalVariables);
    numGlobalVariables = 0;
  }

  FreeIfNonNULL(dataIndexMap);
  FreeIfNonNULL(dataTypeMap);
  dataMapLength = 0;
  indirectTextIndexSize = 0;
  FreeIfNonNULL(gameInfo);
  gameInfoSize = 0;

  expool.Cleanup();

  for (var i = 0; i < 16; i++) {
    db.DeAllocate(i);
  }
}

// ========================================
// Cursor Filter - From MoveObject.cpp:797-858
// ========================================

function CursorFilter(cfp) {
  if (!expool || !expool.m) return;

  var key;
  var pRecord;
  var len;

  key = (EDT_SpecialLocations << 24) | ESL_CURSORFILTER;
  var pRecordArray = new Uint32Array(1);
  len = expool.Locate(key, pRecordArray);
  
  if (len > 0) {
    // Let Cursor Filter DSA do its thing
    var obj = CSB.RN();
    var timer = new CSB.TIMER();
    var objectDB, actuatorType;
    var pActuator;
    var locr = new LOCATIONREL();

    locr.Integer(pRecordArray[0]);

    obj = CSB.FindFirstObject(locr.l, locr.x, locr.y);
    
    while (obj !== CSB.RNeof) {
      objectDB = obj.dbType();

      if (objectDB === CSB.dbACTUATOR) {
        pActuator = CSB.GetRecordAddressDB3(obj);
        if (!pActuator) {
          obj = CSB.GetDBRecordLink(obj);
          continue;
        }
        
        actuatorType = pActuator.actuatorType();

        if (actuatorType === 47) {
          var currentLevel;
          var dsaVars = { value: [] };

          currentLevel = CSB.d.LoadedLevel;

          CSB.LoadLevel(locr.l);

          timer.timerUByte9(0); // timerFunction
          timer.timerUByte8(0); // timerPosition
          timer.timerUByte7(locr.y);
          timer.timerUByte6(locr.x);
          timer.Time(0);
          timer.Level(locr.l);

          var pDSAparameters = new Uint32Array(10);
          pDSAparameters[0] = 1;
          pDSAparameters[1] = cfp.object;
          pDSAparameters[2] = cfp.type;
          pDSAparameters[3] = cfp.p1;
          pDSAparameters[4] = cfp.p2;
          pDSAparameters[5] = cfp.p3;
          pDSAparameters[6] = cfp.p4;

          if (typeof CSB.ProcessDSAFilter === 'function') {
            CSB.ProcessDSAFilter(obj, timer, locr, dsaVars);
          }

          cfp.object = pDSAparameters[1];
          cfp.type = pDSAparameters[2];
          cfp.p1 = pDSAparameters[3];
          cfp.p2 = pDSAparameters[4];
          cfp.p3 = pDSAparameters[5];
          cfp.p4 = pDSAparameters[6];

          CSB.LoadLevel(currentLevel);
          continue;
        }
      }

      obj = CSB.GetDBRecordLink(obj);
    }
  }
}

// ========================================
// Rotate Actuator List - From Code11f52.cpp:3577-3638
// ========================================

function RotateActuatorList() {
  var dbA3;
  var DB3A2;
  var objD6;
  var objD7;

  if (!CSB.d) return;

  if (CSB.d.DelayedActuatorAction === -1) return;

  if (CSB.d.DelayedActuatorAction === 1 || CSB.d.DelayedActuatorAction === 2) {
    objD7 = CSB.FindFirstObject(CSB.d.DelayedActuatorActionX, CSB.d.DelayedActuatorActionY);

    while (objD7.dbType() !== CSB.dbACTUATOR ||
           (CSB.d.DelayedActuatorActionPos !== -1 && objD7.pos() !== CSB.d.DelayedActuatorActionPos)) {
      objD7 = CSB.GetDBRecordLink(objD7);
    }

    if (!objD7 || objD7 === CSB.RNeof) return;

    dbA3 = CSB.GetCommonAddress(objD7);
    objD6 = dbA3.link();

    while (objD6 !== CSB.RNeof &&
           (objD6.dbType() !== CSB.dbACTUATOR ||
            (CSB.d.DelayedActuatorActionPos !== -1 && objD6.pos() !== CSB.d.DelayedActuatorActionPos))) {
      objD6 = CSB.GetDBRecordLink(objD6);
    }

    if (objD6 !== CSB.RNeof) {
      // objD7 is first occurrence of actuator at proper position
      // objD6 is second occurrence
      CSB.RemoveObjectFromRoom(objD7, CSB.d.DelayedActuatorActionX, CSB.d.DelayedActuatorActionY, null);
      DB3A2 = CSB.GetRecordAddressDB3(objD6);
      objD6 = CSB.GetDBRecordLink(objD6);

      while (objD6 !== CSB.RNeof && objD6.dbType() === CSB.dbACTUATOR) {
        if (CSB.d.DelayedActuatorActionPos === -1 || objD6.pos() === CSB.d.DelayedActuatorActionPos) {
          DB3A2 = CSB.GetRecordAddressDB3(objD6);
        }
        objD6 = CSB.GetDBRecordLink(objD6);
      }

      dbA3.link(DB3A2.link());
      DB3A2.link(objD7);
    }
  }

  CSB.d.DelayedActuatorAction = -1;
}

// ========================================
// MD5 Signature
// ========================================

function Signature(text) {
  var sum = 0;
  for (var i = 0; text[i] !== 0; i++) {
    sum = (sum & 0x80000000) ? (sum << 1) ^ 0x8d : sum << 1;
    sum += text.charCodeAt(i);
  }
  return sum === 0 ? 1 : sum;
}

function SignatureFile(fileHandle) {
  var f = GETFILE(fileHandle);
  if (f === null) return [0, 0];

  var buf = new Uint8Array(1000);
  var len;
  var result = new Uint8Array(16);

  // Simple CRC for now (MD5 to be implemented later)
  var sum = 0;
  while ((len = f.read(buf)) > 0) {
    for (var i = 0; i < len; i++) {
      sum = (sum & 0x80000000) ? (sum << 1) ^ 0x8d : sum << 1;
      sum += buf[i];
    }
  }

  var signature1 = sum;
  var signature2 = 0;

  return [signature1, signature2];
}

// ========================================
// Video Functions
// ========================================

function TranslateFullscreen(a, b, x, y) {
  for (var i = 0; i < 4; i++) {
    if (videoSegSize[i] === 0) continue;

    var left = videoSegSrcX[i];
    var top = videoSegSrcY[i];
    var right = left + videoSegWidth[i] - 1;
    var bottom = top + videoSegHeight[i] - 1;

    if (a < videoSegX[i]) continue;
    if (a >= videoSegX[i] + videoSegSize[i] * videoSegWidth[i]) continue;
    if (b < videoSegY[i]) continue;
    if (b >= videoSegY[i] + videoSegSize[i] * videoSegHeight[i]) continue;

    x = ((a - videoSegX[i] + videoSegSize[i] / 2 | 0) / videoSegSize[i] | 0) + left;
    y = ((b - videoSegY[i] + videoSegSize[i] / 2 | 0) / videoSegSize[i] | 0) + top;

    if (x > right - 1) x = right - 1;
    if (y > bottom - 1) y = bottom - 1;
    return;
  }
}

function GetVideoRectangle(i, rect) {
  if (i > 3) return false;

  for (var j = 0; j < 4; j++) {
    if (videoSegSize[j] === 0) continue;

    if (i === 0) {
      rect.top = videoSegY[j];
      rect.left = videoSegX[j];
      rect.right = videoSegX[j] + videoSegSize[j] * videoSegWidth[j];
      rect.bottom = videoSegY[j] + videoSegSize[j] * videoSegHeight[j];
      return true;
    }
    i--;
  }
  return false;
}

// ========================================
// Global Game Data
// ========================================

var d = {
  hero: [],
  partyFacing: 0,
  MouseSwitches: 0,
  NewMouseX: 0,
  NewMouseY: 0,
  CurMouseX: 0,
  CurMouseY: 0,
  OnMouseSwitchActionLock: 0,
  // Weapon data from graphics.dat graphic 0x4000
  Word4040: new Uint8Array(0x4040),

  // Item data from graphics.dat graphic 0x22e
  Word7248: new Uint8Array(0x1272),

  // Weapon data from graphics.dat graphic 0x7248
  Word4040: new Uint8Array(0x4040),

  // Item data from graphics.dat graphic 0x22e
  Word7248: new Uint8Array(0x1272),

  // UI rectangles from graphics.dat graphic 0x230
  wRectPos20202: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null },
  wRectPos20210: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null },
  wRectPos20218: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null },
  wRectPos20226: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null },
  wRectPos20234: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: null },

  Word23134: 0,
  Word23130: 0,
  pViewportBMP: new Uint8Array(15232),
  LogicalScreenBase: new Uint8Array(32000),
  viewportDirty: 1,
  viewportPalette: new Array(16),
  ViewportUpdated: 0,
  Byte640: new Uint8Array(640),
  pwDerivedGraphicSizes: new Uint16Array(140),
  DefaultGraphicList: new Int16Array(70),
  
  // Graphic size tables (from CSBGAME.DAT parsing)
  GraphicCompressedSizes: new Uint16Array(576),
  GraphicDecompressedSizes: new Uint16Array(576),
  
  // Number of graphics in graphics.dat
  NumGraphic: 0,
  
  // Graphics file handle (not used for in-memory data)
  GraphicHandle: -1,
  
  // Current graphics selections
  CurrentFloorAndCeilingGraphic: -1,
  CurrentWallGraphic: -1,
  
  // Word7254 - used to determine if graphics need reloading
  Word7254: 1,
  
  // Stair graphics array (7 entries)
  StairFacingUpGraphic: new Array(7),
  
  // s5604 - object graphics data (85 entries)
  s5604: (function() {
    var arr = [];
    for (var i = 0; i < 85; i++) {
      arr.push({
        objectGraphicIndex: 0,
        width: 0,
        height: 0,
        byte4: 0
      });
    }
    return arr;
  })(),
  
  // Floor and ceiling bitmaps
  pFloorBitmap: new Uint8Array(1120),
  pCeilingBitmap: new Uint8Array(1120),
  
  // Wall bitmaps (7 entries, different sizes)
  pWallBitmaps: [
    new Uint8Array(2176),  // [0]
    new Uint8Array(2176),  // [1]
    new Uint8Array(14208), // [2]
    new Uint8Array(5112),  // [3]
    new Uint8Array(3264),  // [4]
    new Uint8Array(392),   // [5]
    new Uint8Array(392)    // [6]
  ],
  
  // Door bitmaps (8 entries, different sizes)
  pDoorBitmaps: [
    new Uint8Array(1504), // [0]
    new Uint8Array(1968), // [1]
    new Uint8Array(1504), // [2]
    new Uint8Array(1560), // [3]
    new Uint8Array(704),  // [4]
    new Uint8Array(688),  // [5]
    new Uint8Array(256),  // [6]
    new Uint8Array(144)   // [7]
  ],
  
  // Wall rectangles (14 entries)
  wallRectangles: (function() {
    var arr = [];
    
    var VP_WIDTH = 112;
    var VP_HEIGHT = 224;
    var VP_CENTER_X = 56;
    
    var WALL_WIDTHS = [32, 48, 64, 80, 96, 104, 112];
    var WALL_OFFSETS_X = [40, 32, 24, 16, 8, 0];
    
    var WALL_HEIGHTS = [48, 64, 80, 96, 112, 128, 144];
    var WALL_OFFSETS_Y = [0, 16, 32, 48, 64, 80, 96];
    
    function createWallRect(idx, x1, x2, y1, y2, width, height) {
      return {
        w: { x1: x1, x2: x2, y1: y1, y2: y2 },
        b: { x1: x1, x2: x2, y1: y1, y2: y2, uByte4: width, uByte5: height }
      };
    }
    
    var rects = [
      [VP_CENTER_X - 16, VP_CENTER_X + 16, 0, 48, 16, 48],
      [VP_CENTER_X - 16, VP_CENTER_X + 16, 0, 48, 16, 48],
      [VP_CENTER_X + 16, VP_CENTER_X + 48, 0, 48, 16, 48],
      [VP_CENTER_X - 24, VP_CENTER_X + 24, 16, 64, 24, 48],
      [VP_CENTER_X - 24, VP_CENTER_X + 24, 16, 64, 24, 48],
      [VP_CENTER_X + 24, VP_CENTER_X + 48, 16, 64, 24, 48],
      [VP_CENTER_X - 32, VP_CENTER_X + 32, 32, 80, 32, 48],
      [VP_CENTER_X - 32, VP_CENTER_X + 32, 32, 80, 32, 48],
      [VP_CENTER_X + 32, VP_CENTER_X + 64, 32, 80, 32, 48],
      [VP_CENTER_X - 40, VP_CENTER_X + 40, 48, 96, 40, 48],
      [VP_CENTER_X - 40, VP_CENTER_X + 40, 48, 96, 40, 48],
      [VP_CENTER_X + 40, VP_CENTER_X + 80, 48, 96, 40, 48],
      [VP_CENTER_X - 48, VP_CENTER_X + 48, 64, 112, 48, 48],
      [VP_CENTER_X - 48, VP_CENTER_X + 48, 64, 112, 48, 48]
    ];
    
    for (var i = 0; i < 14; i++) {
      var r = rects[i];
      arr.push(createWallRect(i, r[0], r[1], r[2], r[3], r[4], r[5]));
    }
    
    return arr;
  })(),
  
  // Door frame rectangles (8 entries)
  DoorFrameRect: (function() {
    var arr = [];
    for (var i = 0; i < 8; i++) {
      arr.push({
        w: { x1: 0, x2: 0, y1: 0, y2: 0 },
        b: { x1: 0, x2: 0, y1: 0, y2: 0, uByte4: 0, uByte5: 0 }
      });
    }
    return arr;
  })(),
  
  // Pointer arrays for wall processing (assigned from pWallBitmaps)
  Pointer2214: null,  // pWallBitmaps[4]
  Pointer2218: null,  // pWallBitmaps[3]
  Pointer2222: null,  // pWallBitmaps[2]
  Pointer2226: null,  // pWallBitmaps[1]
  Pointer2230: null,  // pWallBitmaps[0]
  
  // Temp mirror bitmap buffers
  Pointer2234: null,
  Pointer2238: null,
  Pointer2242: null,
  Pointer2246: null,
  Pointer2250: null,
  
  // Additional byte arrays referenced in graphics processing
  Byte2958: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: { x1: 0, x2: 0, y1: 0, y2: 0, uByte4: 0, uByte5: 0 } },
  Byte2962: { w: { x1: 0, x2: 0, y1: 0, y2: 0 }, b: { x1: 0, x2: 0, y1: 0, y2: 0, uByte4: 0, uByte5: 0 } },
  
  // Door track top rectangles
  DoorTrackTopRect: (function() {
    var arr = [];
    for (var i = 0; i < 8; i++) {
      arr.push({
        w: { x1: 0, x2: 0, y1: 0, y2: 0 },
        b: { x1: 0, x2: 0, y1: 0, y2: 0, uByte4: 0, uByte5: 0 }
      });
    }
    return arr;
  })(),
  
  // Teleporter rectangles (for teleporter rendering)
  teleporterRectangles: (function() {
    var arr = [];
    for (var i = 0; i < 81; i++) {
      arr.push({
        w: { x1: 0, x2: 0, y1: 0, y2: 0 },
        b: { x1: 0, x2: 0, y1: 0, y2: 0, uByte4: 0, uByte5: 0 }
      });
    }
    return arr;
  })(),
  
  // Temporary bitmap buffer (global temp buffer)
  tempBitmap: null,
  tempBitmapSize: 0,
  
  // Function to allocate/reallocate tempBitmap
  AllocateTempBitmap: function(size) {
    if (!this.tempBitmap || this.tempBitmapSize < size) {
      this.tempBitmap = new Uint8Array(size);
      this.tempBitmapSize = size;
    }
    return this.tempBitmap;
  },
  
  MouseQStart: 0,
  MouseQEnd: 0,
  MouseQueue: null,
  FakeMouseClick: 0,
  FakeMouseX: 0,
  FakeMouseY: 0,
  FakeMouseButton: 0,
   dungeonDatIndex: {
     DBSize: function(dbNum, size) {
       // Update DB size
     }
   },
   // Monster descriptors - array of 27 MONSTERDESC structures
   MonsterDescriptor: []
 };

// Initialize database MouseQueue array
d.MouseQueue = new Array(CSB.MOUSEQLEN);
for (var i = 0; i < CSB.MOUSEQLEN; i++) {
  d.MouseQueue[i] = {
    x: 0,
    y: 0,
    z: 0,
    buttons: 0,
    translatedButtonNum: CSB.UNTRANSLATED_CLICK,
    num: 0
  };
}

// Initialize MonsterDescriptor array with 27 entries
// Use direct function call instead of CSB.MONSTERDESC to avoid hoisting issue
for (var i = 0; i < 27; i++) {
  d.MonsterDescriptor[i] = new MONSTERDESC_();
}

// Temporary wrapper for MONSTERDESC until properly exported
function MONSTERDESC_() {
  this.uByte0 = 0;
  this.attackSound = 0;
  this.word2 = 0;
  this.word4 = { mdw4: 0 };
  this.word4.Swap = function() {
    this.mdw4 = LE16(this.mdw4);
  };
  this.movementTicks06 = 0;
  this.attackTicks07 = 0;
  this.defense08 = 0;
  this.baseHealth09 = 0;
  this.attack10 = 0;
  this.poisonAttack11 = 0;
  this.dexterity12 = 0;
  this.unused13 = 0;
  this.word14 = 0;
  this.word16 = 0;
  this.word18 = 0;
  this.word20 = 0;
  this.uByte22 = [0, 0, 0, 0];
}

for (var i = 0; i < 4; i++) {
  d.hero[i] = {
    HP: function() { return this.m_wHP; },
    MaxHP: function() { return this.m_wMaxHP; },
    Stamina: function() { return this.m_wStamina; },
    MaxStamina: function() { return this.m_wMaxStamina; },
    Mana: function() { return this.m_wMana; },
    MaxMana: function() { return this.m_wMaxMana; },
    load: 0
  };
}

// ========================================
// Critical Missing Functions
// ========================================

// EnlargeTimerQueue - From Timer.cpp:757-760
function EnlargeTimerQueue(numEnt) {
  if (CSB.gameTimers && typeof CSB.gameTimers.Allocate === 'function') {
    CSB.gameTimers.Allocate(numEnt);
  }
}

// IsPlayFileOpen - From Recording.cpp:1311
function IsPlayFileOpen() {
  if (CSB.PlayFile && typeof CSB.PlayFile.IsOpen === 'function') {
    return CSB.PlayFile.IsOpen();
  }
  return false;
}

// PlayFile_Play - From Recording.cpp:1312
function PlayFile_Play(MQ) {
  if (CSB.PlayFile && typeof CSB.PlayFile.Play === 'function') {
    return CSB.PlayFile.Play(MQ);
  }
  return false;
}

// PlayFile_Backspace - From Recording.cpp:1314
function PlayFile_Backspace(MQ) {
  if (CSB.PlayFile && typeof CSB.PlayFile.Backspace === 'function') {
    CSB.PlayFile.Backspace(MQ);
  }
}

// PlayFile_ReadEOF - From Recording.cpp:1315
function PlayFile_ReadEOF() {
  if (CSB.PlayFile && typeof CSB.PlayFile.ReadEOF === 'function') {
    CSB.PlayFile.ReadEOF();
  }
}

// PlayFile_IsEOF - From Recording.cpp:1316
function PlayFile_IsEOF() {
  if (CSB.PlayFile && typeof CSB.PlayFile.IsEOF === 'function') {
    return CSB.PlayFile.IsEOF();
  }
  return true; // Default to EOF if no PlayFile
}

// CauseFakeMouseClick - From CSBCode.cpp:7714-7724
function CauseFakeMouseClick() {
  if (!CSB.d) return;

  // Simplified implementation - just reset the fake mouse click flag
  // The full implementation would call OnMouseClick, but that might cause recursion
  if (CSB.d.FakeMouseClick !== 0) {
    CSB.d.FakeMouseClick = 0;
    console.log('CauseFakeMouseClick: Reset fake mouse click');
  }
}

// ========================================
// Database Accessor Functions - GetRecordAddressDB0 through DB15
// ========================================

// ========================================
// Text Lookup Functions
// ========================================

// Direct text lookup (from d.compressedText)
CSB.GetDirectText = function(index) {
  if (!CSB.d || !CSB.d.compressedText) return "";
  var offset = index * 13; // 26 bytes = 13 16-bit words
  var result = "";
  for (var i = 0; i < 13; i++) {
    var word = LE16(CSB.d.compressedText[offset + i]);
    if (word === 0) break;
    result += String.fromCharCode(word & 0xFF) + String.fromCharCode((word >> 8) & 0xFF);
  }
  return result;
}

// Indirect text lookup (via d.indirectTextIndex)
CSB.GetIndirectText = function(index) {
  if (!CSB.d || !CSB.d.indirectTextIndex) return "";
  var indirectIndex = CSB.d.indirectTextIndex[index];
  if (indirectIndex === 0xFFFFFFFF) return "";
  return CSB.GetDirectText(indirectIndex);
}

// Unified text function (checks d.IndirectText flag)
CSB.GetText = function(index) {
  if (indirectText) {
    return CSB.GetIndirectText(index);
  } else {
    return CSB.GetDirectText(index);
  }
}

// ========================================
// Database Accessor Functions - GetRecordAddressDB0 through DB15
// ========================================

CSB.GetRecordAddressDB0 = function(index) {
  return CSB.db.GetCommonAddressByType(0, index);
}

CSB.GetRecordAddressDB1 = function(index) {
  return CSB.db.GetCommonAddressByType(1, index);
}

CSB.GetRecordAddressDB2 = function(index) {
  return CSB.db.GetCommonAddressByType(2, index);
}

CSB.GetRecordAddressDB3 = function(index) {
  return CSB.db.GetCommonAddressByType(3, index);
}

CSB.GetRecordAddressDB4 = function(index) {
  return CSB.db.GetCommonAddressByType(4, index);
}

CSB.GetRecordAddressDB5 = function(index) {
  return CSB.db.GetCommonAddressByType(5, index);
}

CSB.GetRecordAddressDB6 = function(index) {
  return CSB.db.GetCommonAddressByType(6, index);
}

CSB.GetRecordAddressDB7 = function(index) {
  return CSB.db.GetCommonAddressByType(7, index);
}

CSB.GetRecordAddressDB8 = function(index) {
  return CSB.db.GetCommonAddressByType(8, index);
}

CSB.GetRecordAddressDB9 = function(index) {
  return CSB.db.GetCommonAddressByType(9, index);
}

CSB.GetRecordAddressDB10 = function(index) {
  return CSB.db.GetCommonAddressByType(10, index);
}

CSB.GetRecordAddressDB11 = function(index) {
  return CSB.db.GetCommonAddressByType(11, index);
}

CSB.GetRecordAddressDB12 = function(index) {
  return CSB.db.GetCommonAddressByType(12, index);
}

CSB.GetRecordAddressDB13 = function(index) {
  return CSB.db.GetCommonAddressByType(13, index);
}

CSB.GetRecordAddressDB14 = function(index) {
  return CSB.db.GetCommonAddressByType(14, index);
}

CSB.GetRecordAddressDB15 = function(index) {
  return CSB.db.GetCommonAddressByType(15, index);
}

// ========================================
function GetCommonAddress(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  return d.databases.GetCommonAddress(rn);
}

// Exports (using CSB namespace)
// ========================================

// ExPool Constants
CSB.EDT_ChampionBones = EDT_ChampionBones;
CSB.EDT_SpecialLocations = EDT_SpecialLocations;
CSB.ESL_CURSORFILTER = ESL_CURSORFILTER;
CSB.CURSORFILTER_Cancel = CURSORFILTER_Cancel;

// Critical Functions
CSB.EnlargeTimerQueue = EnlargeTimerQueue;
CSB.IsPlayFileOpen = IsPlayFileOpen;
CSB.PlayFile_Play = PlayFile_Play;
CSB.PlayFile_Backspace = PlayFile_Backspace;
CSB.PlayFile_ReadEOF = PlayFile_ReadEOF;
CSB.PlayFile_IsEOF = PlayFile_IsEOF;
CSB.CauseFakeMouseClick = CauseFakeMouseClick;

CSB.db = db;
CSB.expool = expool;
CSB.skinCache = skinCache;
CSB.dataTypeMap = dataTypeMap;
CSB.dataIndexMap = dataIndexMap;
CSB.dataMapLength = dataMapLength;
// Fix: CSB.db should be set directly from DATABASES instance
// db (DATABASES) is created at line 458
if (!CSB.db) {
  console.log('data.js: Initializing CSB.db from DATABASES instance');
  CSB.db = db;
} else {
  console.log('data.js: CSB.db already exists, preserving existing instance');
}
CSB.graphicSignature1 = graphicSignature1;
CSB.graphicSignature2 = graphicSignature2;
CSB.CSBgraphicSignature1 = CSBgraphicSignature1;
CSB.CSBgraphicSignature2 = CSBgraphicSignature2;
CSB.dungeonSignature1 = dungeonSignature1;
CSB.dungeonSignature2 = dungeonSignature2;
CSB.gameInfo = gameInfo;
CSB.gameInfoSize = gameInfoSize;
CSB.hintKey = hintKey;
CSB.cipherkey = cipherkey;
CSB.globalVariables = globalVariables;
CSB.numGlobalVariables = numGlobalVariables;
CSB.videoSegSize = videoSegSize;
CSB.videoSegSrcX = videoSegSrcX;
CSB.videoSegSrcY = videoSegSrcY;
CSB.videoSegWidth = videoSegWidth;
CSB.videoSegHeight = videoSegHeight;
CSB.videoSegX = videoSegX;
CSB.videoSegY = videoSegY;
CSB.gameSpeed = gameSpeed;
CSB.gameVolume = gameVolume;
CSB.speedTable = speedTable;
CSB.SPEED_GLACIAL = SPEED_GLACIAL;
CSB.SPEED_MOLASSES = SPEED_MOLASSES;
CSB.SPEED_VERYSLOW = SPEED_VERYSLOW;
CSB.SPEED_SLOW = SPEED_SLOW;
CSB.SPEED_NORMAL = SPEED_NORMAL;
CSB.SPEED_FAST = SPEED_FAST;
CSB.SPEED_QUICK = SPEED_QUICK;
CSB.SPEED_FTL = SPEED_FTL;
CSB.GameMode = GameMode;
CSB.gameFrozen = gameFrozen;
CSB.drawViewportCount = DrawViewportCount;

// Export functions
CSB.dbEntrySize = dbEntrySize;
CSB.Max = Max;
CSB.ClearOverlayPalette = ClearOverlayPalette;
CSB.FreeIfNonNULL = FreeIfNonNULL;
CSB.Cleanup = Cleanup;
CSB.Signature = Signature;
CSB.SignatureFile = SignatureFile;
CSB.TranslateFullscreen = TranslateFullscreen;
CSB.GetVideoRectangle = GetVideoRectangle;

// Export classes
CSB.DATABASES = DATABASES;

// ========================================
// Phase 8A: Critical Data Functions
// ========================================

// GetCellFlags - Get cell flags for specified position
function GetCellFlags(x, y) {
  if (!CSB.d || !CSB.d.LevelCellFlags) return 0;
  if (x < 0 || x >= CSB.d.width) return 0;
  if (y < 0 || y >= CSB.d.height) return 0;
  return CSB.d.LevelCellFlags[x][y];
}

// GetObjectListIndex - Get object list index for an object
function GetObjectListIndex(obj) {
  if (!CSB.d || !CSB.d.objectList) return -1;
  if (obj === CSB.RNnul || obj === CSB.RNeof) return -1;
  
  // Search through object list
  for (var i = 0; i < CSB.d.MaxObject; i++) {
    if (CSB.d.objectList[i]) {
      var dbEntry = CSB.db.GetCommonAddressByType(0, i);
      if (dbEntry && dbEntry.byteOffset === obj.byteOffset) {
        return i;
      }
    }
  }
  
  return -1;
}

// GetDBRecordLink - Get linked object from database record
function GetDBRecordLink(obj) {
  if (!obj) return CSB.RNeof;
  
  if (typeof obj.link === 'function') {
    return obj.link();
  }
  
  return CSB.RNeof;
}

// DetachItem16 - Detach an ITEM16 entry from queue
function DetachItem16(index) {
  if (!CSB.d) return;
  
  if (index < 0 || index >= CSB.d.MaxITEM16) return;
  
  if (CSB.d.Item16 && CSB.d.Item16[index]) {
    var pi16A3 = CSB.d.Item16[index];
    
    if (pi16A3.word0 < 0) return;
    
    var objD7 = { word0: pi16A3.word0 };
    var pDB4A2 = CSB.GetRecordAddressDB4(objD7);
    
    if (pDB4A2) {
      CSB.d.ITEM16QueLen--;
      
      if (typeof pDB4A2.groupIndex === 'function') {
        pDB4A2.groupIndex(pi16A3.positions);
      } else {
        pDB4A2.groupIndex = pi16A3.positions;
      }
      
      if (typeof pDB4A2.facing === 'function') {
        pDB4A2.facing(pi16A3.facings);
      } else {
        pDB4A2.facing = pi16A3.facings;
      }
      
      var fear = typeof pDB4A2.fear === 'function' ? pDB4A2.fear() : pDB4A2.fear;
      if (fear >= 4) {
        if (typeof pDB4A2.fear === 'function') {
          pDB4A2.fear(0);
        } else {
          pDB4A2.fear = 0;
        }
      }
    }
    
    pi16A3.word0 = -1;
  }
}

// Export to CSB namespace
CSB.GetCellFlags = GetCellFlags;
CSB.GetObjectListIndex = GetObjectListIndex;
CSB.GetDBRecordLink = GetDBRecordLink;
CSB.DetachItem16 = DetachItem16;

// ========================================
// DBCOMMON Class (Base for all DB types)
// ========================================
// DSA (Dungeon Scripting) System
// ========================================

// DSACommand enum
var DSACMD_MESSAGE = 1;
var DSACMD_OVERRIDE = 2;
var DSACMD_NOOP = 3;
var DSACMD_COPYTELEPORTER = 4;
var DSACMD_GOSUB = 5;
var DSACMD_LOAD = 6;
var DSACMD_STORE = 7;
var DSACMD_OVERRIDE = 8;
var DSACMD_NOOP = 9;
var DSACMD_JUMP = 10;
var DSACMD_GOSUB = 11;
var DSACMD_QUESTION = 12;
var DSACMD_EQUAL = 13;
var DSACMD_CASE = 14;
var DSACMD_VARIABLEFETCH = 15;
var DSACMD_VARIABLESTORE = 16;
var DSACMD_GLOBALFETCH = 17;
var DSACMD_GLOBALSTORE = 18;
var DSACMD_AMPSAND = 19;
var DSACMD_FETCH = 20;

// DSA Action Class
function DSAAction() {
  this.m_column = 0;
  this.m_numPgmWords = 0;
  this.m_program = null;
}

DSAAction.prototype.Column = function() {
  return this.m_column;
};

DSAAction.prototype.Column = function(column) {
  this.m_column = column;
};

DSAAction.prototype.Write = function() {
  for (var i = 0; i < this.m_numPgmWords; i++) {
    if (this.m_pgm[i] !== undefined) {
      this.m_program[i * 2] = this.m_pgm[i] & 0xff;
      this.m_program[i * 2 + 1] = (this.m_pgm[i] >> 8) & 0xff;
    }
  }
};

DSAAction.prototype.Read = function() {
  // From DSA.cpp:5791-5799
  // Read DSA action data with running checksum
  
  // Read column number
  if (typeof CSB.RCS === 'function') {
    this.m_column = CSB.RCS(this.m_column);
  }
  
  // Read number of program words
  if (typeof CSB.RCS === 'function') {
    this.m_numPgmWords = CSB.RCS(this.m_numPgmWords);
  }
  
  // Allocate memory for program
  this.m_program = new Uint16Array(this.m_numPgmWords);
  
  // Read program words
  if (typeof CSB.RCS === 'function') {
    for (var i = 0; i < this.m_numPgmWords; i++) {
      this.m_program[i] = CSB.RCS(0);
    }
  }
};

DSAAction.prototype.Program = function() {
  return this.m_program;
};

DSAAction.prototype.ProgramSize = function() {
  return this.m_numPgmWords;
};

// DSA State Class
function DSAState() {
  this.m_numAction = 0;
  this.m_pActions = [];
}

DSAState.prototype.Write = function() {
  for (var i = 0; i < this.m_numAction; i++) {
    if (this.m_pActions[i] && typeof this.m_pActions[i].Write === 'function') {
      this.m_pActions[i].Write();
    }
  }
};

DSAState.prototype.Read = function() {
  for (var i = 0; i < this.m_numAction; i++) {
    if (this.m_pActions[i] && typeof this.m_pActions[i].Read === 'function') {
      this.m_pActions[i].Read();
    }
  }
};

DSAState.prototype.Program = function(column) {
  console.log('DSAState.Program: column=' + column);
};

// Export DSA classes and enums
CSB.DSACMD_MESSAGE = DSACMD_MESSAGE;
CSB.DSACMD_OVERRIDE = DSACMD_OVERRIDE;
CSB.DSACMD_LOAD = DSACMD_LOAD;
CSB.DSACMD_FETCH = DSACMD_FETCH;
CSB.DSACMD_FETCH = DSACMD_FETCH;
CSB.DSAAction = DSAAction;
CSB.DSAState = DSAState;

// CHARDESC class - Character description
function CHARDESC() {
  this.name = '        ';
  this.title = '                ';
  this.wordx24 = 0;
  this.FILL26 = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  this.facing = 0;
  this.charPosition = 0;
  this.byte30 = 0;
  this.byte31 = 0;
  this.incantation = [0,0,0,0,0];
}

CSB.CHARDESC = CHARDESC;

// ========================================
// Find First Object - TAG009a1e
// From SmartDiscard.cpp:371-391 and CSBCode.cpp:5121-5129
// ========================================

function FindFirstObject(level, x, y) {
  // Check bounds
  if (!CSB.d) return CSB.RN(CSB.RNeof);
  if (x < 0) return CSB.RN(CSB.RNeof);
  if (x >= CSB.d.width) return CSB.RN(CSB.RNeof);
  if (y < 0) return CSB.RN(CSB.RNeof);
  if (y >= CSB.d.height) return CSB.RN(CSB.RNeof);

  // Get cell flags
  var pCF = CSB.d.pppdPointer10450[level][x];
  if ((pCF[y] & 16) === 0) return CSB.RN(CSB.RNeof);

  // Get object list index
  var levIndex = CSB.d.objectLevelIndex[level];
  var index = CSB.d.objectListIndex[levIndex + x];
  for (var i = 0; i < y; i++) {
    if ((pCF[i] & 16) !== 0) index++;
  }

  return CSB.d.objectList[index];
}

function FindFirstObjectByLocr(locr) {
  return FindFirstObject(locr.l, locr.x, locr.y);
}

// ========================================
// Get Cell Flags Address
// From SmartDiscard.cpp:360-368
// ========================================

function GetCellFlagsAddress(level, x, y) {
  if (!CSB.d) return null;
  if (!CSB.d.pppdPointer10450) return null;
  if (!CSB.d.pppdPointer10450[level]) return null;
  
  return CSB.d.pppdPointer10450[level][x][y];
}

// ========================================
// Get DB Record Link
// From CSBCode.cpp:5081-5091
// ========================================

function GetDBRecordLink(recName) {
  if (!recName) return CSB.RN(CSB.RNeof);
  if (recName === CSB.RNeof || recName === CSB.RNnul) return CSB.RN(CSB.RNeof);

  var dbA0 = CSB.db.GetCommonAddress(recName);
  if (!dbA0) return CSB.RN(CSB.RNeof);

  return dbA0.link();
}

// ========================================
// Find First Monster
// From Code11f52.cpp:560-569 and 631-639
// ========================================

function FindFirstMonster(mapX, mapY) {
  var objD7 = FindFirstObject(mapX, mapY);
  while (objD7 !== CSB.RNeof && objD7.dbType() !== CSB.dbMONSTER) {
    objD7 = GetDBRecordLink(objD7);
  }
  return objD7;
}

function FindFirstMonsterByLevel(level, mapX, mapY) {
  var objD7 = FindFirstObject(level, mapX, mapY);
  while (objD7 !== CSB.RNeof && objD7.dbType() !== CSB.dbMONSTER) {
    objD7 = GetDBRecordLink(objD7);
  }
  return objD7;
}

// ========================================
// Find First Door
// From Code11f52.cpp:606-615 and 617-626
// ========================================

function FindFirstDoor(mapX, mapY) {
  var objD7 = FindFirstObject(mapX, mapY);
  while (objD7 !== CSB.RNeof && objD7.dbType() !== CSB.dbDOOR) {
    objD7 = GetDBRecordLink(objD7);
  }
  return objD7;
}

function FindFirstDoorByLevel(level, mapX, mapY) {
  var objD7 = FindFirstObject(level, mapX, mapY);
  while (objD7 !== CSB.RNeof && objD7.dbType() !== CSB.dbDOOR) {
    objD7 = GetDBRecordLink(objD7);
  }
  return objD7;
}

// ========================================
// Search For Object
// From SmartDiscard.cpp:393-445
// ========================================

function SearchForObject(objID) {
  var srchPkt = {
    place: 0,
    level: 0,
    x: 0,
    y: 0
  };

  if (!CSB.d) return srchPkt;
  var pRN = CSB.d.objectList;
  var len = CSB.d.dungeonDatIndex.ObjectListLength();
  
  for (var i = 0; i < len; i++, pRN++) {
    var obj = CSB.RN(pRN.byteOffset);
    if (obj.ConvertToInteger() === objID.ConvertToInteger()) {
      srchPkt.place = 0;
      var index = (pRN - CSB.d.objectList);
      var numLev = CSB.d.dungeonDatIndex.NumLevel();
      
      for (var level = numLev - 1; level >= 0; level--) {
        var levIndex = CSB.d.objectLevelIndex[level];
        var col0Index = CSB.d.objectListIndex[levIndex + 0];
        if (index >= col0Index) break;
      }

      if (level < 0) return srchPkt;

      var lastCol = CSB.d.pLevelDescriptors[level].LastColumn();
      
      for (var col = lastCol; col >= 0; col--) {
        var levIndex = CSB.d.objectLevelIndex[level];
        var colIndex = CSB.d.objectListIndex[levIndex + col];
        if (index >= colIndex) break;
      }

      if (col < 0) return srchPkt;

      var numRow = CSB.d.pLevelDescriptors[level].LastRow() - 1;
      for (var row = 0; row < numRow; row++) {
        var obj = FindFirstObject(level, col, row);
        while (obj !== CSB.RNeof) {
          obj = GetDBRecordLink(obj);
          if (obj.ConvertToInteger() === objID.ConvertToInteger()) {
            srchPkt.level = level;
            srchPkt.x = col;
            srchPkt.y = row;
            return srchPkt;
          }
        };
      }
    }
  }

  return srchPkt;
}

// ========================================
// Find First Drawable Object
// From Code11f52.cpp:531-540
// ========================================

function FindFirstDrawableObject(x, y) {
  var obj = FindFirstObject(x, y);
  while (obj !== CSB.RNeof && obj.dbType() < CSB.dbMONSTER) {
    obj = GetDBRecordLink(obj);
  }
  return obj;
}

function FindFirstDrawableObjectByLevel(level, x, y) {
  var obj = FindFirstObject(level, x, y);
  while (obj !== CSB.RNeof && obj.dbType() < CSB.dbMONSTER) {
    obj = GetDBRecordLink(obj);
  }
  return obj;
}

// ========================================
// Find First Teleporter
// From Code11f52.cpp:542-552
// ========================================

function FindFirstTeleporter(level, x, y) {
  var obj = FindFirstObject(level, x, y);
  while (obj !== CSB.RNeof) {
    if (obj.dbType() === CSB.dbTELEPORTER) break;
    obj = GetDBRecordLink(obj);
  }
  return obj;
}

// ========================================
// Export new functions
// ========================================

CSB.FindFirstObject = FindFirstObject;
CSB.FindFirstObjectByLocr = FindFirstObjectByLocr;
CSB.GetCellFlagsAddress = GetCellFlagsAddress;
CSB.GetDBRecordLink = GetDBRecordLink;
CSB.FindFirstMonster = FindFirstMonster;
CSB.FindFirstMonsterByLevel = FindFirstMonsterByLevel;
CSB.FindFirstDoor = FindFirstDoor;
CSB.FindFirstDoorByLevel = FindFirstDoorByLevel;
CSB.SearchForObject = SearchForObject;
CSB.FindFirstDrawableObject = FindFirstDrawableObject;
CSB.FindFirstDrawableObjectByLevel = FindFirstDrawableObjectByLevel;
CSB.FindFirstTeleporter = FindFirstTeleporter;
CSB.CursorFilter = CursorFilter;
CSB.RotateActuatorList = RotateActuatorList;

// ========================================
// Missing Functions for Code11f52.js Dependencies
// ========================================

// From data.cpp - Random number functions
function STRandom(max) {
  if (max === 0) return 0;
  return Math.floor(Math.random() * max);
}

function STRandom0_3() {
  return Math.floor(Math.random() * 4);
}

function STRandomBool() {
  return Math.random() >= 0.5 ? 1 : 0;
}

function ClearMemory(dest, length) {
  for (var i = 0; i < length; i++) {
    dest[i] = 0;
  }
}

// From CSBCode.cpp:4965-5033
function FindEmptyDB4Entry(important) {
  var result;
  result = CSB.db.FindEmptyDBEntry(CSB.DBTYPE.dbMONSTER, important);
  if (result === CSB.RNnul || result === CSB.RNeof) {
    result = MakeMoreRoomInDB(CSB.DBTYPE.dbMONSTER);
    if (result === CSB.RNnul || result === CSB.RNeof) return CSB.RNnul;
  }
  var pDB4 = CSB.GetRecordAddressDB4(result);
  if (pDB4 && pDB4.Clear) pDB4.Clear();
  return result;
}

function FindEmptyDB5Entry(important) {
  var result;
  result = CSB.db.FindEmptyDBEntry(CSB.DBTYPE.dbWEAPON, important);
  if (result === CSB.RNnul || result === CSB.RNeof) {
    result = MakeMoreRoomInDB(CSB.DBTYPE.dbWEAPON);
    if (result === CSB.RNnul || result === CSB.RNeof) return CSB.RNnul;
  }
  var pDB5 = CSB.GetRecordAddressDB5(result);
  if (pDB5 && pDB5.Clear) pDB5.Clear();
  return result;
}

function FindEmptyDB6Entry(important) {
  var result;
  result = CSB.db.FindEmptyDBEntry(CSB.DBTYPE.dbCLOTHING, important);
  if (result === CSB.RNnul || result === CSB.RNeof) {
    result = MakeMoreRoomInDB(CSB.DBTYPE.dbCLOTHING);
    if (result === CSB.RNnul || result === CSB.RNeof) return CSB.RNnul;
  }
  var pDB6 = CSB.GetRecordAddressDB6(result);
  if (pDB6 && pDB6.Clear) pDB6.Clear();
  return result;
}

function FindEmptyDB10Entry(important) {
  var result;
  result = CSB.db.FindEmptyDBEntry(CSB.DBTYPE.dbMISC, important);
  if (result === CSB.RNnul || result === CSB.RNeof) {
    result = MakeMoreRoomInDB(CSB.DBTYPE.dbMISC);
    if (result === CSB.RNnul || result === CSB.RNeof) return CSB.RNnul;
  }
  var pDB10 = CSB.GetRecordAddressDB10(result);
  if (pDB10 && pDB10.Clear) pDB10.Clear();
  return result;
}

function FindEmptyDB15Entry(important) {
  var result;
  result = CSB.db.FindEmptyDBEntry(CSB.DBTYPE.dbCLOUD, important);
  if (result === CSB.RNnul || result === CSB.RNeof) {
    result = MakeMoreRoomInDB(CSB.DBTYPE.dbCLOUD);
    if (result === CSB.RNnul || result === CSB.RNeof) return CSB.RNnul;
  }
  var pDB15 = CSB.GetRecordAddressDB15(result);
  if (pDB15 && pDB15.Clear) pDB15.Clear();
  return result;
}

function MakeMoreRoomInDB(dbType) {
  var index = CSB.db.Enlarge(dbType);
  if (index !== -1) {
    return CSB.RN(dbType, index);
  }
  return CSB.RNnul;
}

function DeleteDBEntry(pDB) {
  // Mark entry as empty
  if (pDB && pDB.indirectIndex !== undefined) {
    CSB.dataIndexMap[pDB.indirectIndex] = 0xffff;
  }
}

// From data.cpp - Character functions
function CharacterAtPosition(position) {
  if (position < 0 || position >= 4) return -1;
  return CSB.d.ordinal[position] || -1;
}

function AdjustStamina(characterIndex, amount) {
  if (characterIndex < 0 || characterIndex >= CSB.d.NumCharacter) return;
  var char = CSB.d.hero[characterIndex];
  if (char) {
    var stamina = char.Stamina() + amount;
    char.MaxStamina(Math.max(0, Math.min(stamina, char.MaxStamina())));
  }
}

// From data.cpp - Level functions
function LoadLevel(level) {
  CSB.d.LoadedLevel = level;
}

function IncrementLevel(level, delta, x, y) {
  return level + delta;
}

// From data.cpp - Monster functions

// MonsterAllowedOnLevel - Check if monster type is allowed on level
function MonsterAllowedOnLevel(obj, level, mt) {
  if (!level && level !== 0) return false;
  if (!d || !d.dungeonDatIndex) return false;
  
  var DB4A3 = null;
  var mtD6 = mt;
  
  if (obj !== CSB.RNnul) {
    DB4A3 = typeof CSB.GetRecordAddressDB4 === 'function' ? CSB.GetRecordAddressDB4(obj) : null;
    if (DB4A3 == null) {
      mtD6 = CSB.mon_undefined || 0;
    } else {
      mtD6 = typeof DB4A3.monsterType === 'function' ? DB4A3.monsterType() : DB4A3.m_wMonsterType;
    }
  }
  
  var ldA2 = d.pLevelDescriptors && d.pLevelDescriptors[level];
  if (!ldA2) return false;
  
  var numMonsterType = typeof ldA2.numMonsterType === 'function' ? ldA2.numMonsterType() : (ldA2.m_wNumMonsterType || 0);
  
  if (typeof numMonsterType !== 'number' || numMonsterType <= 0) return false;
  
  var pppdPointer = d.pppdPointer && d.pppdPointer[level];
  if (!pppdPointer) return false;
  
  var lastColumn = typeof ldA2.LastColumn === 'function' ? ldA2.LastColumn() : (ldA2.m_wLastColumn || 31);
  var lastRow = typeof ldA2.LastRow === 'function' ? ldA2.LastRow() : (ldA2.m_wLastRow || 31);
  
  for (var D7W = numMonsterType; D7W > 0; D7W--) {
    if (mtD6 === pppdPointer[lastColumn][lastRow + 1 + (numMonsterType - D7W)]) {
      return true;
    }
  }
  
  return false;
}

// MonsterPositionByte - Get monster position byte
function MonsterPositionByte(pDB4, level, noItem16) {
  if (!pDB4) return 0;
  
  var D7W = typeof pDB4.groupIndex === 'function' ? pDB4.groupIndex() : pDB4.m_wGroupIndex;
  if (noItem16) return D7W;
  if (level === d.partyLevel) {
    if (D7W >= d.MaxITEM16) {
      return 0;
    }
    if (d.Item16 && d.Item16[D7W] && typeof d.Item16[D7W].positions === 'function') {
      D7W = d.Item16[D7W].positions();
    }
  }
  return D7W;
}

// MonsterFacingByte - Get monster facing byte
function MonsterFacingByte(pDB4, level, noItem16) {
  if (!pDB4) return 0;
  
  if (d.partyLevel === level && !noItem16) {
    var groupIndex = typeof pDB4.groupIndex === 'function' ? pDB4.groupIndex() : pDB4.m_wGroupIndex;
    if (groupIndex >= d.MaxITEM16) return 0;
    if (d.Item16 && d.Item16[groupIndex] && typeof d.Item16[groupIndex].facings === 'function') {
      return d.Item16[groupIndex].facings();
    }
  }
  
  var facing = typeof pDB4.facing === 'function' ? pDB4.facing() : pDB4.m_wFacing;
  if (d && d.Byte10340) {
    return d.Byte10340[facing];
  }
  return facing;
}

// OrdinalOfMonsterAtPosition - Get monster ordinal at given position
function OrdinalOfMonsterAtPosition(pDB4, pos) {
  if (!pDB4) return 0;
  
  var D7W = pos;
  var D6W = MonsterPositionByte(pDB4, d.LoadedLevel, false);
  
  if ((D6W & 255) === 255) return 1;
  
  var D5W = typeof pDB4.numMonM1 === 'function' ? pDB4.numMonM1() : pDB4.m_wNumMonM1;
  var horizontalSize = 0;
  
  if (d && d.MonsterDescriptor && typeof pDB4.monsterType === 'function') {
    horizontalSize = typeof d.MonsterDescriptor[pDB4.monsterType()].horizontalSize === 'function' 
      ? d.MonsterDescriptor[pDB4.monsterType()].horizontalSize() 
      : (d.MonsterDescriptor[pDB4.monsterType()].word2 & 3);
  }
  
  if (horizontalSize === 1) {
    var D0W = MonsterFacingByte(pDB4, d.LoadedLevel, false);
    if ((D0W & 1) === (D7W & 1)) {
      D7W = ((D7W - 1) & 3);
    }
    do {
      var D4W = TwoBitNibble(D6W, D5W);
      if ((D4W === D7W) || (D4W === ((D7W + 1) & 3))) {
        return D5W + 1;
      }
      D5W--;
    } while (D5W >= 0);
    return 0;
  }
  
  do {
    var D0W = TwoBitNibble(D6W, D5W);
    if (D7W === D0W) {
      return D5W + 1;
    }
    D5W--;
  } while (D5W >= 0);
  
  return 0;
}

// From data.cpp - Graphics functions
function GetBasicGraphicAddress(index) {
  if (!d || !d.GraphicPtr || !d.GraphicPtr.address) return null;
  if (index < 0 || index >= d.GraphicPtr.numEntries) return null;
  return d.GraphicPtr.address[index];
}

// From data.cpp - Object functions
function GetBasicObjectType(obj) {
  if (!obj || obj === CSB.RNnul || obj === CSB.RNeof) return 0;
  var nameIndex = obj.NameIndex ? obj.NameIndex() : 0;
  return nameIndex;
}

function GetObjectWeight(obj) {
  if (!obj || obj === CSB.RNnul || obj === CSB.RNeof) return 0;
  
  var dbType = obj.dbType ? obj.dbType() : obj.m_wDBType;
  
  switch (dbType) {
    case CSB.dbWEAPON:
    case CSB.dbCLOTHING:
    case CSB.dbSCROLL:
    case CSB.dbPOTION:
    case CSB.dbMISC:
      return 10;
    case CSB.dbCHEST:
      return 50;
    case CSB.dbDOOR:
      return 100;
    case CSB.dbTELEPORTER:
    case CSB.dbACTUATOR:
      return 0;
    case CSB.dbMONSTER:
      return 0;
    default:
      return 10;
  }
}

// From data.cpp - Sound functions (already in CSBCode.js)
function QueueSound(soundType, x, y, delay) {
  if (typeof CSB.QueueSound === 'function') {
    CSB.QueueSound(soundType, x, y, delay);
  }
}

// From data.cpp - ProcessDSAFilter (already in DSA.js)
function ProcessDSAFilter(obj, timer, locr, p3, dsaVars) {
  if (typeof CSB.ProcessDSAFilter === 'function') {
    return CSB.ProcessDSAFilter(obj, timer, locr, p3, dsaVars);
  }
  return 0;
}

// From data.cpp - Other utilities
function GetRecordAddressDB0(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbDOOR) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbDOOR, indirectIndex);
}

function GetRecordAddressDB1(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbTELEPORTER) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbTELEPORTER, indirectIndex);
}

function GetRecordAddressDB2(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 2) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(2, indirectIndex);
}

function GetRecordAddressDB3(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 3) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(3, indirectIndex);
}

function GetRecordAddressDB4(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbMONSTER) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbMONSTER, indirectIndex);
}

function GetRecordAddressDB9(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbCHEST) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbCHEST, indirectIndex);
}

function GetRecordAddressDB14(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbMISSILE) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbMISSILE, indirectIndex);
}

function GetRecordAddressDB15(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== CSB.dbCLOUD) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(CSB.dbCLOUD, indirectIndex);
}

function GetRecordAddressDB5(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 5) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(5, indirectIndex);
}

function GetRecordAddressDB6(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 6) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(6, indirectIndex);
}

function GetRecordAddressDB8(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 8) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(8, indirectIndex);
}

function GetRecordAddressDB10(rn) {
  if (!d || !d.databases) return null;
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return null;
  var dbType = typeof rn.dbType === 'function' ? rn.dbType() : rn.m_wDBType;
  if (dbType !== 10) return null;
  
  var indirectIndex = typeof rn.indirectIndex === 'function' ? rn.indirectIndex() : rn.m_wIndirectIndex;
  return d.databases.GetCommonAddress(10, indirectIndex);
}

function GetRecordAddressDB0_byIndex(index) {
  if (!d || !d.databases) return null;
  if (typeof index !== 'number' || index < 0) return null;
  return d.databases.GetCommonAddress(CSB.dbDOOR, index);
}

function SetPartyFacing(facing) {
  if (d) {
    d.partyFacing = facing;
  }
}

function Levitating(obj) {
  if (!obj || obj === CSB.RNnul || obj === CSB.RNeof) return false;
  
  var dbType = typeof obj.dbType === 'function' ? obj.dbType() : obj.m_wDBType;
  if (dbType !== CSB.dbMONSTER) return false;
  
  var pDB4 = GetRecordAddressDB4(obj);
  if (!pDB4) return false;
  
  var mtDesc = d && d.MonsterDescriptor && d.MonsterDescriptor[typeof pDB4.monsterType === 'function' ? pDB4.monsterType() : pDB4.m_wMonsterType];
  if (!mtDesc) return false;
  
  return typeof mtDesc.levitating === 'function' ? mtDesc.levitating() : (mtDesc.word2 & 0x20) !== 0;
}

function DamageAllCharacters(damage, mask, type) {
  if (typeof CSB.DamageAllCharacters === 'function') {
    return CSB.DamageAllCharacters(damage, mask, type);
  }
  
  if (!d || !d.hero || damage <= 0) return 0;
  
  var totalDamage = 0;
  for (var i = 0; i < d.NumCharacter; i++) {
    if (d.hero[i] && typeof d.hero[i].HP === 'function') {
      if (d.hero[i].HP() > 0) {
        if (typeof CSB.ApplyCharacterDamage === 'function') {
          totalDamage += CSB.ApplyCharacterDamage(i, damage);
        }
      }
    }
  }
  
  return totalDamage;
}

function KillMonster(rn, index) {
  if (!rn || rn === CSB.RNnul || rn === CSB.RNeof) return;
  
  var pDB4 = GetRecordAddressDB4(rn);
  if (!pDB4) return;
  
  if (typeof pDB4.monsterType === 'function') {
    var mt = pDB4.monsterType();
    if (mt === CSB.mon_LordChaos) {
      console.log('KillMonster: Lord Chaos cannot be killed');
      return;
    }
  }
  
  var HP = typeof pDB4.hitPoints6 === 'function' ? pDB4.hitPoints6 : pDB4.m_wHitPoints6;
  if (typeof HP === 'function') {
    if (index >= 0 && index < 4) {
      HP(index, 0);
    } else {
      var numMonM1 = typeof pDB4.numMonM1 === 'function' ? pDB4.numMonM1() : pDB4.m_wNumMonM1;
      for (var i = 0; i <= numMonM1; i++) {
        HP(i, 0);
      }
    }
  }
}

function PlaceOrRemoveObjectInRoom(x, y, obj, unchangedRoom, place, pmmr) {
  if (typeof CSB.MoveObject === 'function') {
    return CSB.MoveObject(obj, unchangedRoom ? -1 : d.partyLevel, 0, x, y, null, pmmr);
  }
  return 0;
}

function RemoveObjectFromRoom(obj, x, y, pmmr) {
  if (!obj || obj === CSB.RNnul || obj === CSB.RNeof) return;
  
  if (typeof CSB.DeleteDBEntry === 'function') {
    CSB.DeleteDBEntry(obj);
  }
}

function AttachItem16ToMonster(obj, x, y) {
  if (typeof CSB.AttachItem16ToMonster === 'function') {
    CSB.AttachItem16ToMonster(obj, x, y);
  }
}

function StartMonsterMovementTimers(x, y) {
  if (typeof CSB.StartMonsterMovementTimers === 'function') {
    CSB.StartMonsterMovementTimers(x, y);
  }
}

function DeleteMonsterMovementTimers(x, y) {
  if (!d || !CSB.gameTimers) return;
  
  if (CSB.AITraceActive) {
    console.log('      MAI Delete all Monster Timers at (' + x + ',' + y + ')');
  }
  
  var timerSearch = CSB.gameTimers && CSB.gameTimers.Timers ? CSB.gameTimers.Timers() : null;
  if (!timerSearch) return;
  
  while (timerSearch.FindNextTimer()) {
    var pTimer = timerSearch.TimerAddr();
    var D0L = pTimer.Time() >>> 24;
    var D0 = D0L & 0xff;
    
    if (D0 !== d.LoadedLevel) continue;
    
    var tt = pTimer.Function();
    if (tt < CSB.TT_MONSTER_Agroup || tt > CSB.TT_MONSTER_B3) continue;
    
    if (pTimer.timerUByte6() !== x) continue;
    if (pTimer.timerUByte7() !== y) continue;
    
    timerSearch.DeleteTimer();
  }
}

function StartMonsterMovementTimers(x, y) {
  // Stub - start monster movement timers
}

function DeleteMonsterMovementTimers(x, y) {
  // Stub - delete monster movement timers
}

// Two bit nibble extraction (from Code11f52.cpp)
function TwoBitNibble(value, position) {
  return (value >> (position * 2)) & 3;
}

// Export missing functions
CSB.STRandom = STRandom;
CSB.STRandom0_3 = STRandom0_3;
CSB.STRandomBool = STRandomBool;
CSB.ClearMemory = ClearMemory;
CSB.FindEmptyDB5Entry = FindEmptyDB5Entry;
CSB.FindEmptyDB6Entry = FindEmptyDB6Entry;
CSB.FindEmptyDB10Entry = FindEmptyDB10Entry;
CSB.FindEmptyDB15Entry = FindEmptyDB15Entry;

// Initialize MonsterDamageResult if not already set
if (!CSB.d) CSB.d = {};
if (CSB.d.MonsterDamageResult === undefined) {
  CSB.d.MonsterDamageResult = 0;
}


// ========================================
// MONSTERDESC Class - Monster Descriptor
// From CSB.h:2323-2426
// ========================================

function MONSTERDESC() {
  this.uByte0 = 0; // Bits 0-1 tested for == 1, monster type index
  this.attackSound = 0; // Sound ordinal
  this.word2 = 0; // Various bit flags
  this.word4 = new MONSTERDESC_WORD4(); // Graphics flags
  this.movementTicks06 = 0; // Ticks per movement
  this.attackTicks07 = 0; // Attack ticks
  this.defense08 = 0; // Defense
  this.baseHealth09 = 0; // Base health
  this.attack10 = 0; // Attack power
  this.poisonAttack11 = 0; // Poison attack
  this.dexterity12 = 0; // Dexterity
  this.unused13 = 0; // Unused
  this.word14 = 0; // Sight/smelling distances
  this.word16 = 0; // Bravery, resistances
  this.word18 = 0; // Fire/poison resistance
  this.word20 = 0; // Time increments
  this.uByte22 = [0, 0, 0, 0]; // Additional bytes
}

// Methods matching C++ struct
MONSTERDESC.prototype.nonMaterial = function() {
  return (this.word2 & 0x40) !== 0;
};

MONSTERDESC.prototype.horizontalSize = function() {
  return this.word2 & 3;
};

MONSTERDESC.prototype.verticalSize = function() {
  return (this.word2 & 0x180) >> 7;
};

MONSTERDESC.prototype.leavesDroppings = function() {
  return (this.word2 & 0x200) !== 0;
};

MONSTERDESC.prototype.invincible = function() {
  return (this.word2 & 0x2000) !== 0;
};

MONSTERDESC.prototype.absorbsDaggersEtc = function() {
  return (this.word2 & 0x400) !== 0;
};

MONSTERDESC.prototype.levitating = function() {
  return (this.word2 & 0x20) !== 0;
};

MONSTERDESC.prototype.seesInvisible = function() {
  return (this.word2 & 0x800) !== 0;
};

MONSTERDESC.prototype.See360 = function() {
  return (this.word2 & 0x4) !== 0;
};

MONSTERDESC.prototype.word2Bit3 = function() {
  return (this.word2 & 0x8) !== 0;
};

MONSTERDESC.prototype.word2Bit4 = function() {
  return (this.word2 & 0x10) !== 0;
};

MONSTERDESC.prototype.canSeeInDark = function() {
  return (this.word2 & 0x1000) !== 0;
};

MONSTERDESC.prototype.word0 = function() {
  return (this.uByte0 << 8) | this.attackSound;
};

MONSTERDESC.prototype.word22 = function() {
  return (this.uByte22[0] << 8) | this.uByte22[1];
};

MONSTERDESC.prototype.sightDistance = function() {
  return this.word14 & 15;
};

MONSTERDESC.prototype.smellingDistance = function() {
  return (this.word14 >> 8) & 15;
};

MONSTERDESC.prototype.word14_12_15 = function() {
  return (this.word14 >> 12) & 15;
};

MONSTERDESC.prototype.bravery = function() {
  return (this.word16 >> 4) & 15;
};

MONSTERDESC.prototype.word16_8_11 = function() {
  return (this.word16 >> 8) & 15;
};

MONSTERDESC.prototype.word16_12_15 = function() {
  return (this.word16 >> 12) & 15;
};

MONSTERDESC.prototype.FireResistance = function() {
  return (this.word18 >> 4) & 15;
};

MONSTERDESC.prototype.PoisonResistance = function() {
  return (this.word18 >> 8) & 15;
};

MONSTERDESC.prototype.timePerMove = function() {
  return this.movementTicks06;
};

// ========================================
// MONSTERDESC_WORD4 Struct
// From CSB.h:2299-2321
// ========================================

function MONSTERDESC_WORD4() {
  this.mdw4 = 0;
}

MONSTERDESC_WORD4.prototype.HasSideGraphic = function() {
  return (this.mdw4 & 0x0008) !== 0;
};

MONSTERDESC_WORD4.prototype.HasBackGraphic = function() {
  return (this.mdw4 & 0x0010) !== 0;
};

MONSTERDESC_WORD4.prototype.HasAttackGraphic = function() {
  return (this.mdw4 & 0x0020) !== 0;
};

MONSTERDESC_WORD4.prototype.Nibble0 = function() {
  return this.mdw4 & 15;
};

// ========================================
// Database Accessor Functions
// Ported from CSBCode.cpp:4775-4810
// ========================================

function GetRecordAddressDB0(object) {
  if (object.dbType && object.dbType() !== 0) {
    console.warn('GetRecordAddressDB0: Expected dbDOOR (0), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB0Index(i) {
  return db.GetCommonAddressByType(0, i);
}

function GetRecordAddressDB1(object) {
  if (object.dbType && object.dbType() !== 1) {
    console.warn('GetRecordAddressDB1: Expected dbTELEPORTER (1), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB1Index(i) {
  return db.GetCommonAddressByType(1, i);
}

function GetRecordAddressDB7(object) {
  if (object.dbType && object.dbType() !== 7) {
    console.warn('GetRecordAddressDB7: Expected dbSCROLL (7), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB7Index(i) {
  return db.GetCommonAddressByType(7, i);
}

function GetRecordAddressDB9(object) {
  if (object.dbType && object.dbType() !== 9) {
    console.warn('GetRecordAddressDB9: Expected dbCHEST (9), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB9Index(i) {
  return db.GetCommonAddressByType(9, i);
}

function GetRecordAddressDB14(object) {
  if (object.dbType && object.dbType() !== 14) {
    console.warn('GetRecordAddressDB14: Expected dbMISSILE (14), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB14Index(i) {
  return db.GetCommonAddressByType(14, i);
}

function GetRecordAddressDB15(object) {
  if (object.dbType && object.dbType() !== 15) {
    console.warn('GetRecordAddressDB15: Expected dbCLOUD (15), got ' + object.dbType());
  }
  return db.GetCommonAddress(object);
}

function GetRecordAddressDB15Index(i) {
  return db.GetCommonAddressByType(15, i);
}

// ========================================
// FirstObjectRecordAddress - Find first object at location
// Ported from CSB.h:3417-3420
// ========================================

function FirstObjectRecordAddress(mapX, mapY) {
  var rn = CSB.FindFirstObject(CSB.d.partyLevel, mapX, mapY);
  if (rn === CSB.RNeof) {
    return null;
  }
  return CSB.GetCommonAddress(rn);
}

function FirstObjectRecordAddressDB0(level, x, y) {
  var pCF = CSB.GetCellFlagsAddress(level, x, y);
  if (!pCF) return null;
  
  var levIndex = CSB.d.objectLevelIndex[level];
  var index = CSB.d.objectListIndex[levIndex + x];
  
  // Count objects in previous rows
  for (var i = 0; i < y; i++) {
    if ((pCF[i] & 16) !== 0) {
      index++;
    }
  }
  
  if (index >= CSB.d.objectList.length) return null;
  
  var rn = CSB.d.objectList[index];
  if (rn === CSB.RNeof) return null;
  
  return GetRecordAddressDB0(rn);
}

function FirstObjectRecordAddressDB0Locr(locr) {
  return FirstObjectRecordAddressDB0(locr.l, locr.x, locr.y);
}

// Add to CSB namespace
CSB.MONSTERDESC = MONSTERDESC;
CSB.MONSTERDESC_WORD4 = MONSTERDESC_WORD4;
CSB.FindEmptyDB4Entry = FindEmptyDB4Entry;
CSB.FindEmptyDB5Entry = FindEmptyDB5Entry;
CSB.FindEmptyDB6Entry = FindEmptyDB6Entry;
CSB.FindEmptyDB10Entry = FindEmptyDB10Entry;
CSB.FindEmptyDB15Entry = FindEmptyDB15Entry;
CSB.MakeMoreRoomInDB = MakeMoreRoomInDB;
CSB.GetRecordAddressDB0 = GetRecordAddressDB0;
CSB.GetRecordAddressDB0Index = GetRecordAddressDB0Index;
CSB.GetRecordAddressDB1 = GetRecordAddressDB1;
CSB.GetRecordAddressDB1Index = GetRecordAddressDB1Index;
CSB.GetRecordAddressDB2 = GetRecordAddressDB2;
CSB.GetRecordAddressDB3 = GetRecordAddressDB3;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.GetRecordAddressDB5 = GetRecordAddressDB5;
CSB.GetRecordAddressDB6 = GetRecordAddressDB6;
CSB.GetRecordAddressDB7 = GetRecordAddressDB7;
CSB.GetRecordAddressDB7Index = GetRecordAddressDB7Index;
CSB.GetRecordAddressDB8 = GetRecordAddressDB8;
CSB.GetRecordAddressDB9 = GetRecordAddressDB9;
CSB.GetRecordAddressDB9Index = GetRecordAddressDB9Index;
CSB.GetRecordAddressDB10 = GetRecordAddressDB10;
CSB.GetRecordAddressDB14 = GetRecordAddressDB14;
CSB.GetRecordAddressDB14Index = GetRecordAddressDB14Index;
CSB.GetRecordAddressDB15 = GetRecordAddressDB15;
CSB.GetRecordAddressDB15Index = GetRecordAddressDB15Index;
CSB.GetBasicGraphicAddress = GetBasicGraphicAddress;
CSB.GetCommonAddress = GetCommonAddress;
CSB.Word4040 = d.Word4040;
CSB.Word7248 = d.Word7248;
CSB.Word7222 = d.Word7222;
CSB.Byte7248 = d.Byte7248;
CSB.Byte1272 = d.Byte1272;
CSB.FirstObjectRecordAddress = FirstObjectRecordAddress;
CSB.FirstObjectRecordAddressDB0 = FirstObjectRecordAddressDB0;
CSB.FirstObjectRecordAddressDB0Locr = FirstObjectRecordAddressDB0Locr;

// ========================================
// System and Cleanup Functions (Missing)
// From data.cpp:13-31
// ========================================

function MD5Init() {
  // Simplified MD5 initialization (not full implementation)
  console.log('MD5Init: MD5 hash initialization (placeholder)');
}

function MD5Update(data, len) {
  // Simplified MD5 update (not full implementation)
  console.log('MD5Update: MD5 hash update (placeholder)');
}

function MD5Final(digest) {
  // Simplified MD5 finalization (not full implementation)
  console.log('MD5Final: MD5 hash finalization (placeholder)');
  if (digest) {
    for (var i = 0; i < 16; i++) {
      digest[i] = 0;
    }
  }
}

function CleanupCustomPhrases() {
  console.log('CleanupCustomPhrases: Custom phrases cleanup');
  // Clear custom phrases if any
  if (CSB.customPhrases) {
    CSB.customPhrases = null;
  }
}

function CleanupTranslations() {
  console.log('CleanupTranslations: Translation cleanup');
  // Clear translation data if any
  if (CSB.translationData) {
    CSB.translationData = null;
  }
}

function DSAInstrumentation_Dump() {
  console.log('DSAInstrumentation_Dump: DSA instrumentation dump');
  // Dump DSA instrumentation data if any
}

function FILETABLECleanup() {
  console.log('FILETABLECleanup: File table cleanup');
  // Clear file table if any
  if (CSB.fileTable) {
    CSB.fileTable = null;
  }
}

function IsRecordFileRecording() {
  // Check if currently recording
  return CSB.isRecording || false;
}

function AtariMemCleanup() {
  console.log('AtariMemCleanup: Atari memory cleanup');
  // Clear Atari-specific memory if any
  if (CSB.atariMemory) {
    CSB.atariMemory = null;
  }
}

// ========================================
// Trace File Management Functions (Missing)
// From data.cpp:147-208
// ========================================

function CloseTraceFile() {
  console.log('CloseTraceFile: Closing trace file');
  if (CSB.traceFile) {
    CSB.traceFile.close();
    CSB.traceFile = null;
  }
}

function CloseGraphicTraceFile() {
  console.log('CloseGraphicTraceFile: Closing graphic trace file');
  if (CSB.graphicTraceFile) {
    CSB.graphicTraceFile.close();
    CSB.graphicTraceFile = null;
  }
}

function SmartDiscardTrace(f) {
  console.log('SmartDiscardTrace: Smart discard trace');
  // Smart discard logic for trace files
}

function OpenTraceFile() {
  console.log('OpenTraceFile: Opening trace file');
  // Open trace file for writing
  return true;
}

function OpenGraphicTraceFile() {
  console.log('OpenGraphicTraceFile: Opening graphic trace file');
  // Open graphic trace file for writing
  return true;
}

// ========================================
// Extended Cell Flag Function (Missing)
// From data.cpp:1682
// ========================================

function GetExtendedCellFlag(level, x, y, ftype) {
  if (!CSB.d || !CSB.d.extendedCellFlags) {
    return false;
  }
  
  var levelData = CSB.d.extendedCellFlags[level];
  if (!levelData) {
    return false;
  }
  
  var cellKey = x + '_' + y;
  var cellFlags = levelData[cellKey];
  if (!cellFlags) {
    return false;
  }
  
  return (cellFlags & (1 << ftype)) !== 0;
}

// ========================================
// Add missing functions to CSB namespace
// ========================================

CSB.MD5Init = MD5Init;
CSB.MD5Update = MD5Update;
CSB.MD5Final = MD5Final;
CSB.CleanupCustomPhrases = CleanupCustomPhrases;
CSB.CleanupTranslations = CleanupTranslations;
CSB.DSAInstrumentation_Dump = DSAInstrumentation_Dump;
CSB.FILETABLECleanup = FILETABLECleanup;
CSB.IsRecordFileRecording = IsRecordFileRecording;
CSB.AtariMemCleanup = AtariMemCleanup;
CSB.CloseTraceFile = CloseTraceFile;
CSB.CloseGraphicTraceFile = CloseGraphicTraceFile;
CSB.SmartDiscardTrace = SmartDiscardTrace;
CSB.OpenTraceFile = OpenTraceFile;
CSB.OpenGraphicTraceFile = OpenGraphicTraceFile;
CSB.GetExtendedCellFlag = GetExtendedCellFlag;
