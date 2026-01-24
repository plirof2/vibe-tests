// DungeonDatParser_DM.js - Dungeon Master specific parsing
// Based on SaveGame.cpp:ReadDatabases() (lines 2558-2950)
// DM format: Sentinel=99, big-endian files
// ES5 Conversion

var CSB = CSB || {};

// ========================================
// Helper Functions
// ========================================

// Big-endian word read (for DM big-endian files)
function BE16(array, offset) {
  return (array[offset] << 8) | array[offset + 1];
}

// Little-endian word read
function LE16(array, offset) {
  return array[offset] | (array[offset + 1] << 8);
}

// Swap bytes in a 16-bit value
function swap16(value) {
  return ((value & 0xFF) << 8) | ((value >> 8) & 0xFF);
}

// ========================================
// DUNGEONDATINDEX - 44-byte index structure (DM format)
// CSB.h:2124-2149
// ========================================

function DUNGEONDATINDEX_DM() {
  this.data = new Uint8Array(44);  // 44-byte buffer
}

// Read 16-bit BE value from data buffer (DM is big-endian)
DUNGEONDATINDEX_DM.prototype.readBE16 = function(offset) {
  return (this.data[offset] << 8) | this.data[offset + 1];
};

// Accessor methods for DM format (file is big-endian)
DUNGEONDATINDEX_DM.prototype.NumLevel = function() {
  return this.data[4]; // Byte at offset 4
};

DUNGEONDATINDEX_DM.prototype.Sentinel = function() {
  return this.readBE16(0); // Bytes 0-1 as big-endian word
};

DUNGEONDATINDEX_DM.prototype.DBSize = function(dbNum, size) {
  if (size === undefined) {
    return this.readBE16(12 + dbNum * 2);
  } else {
    // Set big-endian value
    this.data[12 + dbNum * 2] = (size >> 8) & 0xFF;
    this.data[12 + dbNum * 2 + 1] = size & 0xFF;
  }
};

DUNGEONDATINDEX_DM.prototype.LegacyCellFlagArraySize = function() {
  return this.readBE16(2);
};

DUNGEONDATINDEX_DM.prototype.SetLegacyCellFlagArraySize = function(n) {
  this.data[2] = (n >> 8) & 0xFF;
  this.data[3] = n & 0xFF;
};

DUNGEONDATINDEX_DM.prototype.NumWordsInTextArray = function() {
  return this.readBE16(6);
};

DUNGEONDATINDEX_DM.prototype.SetNumWordsInTextArray = function(n) {
  this.data[6] = (n >> 8) & 0xFF;
  this.data[7] = n & 0xFF;
};

DUNGEONDATINDEX_DM.prototype.StartingPartyX = function() {
  return this.data[8] & 0x1F;
};

DUNGEONDATINDEX_DM.prototype.StartingPartyY = function() {
  return (this.data[8] >> 5) & 0x1F;
};

DUNGEONDATINDEX_DM.prototype.StartingPartyFacing = function() {
  return (this.data[8] >> 10) & 0x03;
};

DUNGEONDATINDEX_DM.prototype.ObjectListLength = function() {
  return this.readBE16(10);
};

DUNGEONDATINDEX_DM.prototype.SetObjectListLength = function(v) {
  this.data[10] = (v >> 8) & 0xFF;
  this.data[11] = v & 0xFF;
};

// FromBytes - Initialize from byte array (DM format, already big-endian)
DUNGEONDATINDEX_DM.prototype.FromBytes = function(bytes) {
  console.log('DUNGEONDATINDEX_DM.FromBytes: Loading ' + bytes.length + ' bytes');
  for (var i = 0; i < 44 && i < bytes.length; i++) {
    this.data[i] = bytes[i];
  }
  // No swap needed - DM files are already big-endian
  console.log('DUNGEONDATINDEX_DM.FromBytes: NumLevel=' + this.NumLevel() + ', Sentinel=' + this.Sentinel() + ', LegacyCellFlagArraySize=' + this.LegacyCellFlagArraySize());
};

// ========================================
// LEVELDESC - 16-byte level descriptor (DM format)
// CSB.h:2151-2198
// ========================================

function LEVELDESC_DM() {
  this.data = new Uint8Array(16);  // 16-byte buffer
}

// Read 16-bit BE value
LEVELDESC_DM.prototype.readBE16 = function(offset) {
  return (this.data[offset] << 8) | this.data[offset + 1];
};

// FromBytes - Initialize from byte array (DM format, already big-endian)
LEVELDESC_DM.prototype.FromBytes = function(bytes) {
  for (var i = 0; i < 16 && i < bytes.length; i++) {
    this.data[i] = bytes[i];
  }
  // No swap needed - DM files are already big-endian
};

// Accessor methods using bit fields (DM format)
LEVELDESC_DM.prototype.LastColumn = function() {
  return (this.readBE16(8) >> 6) & 0x1F;
};

LEVELDESC_DM.prototype.LastRow = function() {
  return (this.readBE16(8) >> 11) & 0x1F;
};

LEVELDESC_DM.prototype.Level = function() {
  return this.readBE16(8) & 0x3F;
};

LEVELDESC_DM.prototype.NumWallDecoration = function() {
  return this.readBE16(10) & 0x0F;
};

LEVELDESC_DM.prototype.NumRandomWallDecoration = function() {
  return (this.readBE16(10) >> 4) & 0x0F;
};

LEVELDESC_DM.prototype.NumFloorDecorations = function() {
  return (this.readBE16(10) >> 8) & 0x0F;
};

LEVELDESC_DM.prototype.NumRandomFloorDecorations = function() {
  return (this.readBE16(10) >> 12) & 0x0F;
};

LEVELDESC_DM.prototype.NumDoorDecorations = function() {
  return this.readBE16(12) & 0x0F;
};

LEVELDESC_DM.prototype.numMonsterType = function() {
  return (this.readBE16(12) >> 4) & 0x0F;
};

LEVELDESC_DM.prototype.experienceMultiplier = function() {
  return (this.readBE16(12) >> 12) & 0x0F;
};

LEVELDESC_DM.prototype.backgroundGraphicSet = function() {
  return this.readBE16(14) & 0x0F;
};

LEVELDESC_DM.prototype.wallGraphicSet = function() {
  return (this.readBE16(14) >> 4) & 0x0F;
};

LEVELDESC_DM.prototype.Door1Type = function() {
  return (this.readBE16(14) >> 8) & 0x0F;
};

LEVELDESC_DM.prototype.Door2Type = function() {
  return (this.readBE16(14) >> 12) & 0x0F;
};

// ========================================
// ReadDatabases_DM - DM specific dungeon.dat parsing
// ========================================

CSB.ReadDatabases_DM = function(dungeonData) {
  console.log('ReadDatabases_DM: Parsing DM dungeon.dat, size=' + (dungeonData ? dungeonData.length : 0));

  if (!CSB.d) {
    CSB.d = {};
  }

  if (!dungeonData || dungeonData.length < 44) {
    console.error('ReadDatabases_DM: Invalid or too small dungeon.dat');
    return false;
  }

  // Ensure dungeonData is a Uint8Array
  if (!(dungeonData instanceof Uint8Array)) {
    if (dungeonData.buffer) {
      dungeonData = new Uint8Array(dungeonData.buffer);
    } else {
      dungeonData = new Uint8Array(dungeonData);
    }
  }

  var offset = 0;
  var CheckSum = 0;

  // Read DUNGEONDATINDEX (44 bytes) - DM format (big-endian)
  CSB.d.dungeonDatIndex = new DUNGEONDATINDEX_DM();
  var ddiBytes = dungeonData.subarray(offset, offset + 44);
  CSB.d.dungeonDatIndex.FromBytes(ddiBytes);
  offset += 44;

  var numLevel = CSB.d.dungeonDatIndex.NumLevel();
  var sentinel = CSB.d.dungeonDatIndex.Sentinel();

  console.log('ReadDatabases_DM: sentinel=' + sentinel + ', numLevel=' + numLevel);

  // Validate Dungeon ID (Sentinel field)
  if (sentinel !== 99) {
    console.error('ReadDatabases_DM: Invalid Dungeon ID: ' + sentinel + ', expected 99 (DM)');
    return false;
  }
  console.log('ReadDatabases_DM: Dungeon Master format detected');

  // Set starting party position
  CSB.d.partyX = CSB.d.dungeonDatIndex.StartingPartyX();
  CSB.d.partyY = CSB.d.dungeonDatIndex.StartingPartyY();
  CSB.d.partyFacing = CSB.d.dungeonDatIndex.StartingPartyFacing();
  CSB.d.partyLevel = 0;
  console.log('ReadDatabases_DM: Starting party at (' + CSB.d.partyX + ',' + CSB.d.partyY + ') facing=' + CSB.d.partyFacing);

  // Allocate and read level descriptors (16 bytes each) - DM format (big-endian)
  CSB.d.pLevelDescriptors = new Array(numLevel);
  for (var i = 0; i < numLevel; i++) {
    CSB.d.pLevelDescriptors[i] = new LEVELDESC_DM();
    var ldBytes = dungeonData.subarray(offset, offset + 16);
    CSB.d.pLevelDescriptors[i].FromBytes(ldBytes);
    offset += 16;

    console.log('ReadDatabases_DM: Level ' + i + ' - LastColumn=' + CSB.d.pLevelDescriptors[i].LastColumn() +
              ', LastRow=' + CSB.d.pLevelDescriptors[i].LastRow() +
              ', Level=' + CSB.d.pLevelDescriptors[i].Level());
  }

  // Read object level index (2 bytes per level) - DM format (big-endian)
  var objectLevelIndexSize = numLevel * 2;
  CSB.d.objectLevelIndex = new Uint16Array(dungeonData.subarray(offset, offset + objectLevelIndexSize));
  offset += objectLevelIndexSize;

  // Swap object level index from big-endian to little-endian
  for (var i = 0; i < numLevel; i++) {
    CSB.d.objectLevelIndex[i] = swap16(CSB.d.objectLevelIndex[i]);
  }

  // Read object list index
  var numColumnPointers = CSB.d.dungeonDatIndex.DBSize(0);
  var objectListIndexSize = numColumnPointers * 2;
  CSB.d.objectListIndex = new Uint16Array(dungeonData.subarray(offset, offset + objectListIndexSize));
  offset += objectListIndexSize;

  // Swap object list index
  for (var i = 0; i < numColumnPointers; i++) {
    CSB.d.objectListIndex[i] = swap16(CSB.d.objectListIndex[i]);
  }

  // Read object list
  var objectListLength = CSB.d.dungeonDatIndex.ObjectListLength();
  var objectListSize = objectListLength * 2;
  CSB.d.objectList = new Uint16Array(dungeonData.subarray(offset, offset + objectListSize));
  offset += objectListSize;

  // Swap object list
  for (var i = 0; i < objectListLength; i++) {
    CSB.d.objectList[i] = swap16(CSB.d.objectList[i]);
  }

  // Read text array (direct format for DM)
  var numWordsInTextArray = CSB.d.dungeonDatIndex.NumWordsInTextArray();
  var textArraySize = numWordsInTextArray * 2;
  CSB.d.indirectTextIndex = null;
  CSB.d.compressedText = null;

  CSB.d.compressedText = new Uint16Array(dungeonData.subarray(offset, offset + textArraySize));
  offset += textArraySize;

  // Swap text (big-endian to little-endian)
  for (var i = 0; i < numWordsInTextArray; i++) {
    CSB.d.compressedText[i] = swap16(CSB.d.compressedText[i]);
  }

  // Read 16 database blocks
  for (var dbNum = 0; dbNum < 16; dbNum++) {
    var dbSize = CSB.d.dungeonDatIndex.DBSize(dbNum);
    console.log('ReadDatabases_DM: DBSize(' + dbNum + ') = ' + dbSize);
    if (dbSize === 0) continue;

    var dbEntrySize = DM_GetDBEntrySize(dbNum);
    var dbTotalSize = dbSize * dbEntrySize;

    console.log('ReadDatabases_DM: Reading DB' + dbNum + ': ' + dbSize + ' entries × ' + dbEntrySize + ' bytes = ' + dbTotalSize + ' bytes');

    var dbData = dungeonData.subarray(offset, offset + dbTotalSize);
    offset += dbTotalSize;

    // Store in appropriate database array
    DM_StoreDatabase(dbNum, dbData, dbSize);
  }

  // Read cell flag array
  var cellflagArraySize = CSB.d.dungeonDatIndex.LegacyCellFlagArraySize();
  console.log('ReadDatabases_DM: cellflagArraySize=' + cellflagArraySize + ', offset=' + offset + ', remaining=' + (dungeonData.length - offset));

  if (cellflagArraySize > (dungeonData.length - offset)) {
    cellflagArraySize = dungeonData.length - offset;
    console.warn('ReadDatabases_DM: Adjusted cellflagArraySize to ' + cellflagArraySize);
  }

  CSB.d.cellFlagArray = new Uint8Array(dungeonData.subarray(offset, offset + cellflagArraySize));
  console.log('ReadDatabases_DM: cellFlagArray created, size=' + CSB.d.cellFlagArray.length);
  offset += cellflagArraySize;

  // Build 3D cell flag pointer array: d.pppdPointer10450[level][column]
  // This follows C++ implementation using pointer arithmetic
  // pppd[0] = cellFlagArray (start of level 0)
  // pppd[1] = pppd[0] + pppd[0][0] (start of level 1)
  // Each level's first column contains level info (numRows bytes)
  CSB.d.pppdPointer10450 = new Array(numLevel);
  console.log('ReadDatabases_DM: Creating pppdPointer10450 for ' + numLevel + ' levels');

  if (numLevel === 0) {
    console.error('ReadDatabases_DM: numLevel is 0!');
    return false;
  }

  // Level 0 starts at beginning of cellFlagArray
  // Subsequent levels start after previous level's data
  CSB.d.pppdPointer10450[0] = CSB.d.cellFlagArray;

  for (var level = 1; level < numLevel; level++) {
    var prevLd = CSB.d.pLevelDescriptors[level - 1];
    var prevNumRows = prevLd.LastRow() + 1;
    var prevNumColumns = prevLd.LastColumn() + 1;
    var prevCellCount = prevNumRows * prevNumColumns;

    // pppd[level] = pppd[level-1] + pppd[level-1][0]
    // This adds previous level's pointer plus size of first column (which has prevNumRows bytes)
    CSB.d.pppdPointer10450[level] = new Uint8Array(
      CSB.d.pppdPointer10450[level - 1].byteLength + prevNumRows
    );

    // Copy previous data and append first column data
    for (var i = 0; i < CSB.d.pppdPointer10450[level - 1].byteLength; i++) {
      CSB.d.pppdPointer10450[level][i] = CSB.d.pppdPointer10450[level - 1][i];
    }

    // Append first column data (which is the column header for the new level)
    var columnDataOffset = CSB.d.pppdPointer10450[level - 1].byteLength;
    var ld = CSB.d.pLevelDescriptors[level];
    var numColumns = ld.LastColumn() + 1;
    var numRows = ld.LastRow() + 1;

    console.log('ReadDatabases_DM: Level ' + level + ' - ' + numColumns + ' columns x ' + numRows + ' rows, offset=' + columnDataOffset);

    // Build column pointers for this level
    CSB.d.pppdPointer10450[level] = new Array(numColumns + 1);

    // First column starts at offset within this level's data
    var colOffset = 0;
    CSB.d.pppdPointer10450[level][0] = CSB.d.pppdPointer10450[level].subarray(colOffset, colOffset + numRows);

    // Build remaining column pointers
    colOffset += numRows;
    for (var col = 1; col <= numColumns; col++) {
      CSB.d.pppdPointer10450[level][col] = CSB.d.pppdPointer10450[level].subarray(colOffset, colOffset + numRows);
      colOffset += numRows;
    }

    console.log('ReadDatabases_DM: Level ' + level + ' - completed ' + (numColumns + 1) + ' columns');
  }

  console.log('ReadDatabases_DM: Total data size for all levels=' + CSB.d.pppdPointer10450[numLevel - 1].byteLength);
  console.log('ReadDatabases_DM: cellFlagArray size=' + CSB.d.cellFlagArray.length);

  var cellOffset = 0;

  for (var level = 0; level < numLevel; level++) {
    var ld = CSB.d.pLevelDescriptors[level];

    if (!ld) {
      console.error('ReadDatabases_DM: Level descriptor ' + level + ' is null');
      continue;
    }

    var numColumns = ld.LastColumn() + 1;
    var numRows = ld.LastRow() + 1;

    CSB.d.pppdPointer10450[level] = new Array(numColumns + 1);
    console.log('ReadDatabases_DM: Level ' + level + ' - ' + numColumns + ' columns x ' + numRows + ' rows');

    // Calculate cell offset for this level
    // Use cumulative method: each level starts after previous level's cells
    if (level === 0) {
      cellOffset = 0; // First level starts at beginning of cellFlagArray
      console.log('ReadDatabases_DM: Level 0 cellOffset=' + cellOffset);
    } else {
      var prevLd = CSB.d.pLevelDescriptors[level - 1];
      var prevNumColumns = prevLd.LastColumn() + 1;
      var prevNumRows = prevLd.LastRow() + 1;
      var prevCellCount = prevNumColumns * prevNumRows;
      cellOffset += prevCellCount;
      console.log('ReadDatabases_DM: Level ' + level + ' cellOffset=' + cellOffset + ' (prev cells=' + prevCellCount + ')');
    }

    // Set first column pointer
    if (cellOffset + numRows > CSB.d.cellFlagArray.length) {
      console.error('ReadDatabases_DM: subarray would exceed cellFlagArray for level ' + level);
      continue;
    }
    var columnPtr = CSB.d.cellFlagArray.subarray(cellOffset, cellOffset + numRows);
    CSB.d.pppdPointer10450[level][0] = columnPtr;

    // Build remaining column pointers
    var currentPtr = columnPtr;
    for (var col = 1; col <= numColumns; col++) {
      var prevRowCount = numRows;
      if (level > 0 && CSB.d.pLevelDescriptors[level - 1]) {
        prevRowCount = CSB.d.pLevelDescriptors[level - 1].LastRow() + 1;
      }
      currentPtr = currentPtr.subarray(prevRowCount);
      CSB.d.pppdPointer10450[level][col] = currentPtr;
      numRows = ld.LastRow() + 1;
    }

    console.log('ReadDatabases_DM: Level ' + level + ' - completed ' + (numColumns + 1) + ' columns');
  }

  console.log('ReadDatabases_DM: Complete, offset=' + offset + ', file size=' + dungeonData.length);

  return true;
};

// Get database entry size for each database type (DM format)
function DM_GetDBEntrySize(dbNum) {
  var sizes = [
    20,  // DB0 - DOOR
    6,   // DB1 - TELEPORTER
    6,   // DB2 - TEXT/SCROLL
    8,   // DB3 - ACTUATOR
    18,  // DB4 - MONSTER
    4,   // DB5 - WEAPON
    4,   // DB6 - CLOTHING
    8,   // DB7 - SCROLL
    4,   // DB8 - POTION
    8,   // DB9 - CHEST
    4,   // DB10 - MISC
    256, // DB11 - EXPOOL
    4,   // DB12 - UNKNOWN
    4,   // DB13 - UNKNOWN
    8,   // DB14 - MISSILE
    4    // DB15 - CLOUD
  ];
  return sizes[dbNum] || 4;
}

// Store database data in CSB.d structure (DM format)
function DM_StoreDatabase(dbNum, data, size) {
  if (!CSB.d) {
    CSB.d = {};
  }

  // Ensure db object exists
  if (!CSB.db) {
    CSB.db = new DATABASES();
  }

  var numEntries = size / DM_GetDBEntrySize(dbNum);
  CSB.db.Allocate(dbNum, numEntries);

  var destArray = CSB.db.m_Address[dbNum];
  if (!destArray) {
    console.error('DM_StoreDatabase: Failed to allocate DB' + dbNum);
    return;
  }

  // Copy data to database array
  for (var i = 0; i < size; i++) {
    destArray[i] = data[i];
  }

  // Swap database words (big-endian to little-endian)
  DM_SwapDatabase(dbNum, destArray, size);

  console.log('DM_StoreDatabase: Stored DB' + dbNum + ' (' + numEntries + ' entries, ' + size + ' bytes)');
}

// Swap database words from big-endian to little-endian
function DM_SwapDatabase(dbNum, data, size) {
  var entrySize = DM_GetDBEntrySize(dbNum);
  var numEntries = size / entrySize;

  for (var i = 0; i < numEntries; i++) {
    var offset = i * entrySize;

    // Swap all 16-bit words in the entry
    for (var j = 0; j < entrySize - 1; j += 2) {
      var temp = data[offset + j];
      data[offset + j] = data[offset + j + 1];
      data[offset + j + 1] = temp;
    }
  }
}

console.log('DungeonDatParser_DM.js: LOADED - DM (Dungeon Master) specific dungeon.dat parser');
