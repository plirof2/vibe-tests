// data.js - Database Classes and Initialization
// Converted from data.cpp (~2163 lines)
// Database management, RN class, and global data structures

const { LE16, LE32, sw, uw, sb, ub, RN } = require('./types');
const { ui8, ui16, ui32, i32, i16 } = require('./types');

// ========================================
// Constants
// ========================================

const maxloaditems = 100;
const EDT_ChampionBones = 1;
const EDT_ExtendedCellFlags = 2;
const EDT_Skins = 3;

// ========================================
// Global Variables
// ========================================

let dataTypeMap = null;
let dataIndexMap = null;
let dataMapLength = 0;
let graphicSignature1 = 0, graphicSignature2 = 0;
let expectedGraphicSignature1 = 0, expectedGraphicSignature2 = 0;
let CSBgraphicSignature1 = 0, CSBgraphicSignature2 = 0;
let expectedCSBgraphicSignature1 = 0, expectedCSBgraphicSignature2 = 0;
let dungeonSignature1 = 0, dungeonSignature2 = 0;
let versionSignature = 0;
let spellFilterLocation = 0;
let cellflagArraySize = 0;
let disableSaves = false;
let bigActuators = false;
let sequencedTimers = false;
let extendedTimers = false;
let extendedWallDecorations = false;
let deleteDuplicateTimers = -1;
let objectListIndexSize = 0;
let objectListSize = 0;
let indirectTextIndexSize = 0;
let adjustSkillsParameters = [0, 0, 0, 0, 0];
let monsterMoveFilterActive = false;
let numGlobalVariables = 0;
let globalVariables = null;
let parameterMessageSequence = 0;
let playback_71 = false;
let neophyteSkills = false;

// Game settings
let millisecondsPerVBL = 17;
let VBLperTimer = 10;
let TimerTraceActive = false;
let AttackTraceActive = false;
let AITraceActive = false;
let GraphicTraceActive = false;
let traceViewportDrawing = 0;
let GameMode = 0;
let BeginRecordOK = false;
let RepeatGame = false;
let GameIsComplete = false;
let ItemsRemainingOK = false;
let gameFrozen = false;
let DrawViewportCount = 0;
let DiskMenuNeeded = false;
let AutoEnlarge = false;
let bThreeDMovements = false;
let bGravityGame = false;
let cipherkey = new Uint8Array(64);
let encipheredDataFile = null;
let simpleEncipher = false;
let nextGravityMoveTime = 0;
let moveHistory = [0, 1, 2, 0];
let gravityMove = false;
let ExtendedFeaturesSize = 0;
let ExtendedFeaturesVersion = '@';
let NoSound = false;
let NoSleep = false;
let DM_rules = false;
let indirectText = false;
let totalMoveCount = 0;
let version90Compatible = false;
let RememberToPutObjectInHand = -1;

// Video segment configuration
let segSize = [0x02, 0x02, 0x02, 0x02, 0x00];
let segSrcX = [0x00, 0x00, 0xe0, 0x00, 0x00];
let segSrcY = [0x21, 0x00, 0x21, 0xa9, 0x00];
let segWidth = [0xe0, 320, 0x60, 320, 0x02];
let segHeight = [0x88, 0x21, 0x88, 0x1f, 0x02];
let segX = [0x00, 0x00, 0xe0, 0x00, 0x20];
let segY = [0x21, 0x00, 0x21, 0xa9, 0x31];

let videoSegSize = segSize;
let videoSegSrcX = segSrcX;
let videoSegSrcY = segSrcY;
let videoSegWidth = segWidth;
let videoSegHeight = segHeight;
let videoSegX = segX;
let videoSegY = segY;

let gameInfo = null;
let gameInfoSize = 0;
let hintKey = new Uint8Array(8);

let speedTable = [];
let gameSpeed = 1; // SPEED_NORMAL
let volumeTable = [];
let gameVolume = 0; // VOLUME_FULL
let playerClock = false;
let extraTicks = true;
let usingDirectX = false;

// ========================================
// Database Entry Sizes
// ========================================

function dbEntrySize(dbNum) {
  const sizes = [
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
  const maxSizes = [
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

const dbNames = [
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

class DATABASES {
  constructor() {
    this.m_Address = new Array(16).fill(null);
    this.m_numEnt = new Array(16).fill(0);
    this.m_noEnlarge = 0;
  }

  DeAllocate(dbNum) {
    if (this.m_Address[dbNum] !== null) {
      this.m_Address[dbNum] = null;
    }
    this.m_numEnt[dbNum] = 0;
  }

  SetAddress(dbType, m) {
    const dbNum = dbType;
    this.m_Address[dbNum] = m;
  }

  NumEntry(dbNum, n) {
    if (n !== undefined) {
      this.m_numEnt[dbNum] = n;
    }
    return this.m_numEnt[dbNum];
  }

  Allocate(dbNum, numEnt) {
    this.DeAllocate(dbNum);
    this.m_numEnt[dbNum] = numEnt;
    if (numEnt > 0) {
      this.m_Address[dbNum] = new Uint8Array(dbEntrySize(dbNum) * numEnt);
      const p = this.m_Address[dbNum];
      for (let i = 0; i < numEnt; i++) {
        const offset = i * dbEntrySize(dbNum);
        for (let j = 0; j < dbEntrySize(dbNum); j++) {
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
  }

  GetCommonAddress(object) {
    const dbNum = object.dbNum();
    const index = object.idx();
    if (index >= this.m_numEnt[dbNum]) {
      throw new Error('numEnt exceeded');
    }
    const base = this.m_Address[dbNum];
    const offset = index * dbEntrySize(dbNum);
    return base ? base.subarray(offset, offset + dbEntrySize(dbNum)) : null;
  }

  GetCommonAddressByType(dbType, i) {
    const dbNum = dbType;
    const index = i;
    if (index >= this.m_numEnt[dbNum]) {
      throw new Error('numEnt exceeded');
    }
    const base = this.m_Address[dbNum];
    const offset = index * dbEntrySize(dbNum);
    return base ? base.subarray(offset, offset + dbEntrySize(dbNum)) : null;
  }

  FindEmptyDBEntry(dbType, important) {
    const entrySize = dbEntrySize(dbType);
    let emptyDBEntry = -1;
    let emptyIndexEntry = -1;

    // Search through indirect index map
    for (let i = 1; i < dataMapLength; i++) {
      if (dataIndexMap[i] === 0xffff) {
        if (emptyIndexEntry < 0) {
          emptyIndexEntry = i;
        }
        continue;
      }
      if ((dataTypeMap[i] & 15) !== dbType) continue;
      
      const pDBC = this.m_Address[dbType];
      if (!pDBC) continue;
      
      const offset = dataIndexMap[i] * entrySize;
      const linkValue = (pDBC[offset] | (pDBC[offset + 1] << 8));
      if (linkValue === 0xfffe) { // RNeof
        emptyDBEntry = dataIndexMap[i];
        emptyIndexEntry = i;
        break;
      }
    }

    if (emptyDBEntry === -1) {
      const index = this.Enlarge(dbType);
      if (index !== -1) {
        return RN(dbType, index);
      }
      return RN(0xfffe); // RNeof
    }

    if (emptyIndexEntry === -1) {
      // Need to expand data map
      const newDML = 32 * (dataMapLength / 32 | 0) + 33;
      const newDataTypeMap = new Uint8Array(newDML);
      const newDataIndexMap = new Uint16Array(newDML);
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
    const pDBC = this.m_Address[dbType];
    const offset = emptyDBEntry * entrySize;
    for (let j = 0; j < entrySize; j++) {
      pDBC[offset + j] = 0;
    }
    // Set link to eof
    pDBC[offset] = 0xfe;
    pDBC[offset + 1] = 0xff;

    const result = RN();
    result.indirectIndex = emptyIndexEntry;
    return result;
  }

  Enlarge(dbNum) {
    if (this.m_noEnlarge & (1 << dbNum)) {
      return -1;
    }

    const max = Max(dbNum);
    if (this.m_numEnt[dbNum] >= max) {
      return -1;
    }

    const newSize = this.m_numEnt[dbNum] + 100;
    const oldArray = this.m_Address[dbNum];
    const newArray = new Uint8Array(newSize * dbEntrySize(dbNum));
    if (oldArray) {
      newArray.set(oldArray);
    }
    this.m_Address[dbNum] = newArray;

    const iNew = this.m_numEnt[dbNum];
    this.m_numEnt[dbNum] = newSize;

    for (let i = iNew; i < newSize; i++) {
      const offset = i * dbEntrySize(dbNum);
      for (let j = 0; j < dbEntrySize(dbNum); j++) {
        newArray[offset + j] = 0;
      }
      // Set link to eof
      newArray[offset] = 0xfe;
      newArray[offset + 1] = 0xff;
    }

    return iNew;
  }

  GetDBType(pDB) {
    for (let dbNum = 0; dbNum < 16; dbNum++) {
      const base = this.m_Address[dbNum];
      if (!base) continue;
      const offset = pDB.byteOffset - base.byteOffset;
      if (offset >= 0 && offset < this.m_numEnt[dbNum] * dbEntrySize(dbNum)) {
        return dbNum;
      }
    }
    return -1;
  }

  IsDBType(pDB, type) {
    return this.GetDBType(pDB) === type;
  }

  GetDBIndex(pDB, dbType) {
    const base = this.m_Address[dbType];
    if (!base) return -1;
    const offset = pDB.byteOffset - base.byteOffset;
    return offset / dbEntrySize(dbType);
  }

  swap(dbNum) {
    const base = this.m_Address[dbNum];
    if (!base) return;

    for (let i = 0; i < this.m_numEnt[dbNum]; i++) {
      const offset = i * dbEntrySize(dbNum);
      // Swap link word at offset 0
      const link = base[offset] | (base[offset + 1] << 8);
      base[offset] = link & 0xff;
      base[offset + 1] = (link >> 8) & 0xff;
      
      // Swap data words based on DB type
      if (dbNum >= 0 && dbNum < 16 && dbEntrySize(dbNum) >= 4) {
        for (let j = 2; j < dbEntrySize(dbNum); j += 2) {
          const word = base[offset + j] | (base[offset + j + 1] << 8);
          base[offset + j] = word & 0xff;
          base[offset + j + 1] = (word >> 8) & 0xff;
        }
      }
    }
  }
}

const db = new DATABASES();

// ========================================
// DBCOMMON Class (Base for all DB types)
// ========================================

class DBCOMMON {
  constructor(data) {
    this.data = data || new Uint8Array(256);
    this.m_link = RN();
  }

  link(rn) {
    if (rn !== undefined) {
      this.m_link = rn;
    }
    return this.m_link;
  }

  word(offset) {
    if (offset + 1 >= this.data.length) return 0;
    return this.data[offset] | (this.data[offset + 1] << 8);
  }

  dword(offset) {
    if (offset + 3 >= this.data.length) return 0;
    return this.data[offset] | 
           (this.data[offset + 1] << 8) |
           (this.data[offset + 2] << 16) |
           (this.data[offset + 3] << 24);
  }

  CastToDB0() {
    return new DB0(this.data);
  }

  CastToDB1() {
    return new DB1(this.data);
  }

  CastToDB2() {
    return new DB2(this.data);
  }

  CastToDB3() {
    return new DB3(this.data);
  }

  CastToDB4() {
    return new DB4(this.data);
  }

  CastToDB5() {
    return new DB5(this.data);
  }

  CastToDB6() {
    return new DB6(this.data);
  }

  CastToDB7() {
    return new DB7(this.data);
  }

  CastToDB8() {
    return new DB8(this.data);
  }

  CastToDB9() {
    return new DB9(this.data);
  }

  CastToDB10() {
    return new DB10(this.data);
  }

  CastToDB11() {
    return new DB11(this.data);
  }

  CastToDB14() {
    return new DB14(this.data);
  }

  CastToDB15() {
    return new DB15(this.data);
  }

  IsDBType(dbtype) {
    return db.IsDBType(this, dbtype);
  }
}

// Database record types
class DB0 extends DBCOMMON { constructor(data) { super(data); } } // DOOR
class DB1 extends DBCOMMON { constructor(data) { super(data); } } // TELEPORTER
class DB2 extends DBCOMMON { constructor(data) { super(data); } } // TEXT/SCROLL
class DB3 extends DBCOMMON { constructor(data) { super(data); } } // ACTUATOR
class DB4 extends DBCOMMON { constructor(data) { super(data); } } // MONSTER
class DB5 extends DBCOMMON { constructor(data) { super(data); } } // WEAPON
class DB6 extends DBCOMMON { constructor(data) { super(data); } } // CLOTHING
class DB7 extends DBCOMMON { constructor(data) { super(data); } } // SCROLL
class DB8 extends DBCOMMON { constructor(data) { super(data); } } // POTION
class DB9 extends DBCOMMON { constructor(data) { super(data); } } // CHEST
class DB10 extends DBCOMMON { constructor(data) { super(data); } } // MISC
class DB11 extends DBCOMMON { constructor(data) { super(data); } } // EXPOOL
class DB14 extends DBCOMMON { constructor(data) { super(data); } } // MISSILE
class DB15 extends DBCOMMON { constructor(data) { super(data); } } // CLOUD

// ========================================
// EXPOOL Class (Extended Data Pool)
// ========================================

class EXPOOL {
  constructor() {
    this.m = null;
  }

  Setup() {
    if (db.NumEntry(11) === 0) {
      this.m = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        this.m[i] = 0;
      }
      const db11 = new DB11(this.m.buffer);
      db11.link(RN(0xfffe)); // RNeof
      db11.size = 0;
      db.SetAddress(11, this.m);
      db.NumEntry(11, 1);
    } else {
      this.m = new Uint32Array(db.GetCommonAddressByType(11, 0).buffer);
    }
  }

  Cleanup() {
    this.m = null;
  }

  Write(key, record, size) {
    const hash = key * 0xbb40e62d;
    const hashi = 32 + (hash >>> 27);
    let result;

    if (this.m[size + 2] === 0) this.enlarge(size + 2);
    result = this.m[size + 2];
    this.m[size + 2] = this.m[result];

    if ((this.m[hashi] & 0x80000000) !== 0) {
      hashi_2 = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
    } else {
      const hashi_2 = hashi;
    }

    this.m[result] = this.m[hashi_2];
    this.m[hashi_2] = result;
    this.m[result + 1] = key;
    for (let i = 0; i < size; i++) {
      this.m[result + 2 + i] = record[i];
    }
  }

  Read(key, record, max) {
    const hash = key * 0xbb40e62d;
    const hashi = 32 + (hash >>> 27);

    let hashi_curr = hashi;
    if ((this.m[hashi] & 0x80000000) !== 0) {
      hashi_curr = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
    }

    while (this.m[hashi_curr] !== 0) {
      const p = this.m[hashi_curr];
      if (this.m[p + 1] === key) {
        const size = ((this.m[p >>> 6]) >>> 24) & 0xff; // Get size from DB11
        const len = size - 2;
        const actualLen = len > max ? max : len;
        for (let i = 0; i < actualLen; i++) {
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
  }

  Locate(key, record) {
    const hash = key * 0xbb40e62d;
    const hashi = 32 + (hash >>> 27);

    let hashi_curr = hashi;
    if (this.m === null) return -1;
    if ((this.m[hashi] & 0x80000000) !== 0) {
      hashi_curr = (this.m[hashi] & 0x7fffffff) + ((hash >>> 21) & 0x3f);
    }

    while (this.m[hashi_curr] !== 0) {
      const p = this.m[hashi_curr];
      if (this.m[p + 1] === key) {
        const size = ((this.m[p >>> 6]) >>> 24) & 0xff;
        if (record) {
          for (let i = 0; i < size - 2 && i < record.length; i++) {
            record[i] = this.m[p + 2 + i];
          }
        }
        return size - 2;
      }
      hashi_curr = this.m[hashi_curr];
    }
    return -1;
  }

  IsOpen() {
    return this.m !== null;
  }

  enlarge(size) {
    const numBlock = db.NumEntry(11) + 1;
    const newM = new Uint32Array(256 * numBlock);
    if (this.m) {
      newM.set(this.m);
    }

    const p = 64 * (numBlock - 1) + 1;
    const n = 63 / size | 0;
    const pDB11 = p >>> 6;

    for (let i = 0; i < 64; i++) {
      newM[(numBlock - 1) * 256 + i] = 0;
    }

    newM[pDB11 * 256] = 0xfe;
    newM[pDB11 * 256 + 1] = 0xff;
    const sizeData = (size & 0xff) | ((numBlock - 1) << 8);
    newM[pDB11 * 256 + 7] = sizeData;

    for (let i = 0; i < n; i++, p += size) {
      newM[p] = p + size;
    }

    newM[p - size] = this.m[size];
    this.m[size] = 64 * (numBlock - 1) + 1;

    db.NumEntry(11, numBlock);
    db.SetAddress(11, newM);
    this.m = newM;
  }
}

const expool = new EXPOOL();

// ========================================
// SKIN_CACHE Class
// ========================================

class SKIN_CACHE {
  constructor() {
    this.m_level = -1;
    this.m_size = new Int8Array(16).fill(-1);
    this.m_columns = new Array(16).fill(null).map(() => new Uint8Array(64));
    this.defaultSkins = null;
  }

  Load(level, x) {
    if (level !== this.m_level) {
      this.m_level = level;
      for (let i = 0; i < 16; i++) {
        this.m_size[i] = -1;
      }
    }
    const column = x / 2 | 0;
    if (this.m_size[column] === 0) return column;
    if (this.m_size[column] === -1) {
      const recId = (3 << 24) | (level << 4) | (x / 2 | 0);
      let pExpoolRecord;
      const recSize = 4 * expool.Locate(recId, null);
      if (recSize <= 0) recSize = 0;
      this.m_size[column] = recSize;
      if (this.m_size[column] === 0) return column;
      if (this.m_size[column] > 64) this.m_size[column] = 64;
      for (let i = 0; i < this.m_size[column]; i++) {
        this.m_columns[column][i] = pExpoolRecord[i];
      }
    }
    return column;
  }

  GetSkin(level, x, y) {
    if (level < 0) return 0;
    const column = this.Load(level, x);
    if (this.m_size[column] === 0) return 0;
    const index = (2 * y) + (x & 1);
    if (index >= this.m_size[column]) return 0;
    return this.m_columns[column][index];
  }

  SetSkin(level, x, y, skinNum) {
    const column = this.Load(level, x);
    const index = (2 * y) + (x & 1);

    const recId = (3 << 24) | (level << 4) | (x / 2 | 0);
    let record = new Uint32Array(64);
    for (let i = 0; i < this.m_size[column]; i++) {
      record[i] = this.m_columns[column][i];
    }

    if (this.m_size[column] < 64) {
      for (let i = this.m_size[column]; i < 64; i++) {
        record[i] = 0;
      }
    }

    record[index] = skinNum;
    let lastNonZero = -1;
    for (let i = 63; i >= 0; i--) {
      if (record[i] !== 0) {
        lastNonZero = i;
        break;
      }
    }

    if (lastNonZero >= 0) {
      expool.Write(recId, record, (lastNonZero + 4) / 4 | 0);
      this.m_size[column] = lastNonZero + 1;
    }
  }
}

const skinCache = new SKIN_CACHE();

// ========================================
// Overlay Palette
// ========================================

let overlayPaletteRed = new Uint8Array(512);
let overlayPaletteGreen = new Uint8Array(512);
let overlayPaletteBlue = new Uint8Array(512);

function ClearOverlayPalette() {
  for (let i = 0; i < 512; i++) {
    const intensity = (i >> 6) & 7;
    const convIntensity = (intensity << 5) | (intensity << 2) | (intensity >> 1);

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

  for (let i = 0; i < 16; i++) {
    db.DeAllocate(i);
  }
}

// ========================================
// MD5 Signature
// ========================================

function Signature(text) {
  let sum = 0;
  for (let i = 0; text[i] !== 0; i++) {
    sum = (sum & 0x80000000) ? (sum << 1) ^ 0x8d : sum << 1;
    sum += text.charCodeAt(i);
  }
  return sum === 0 ? 1 : sum;
}

function SignatureFile(fileHandle) {
  const f = GETFILE(fileHandle);
  if (f === null) return [0, 0];

  const buf = new Uint8Array(1000);
  let len;
  const result = new Uint8Array(16);

  // Simple CRC for now (MD5 to be implemented later)
  let sum = 0;
  while ((len = f.read(buf)) > 0) {
    for (let i = 0; i < len; i++) {
      sum = (sum & 0x80000000) ? (sum << 1) ^ 0x8d : sum << 1;
      sum += buf[i];
    }
  }

  const signature1 = sum;
  const signature2 = 0;

  return [signature1, signature2];
}

// ========================================
// Video Functions
// ========================================

function TranslateFullscreen(a, b, x, y) {
  for (let i = 0; i < 4; i++) {
    if (videoSegSize[i] === 0) continue;

    const left = videoSegSrcX[i];
    const top = videoSegSrcY[i];
    const right = left + videoSegWidth[i] - 1;
    const bottom = top + videoSegHeight[i] - 1;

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

  for (let j = 0; j < 4; j++) {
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

let d = {
  hero: new Array(4).fill(null).map(() => ({
    HP: () => this.m_wHP,
    MaxHP: () => this.m_wMaxHP,
    Stamina: () => this.m_wStamina,
    MaxStamina: () => this.m_wMaxStamina,
    Mana: () => this.m_wMana,
    MaxMana: () => this.m_wMaxMana,
    load: 0
  })),
  partyFacing: 0,
  MouseSwitches: 0,
  NewMouseX: 0,
  NewMouseY: 0,
  CurMouseX: 0,
  CurMouseY: 0,
  OnMouseSwitchActionLock: 0,
  Word23134: 0,
  Word23130: 0,
  pViewportBMP: new Uint8Array(15232),
  LogicalScreenBase: new Uint8Array(32000),
  Byte640: new Uint8Array(640),
  dungeonDatIndex: {
    DBSize: function(dbNum, size) {
      // Update DB size
    }
  }
};

// ========================================
// Exports
// ========================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    dbEntrySize,
    Max,
    db,
    DATABASES,
    DBCOMMON,
    DB0,
    DB1,
    DB2,
    DB3,
    DB4,
    DB5,
    DB6,
    DB7,
    DB8,
    DB9,
    DB10,
    DB11,
    DB14,
    DB15,
    EXPOOL,
    expool,
    SKIN_CACHE,
    skinCache,
    ClearOverlayPalette,
    overlayPaletteRed,
    overlayPaletteGreen,
    overlayPaletteBlue,
    FreeIfNonNULL,
    Cleanup,
    Signature,
    SignatureFile,
    TranslateFullscreen,
    GetVideoRectangle,
    d,
    dataTypeMap,
    dataIndexMap,
    dataMapLength,
    graphicSignature1,
    graphicSignature2,
    expectedGraphicSignature1,
    expectedGraphicSignature2,
    CSBgraphicSignature1,
    CSBgraphicSignature2,
    expectedCSBgraphicSignature1,
    expectedCSBgraphicSignature2,
    dungeonSignature1,
    dungeonSignature2,
    versionSignature,
    spellFilterLocation,
    cellflagArraySize,
    disableSaves,
    bigActuators,
    sequencedTimers,
    extendedTimers,
    extendedWallDecorations,
    deleteDuplicateTimers,
    objectListIndexSize,
    objectListSize,
    indirectTextIndexSize,
    adjustSkillsParameters,
    monsterMoveFilterActive,
    numGlobalVariables,
    globalVariables,
    parameterMessageSequence,
    playback_71,
    neophyteSkills,
    millisecondsPerVBL,
    VBLperTimer,
    TimerTraceActive,
    AttackTraceActive,
    AITraceActive,
    GraphicTraceActive,
    traceViewportDrawing,
    GameMode,
    BeginRecordOK,
    RepeatGame,
    GameIsComplete,
    ItemsRemainingOK,
    gameFrozen,
    DrawViewportCount,
    DiskMenuNeeded,
    AutoEnlarge,
    bThreeDMovements,
    bGravityGame,
    cipherkey,
    encipheredDataFile,
    simpleEncipher,
    nextGravityMoveTime,
    moveHistory,
    gravityMove,
    ExtendedFeaturesSize,
    ExtendedFeaturesVersion,
    NoSound,
    NoSleep,
    DM_rules,
    indirectText,
    totalMoveCount,
    version90Compatible,
    RememberToPutObjectInHand,
    segSize,
    segSrcX,
    segSrcY,
    segWidth,
    segHeight,
    segX,
    segY,
    videoSegSize,
    videoSegSrcX,
    videoSegSrcY,
    videoSegWidth,
    videoSegHeight,
    videoSegX,
    videoSegY,
    gameInfo,
    gameInfoSize,
    hintKey,
    speedTable,
    gameSpeed,
    volumeTable,
    gameVolume,
    playerClock,
    extraTicks,
    usingDirectX,
    dbNames,
    EDT_ChampionBones,
    EDT_ExtendedCellFlags,
    EDT_Skins,
    maxloaditems
  };
}
