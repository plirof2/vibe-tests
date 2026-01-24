// DungeonDatParser.js - Full implementation of dungeon.dat parsing
// Based on SaveGame.cpp:ReadDatabases() (lines 2558-2950)
// ES5 Conversion

var CSB = CSB || {};

// ========================================
// Data Structures from CSB.h
// ========================================

// DUNGEONDATINDEX - 44-byte index structure
// CSB.h:2124-2149
// Now uses Uint8Array buffer internally (following DBCOMMON pattern)
function DUNGEONDATINDEX() {
  this.data = new Uint8Array(44);  // 44-byte buffer
}

// Helper to read 16-bit LE value from data buffer
DUNGEONDATINDEX.prototype.readLE16 = function(offset) {
  return this.data[offset] | (this.data[offset + 1] << 8);
};

// Helper to write 16-bit value to data buffer
DUNGEONDATINDEX.prototype.writeLE16 = function(offset, value) {
  this.data[offset] = value & 0xFF;
  this.data[offset + 1] = (value >> 8) & 0xFF;
};

// Accessor methods
DUNGEONDATINDEX.prototype.NumLevel = function() {
  return (this.readLE16(4) >> 8) & 0xFF;
};

DUNGEONDATINDEX.prototype.Sentinel = function() {
  return this.readLE16(0);
};

DUNGEONDATINDEX.prototype.DBSize = function(dbNum, size) {
  // Getter: DBSize(dbNum) - returns the size
  // Setter: DBSize(dbNum, size) - sets the size
  if (size === undefined) {
    return this.readLE16(12 + dbNum * 2);
  } else {
    this.writeLE16(12 + dbNum * 2, size);
  }
};

DUNGEONDATINDEX.prototype.LegacyCellFlagArraySize = function() {
  return this.readLE16(2);
};

DUNGEONDATINDEX.prototype.SetLegacyCellFlagArraySize = function(n) {
  this.writeLE16(2, n);
};

DUNGEONDATINDEX.prototype.NumWordsInTextArray = function() {
  return this.readLE16(6);
};

DUNGEONDATINDEX.prototype.SetNumWordsInTextArray = function(n) {
  this.writeLE16(6, n);
};

DUNGEONDATINDEX.prototype.StartingPartyX = function() {
  return this.readLE16(8) & 0x1F;
};

DUNGEONDATINDEX.prototype.StartingPartyY = function() {
  return (this.readLE16(8) >> 5) & 0x1F;
};

DUNGEONDATINDEX.prototype.StartingPartyFacing = function() {
  return (this.readLE16(8) >> 10) & 0x03;
};

DUNGEONDATINDEX.prototype.ObjectListLength = function() {
  return this.readLE16(10);
};

DUNGEONDATINDEX.prototype.SetObjectListLength = function(v) {
  this.writeLE16(10, v);
};

// Byte-swap all words (for big-endian files)
DUNGEONDATINDEX.prototype.Swap = function() {
  // Swap ALL words at byte offsets: 0, 2, 4, 6, 8, 10, 12-43
  // Based on C++ DUNGEONDATINDEX::Swap() from data.cpp:1778-1791
  for (var i = 0; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};

// FromBytes - Initialize from byte array
DUNGEONDATINDEX.prototype.FromBytes = function(bytes) {
  console.log('DUNGEONDATINDEX.FromBytes: Loading ' + bytes.length + ' bytes');
  for (var i = 0; i < 44 && i < bytes.length; i++) {
    this.data[i] = bytes[i];
  }
  this.Swap();
  console.log('DUNGEONDATINDEX.FromBytes: After swap - NumLevel=' + this.NumLevel() + ', Sentinel=' + this.Sentinel() + ', LegacyCellFlagArraySize=' + this.LegacyCellFlagArraySize());
  console.log('DUNGEONDATINDEX.FromBytes: DBSize array: [' + 
    this.DBSize(0) + ',' + this.DBSize(1) + ',' + this.DBSize(2) + ',' + this.DBSize(3) + ',' + 
    this.DBSize(4) + ',' + this.DBSize(5) + ',' + this.DBSize(6) + ',' + this.DBSize(7) + ',...]');
};

// LEVELDESC - 16-byte level descriptor
// CSB.h:2151-2198
// Now uses Uint8Array buffer internally (following DBCOMMON pattern)
function LEVELDESC() {
  this.data = new Uint8Array(16);  // 16-byte buffer
}

// Helper to read 16-bit LE value from data buffer
LEVELDESC.prototype.readLE16 = function(offset) {
  return this.data[offset] | (this.data[offset + 1] << 8);
};

// FromBytes - Initialize from byte array
LEVELDESC.prototype.FromBytes = function(bytes) {
  for (var i = 0; i < 16 && i < bytes.length; i++) {
    this.data[i] = bytes[i];
  }
  this.Swap();
};

// Swap - Byte-swap specific words (for big-endian files)
LEVELDESC.prototype.Swap = function() {
  var temp = new Uint8Array(16);
  temp.set(this.data);
  
  // Swap only words at byte offsets: 0, 8, 10, 12, 14
  // Based on C++ swapLevelDescriptors() from SaveGame.cpp:619-630
  var swapOffsets = [0, 8, 10, 12, 14];
  for (var i = 0; i < swapOffsets.length; i++) {
    var offset = swapOffsets[i];
    var low = temp[offset];
    var high = temp[offset + 1];
    this.data[offset] = high;
    this.data[offset + 1] = low;
  }
};

// Accessor methods using bit fields
LEVELDESC.prototype.LastColumn = function() {
  return (this.readLE16(8) >> 6) & 0x1F;
};

LEVELDESC.prototype.LastRow = function() {
  return (this.readLE16(8) >> 11) & 0x1F;
};

LEVELDESC.prototype.Level = function() {
  return this.readLE16(8) & 0x3F;
};

LEVELDESC.prototype.NumWallDecoration = function() {
  return this.readLE16(10) & 0x0F;
};

LEVELDESC.prototype.NumRandomWallDecoration = function() {
  return (this.readLE16(10) >> 4) & 0x0F;
};

LEVELDESC.prototype.NumFloorDecorations = function() {
  return (this.readLE16(10) >> 8) & 0x0F;
};

LEVELDESC.prototype.NumRandomFloorDecorations = function() {
  return (this.readLE16(10) >> 12) & 0x0F;
};

LEVELDESC.prototype.NumDoorDecorations = function() {
  return this.readLE16(12) & 0x0F;
};

LEVELDESC.prototype.numMonsterType = function() {
  return (this.readLE16(12) >> 4) & 0x0F;
};

LEVELDESC.prototype.experienceMultiplier = function() {
  return (this.readLE16(12) >> 12) & 0x0F;
};

LEVELDESC.prototype.backgroundGraphicSet = function() {
  return this.readLE16(14) & 0x0F;
};

LEVELDESC.prototype.wallGraphicSet = function() {
  return (this.readLE16(14) >> 4) & 0x0F;
};

LEVELDESC.prototype.Door1Type = function() {
  return (this.readLE16(14) >> 8) & 0x0F;
};

LEVELDESC.prototype.Door2Type = function() {
  return (this.readLE16(14) >> 12) & 0x0F;
};

// CELLFLAG - Single byte cell flag type
// CSBTypes.h:187
// Just a typedef, so we use Uint8Array directly

// ========================================
// Helper Functions
// ========================================

// Little-endian word swap (for big-endian files)
function LE16(word) {
  return ((word & 0xFF) << 8) | ((word >> 8) & 0xFF);
}

// Little-endian long swap
function LE32(long) {
  return ((long & 0xFF) << 24) |
         ((long >> 8 & 0xFF) << 16) |
         ((long >> 16 & 0xFF) << 8) |
         ((long >> 24) & 0xFF);
}

// Swap level descriptors array
// SaveGame.cpp:619-630
// Note: With the new TypedArray-based LEVELDESC, FromBytes() already calls Swap()
// So this function is now a no-op but kept for compatibility
function swapLevelDescriptors(numLevel) {
  if (!CSB.d || !CSB.d.pLevelDescriptors) {
    return;
  }

  // Data is already swapped by LEVELDESC.FromBytes()
  // This function kept for API compatibility
}

// ========================================
// Core Parsing Functions
// ========================================

// CSB compressed format sentinel value
CSB.CSB_SENTINEL = 33028; // 0x8104
CSB.CSB_SENTINEL_LE = 1153; // 0x0481

// Read databases from dungeon.dat file
// SaveGame.cpp:2558-2950, TAG01e552
// Handles both standard and CSB compressed formats
CSB.ReadDatabases = function(dungeonData) {
  console.log('ReadDatabases: Parsing dungeon.dat, size=' + (dungeonData ? dungeonData.length : 0));

  // Ensure CSB.d exists
  if (!CSB.d) {
    console.error('ReadDatabases: CSB.d is null');
    return false;
  }

  // Validate dungeonData
  if (!dungeonData || dungeonData.length < 44) {
    console.error('ReadDatabases: Invalid or too small dungeon.dat, length=' + (dungeonData ? dungeonData.length : 0));
    return false;
  }

  // Ensure dungeonData is a Uint8Array
  if (!(dungeonData instanceof Uint8Array)) {
    console.warn('ReadDatabases: Converting dungeonData to Uint8Array, type=' + typeof dungeonData);
    if (typeof dungeonData === 'string') {
      dungeonData = new Uint8Array(dungeonData.split('').map(function(c) {
        return c.charCodeAt(0);
      }));
    } else if (dungeonData.buffer) {
      dungeonData = new Uint8Array(dungeonData.buffer);
    } else {
      dungeonData = new Uint8Array(dungeonData);
      if (!dungeonData) {
        console.error('ReadDatabases: Failed to convert dungeonData to Uint8Array');
        return false;
      }
    }
  }

  // Check for CSB compressed format
  // CSB format: After optional Extended Features, bytes 0-1 = 0x8104 (33028)
  // This indicates the file is compressed and needs ExpandData decompression
  // C++ Reference: SaveGame.cpp:2583-2607
  if (offset + 8 <= dungeonData.length) {
    var sentByte0 = dungeonData[offset];
    var sentByte1 = dungeonData[offset + 1];
    var sentinelLE = sentByte0 | (sentByte1 << 8); // Little-endian read
    var sentinelBE = (sentByte0 << 8) | sentByte1; // Big-endian read
    
    console.log('ReadDatabases: Sentinel check (offset=' + offset + ') - bytes[0:2]=' + sentByte0.toString(16) + ' ' + sentByte1.toString(16));
    console.log('ReadDatabases: Sentinel values - LE=' + sentinelLE + ', BE=' + sentinelBE);
    
    // Check for CSB compressed format (sentinel = 33028 = 0x8104)
    // The file is big-endian, so check BE value
    if (sentinelBE === CSB.CSB_SENTINEL) {
      console.log('ReadDatabases: Detected CSB compressed format, decompressing...');
      
      // C++ uses LE16(wordGear(LOCAL_20)) which is big-endian read
      // Then uses LE32(LoadLong(LOCAL_20+2)) for size
      // LoadLong reads as: ui16 at addr | (ui16 at addr+2) << 16
      // For big-endian file: bytes at offset+2, offset+3, offset+4, offset+5
      // But LoadLong interprets them as LE16 followed by LE16
      
      // For this file: bytes 2-5 = 00 00 0a 3e (big-endian)
      // LoadLong interprets as: 0x0000 | (0x3e0a << 16) = 0x0000 | 0x3e0a0000 = 0x3e0a0000 (WRONG!)
      // But that's wrong - we need the actual decoded size
      
      // The correct approach for big-endian files:
      // Read dstSize as big-endian from bytes 2-5
      var dstSize = (dungeonData[offset + 2] << 24) |
                    (dungeonData[offset + 3] << 16) |
                    (dungeonData[offset + 4] << 8) |
                    (dungeonData[offset + 5]);
      
      // For csb_dungeon.dat: bytes 2-5 = 00 00 0a 3e (big-endian)
      // Big-endian read: 0x00000a3e = 2622 bytes (COMPRESSED data size)
      
      // According to C++ SaveGame.cpp:2594-2606:
      // - Bytes 0-1: Sentinel (0x8104)
      // - Bytes 2-5: dstSize (uncompressed data size in bytes, big-endian)
      // - Bytes 6-19: 14 bytes of lookup tables
      // - Bytes 20+: Compressed data
      // ExpandData reads ALL data (header + compressed) and decompresses
      
      // C++ reads: totalFileSize - 8 bytes (minus initial sentinel+size)
      // For csb_dungeon.dat: 2098 - 8 = 2090 bytes to pass to ExpandData
      // This includes: 20-byte header + compressed data + 4 bytes additional data
      
      console.log('ReadDatabases: CSB compressed - fileSize=' + dungeonData.length + 
                  ', offset=' + offset + 
                  ', dstSize=' + dstSize + 
                  ', remainingBytes=' + (dungeonData.length - offset));
      
      // C++ passes entire file (minus first 8 bytes) to ExpandData
      // This includes: 20-byte lookup tables + all compressed data + any footer
      var totalInputSize = dungeonData.length - offset; // All remaining data
      
      // Allocate destination buffer
      // dstSize tells us how much data to decompress
      var decompressedData = new Uint8Array(dstSize + 1000); // Add some buffer space
      
      // Decompress using ExpandData
      if (typeof CSB.ExpandData !== 'function') {
        console.error('ReadDatabases: CSB.ExpandData not available - make sure ExpandData.js is loaded');
        return false;
      }
      
      // C++ passes ALL remaining data (fileSize - 8 bytes) to ExpandData
      // This includes: 20-byte header + compressed data + any footer
      var inputData = dungeonData.subarray(offset, offset + totalInputSize);
      console.log('ReadDatabases: ExpandData input size=' + inputData.length + ', dst buffer size=' + decompressedData.length);
      
      var actualDecoded = CSB.ExpandData(inputData, decompressedData, decompressedData.length);
      
      // Trim to actual decoded size
      decompressedData = decompressedData.subarray(0, actualDecoded);
      
      console.log('ReadDatabases: Decompression complete, actual size=' + decompressedData.length);
      
      // Parse the decompressed data
      return CSB.ReadDatabases(decompressedData);
    }
  }

  // Standard format - parse directly
  console.log('ReadDatabases: Using standard format');

  var CheckSum = 0;
  var offset = 0;
  CSB.d.inStreamBuffered = 0; // Read from file directly

  // Check for Extended Features (optional block at beginning)
  var ExtendedFeaturesSize = 0;
  if (CSB.d.gameState !== CSB.GAMESTATE_ResumeSavedGame) {
    // Read extended features if present
    ExtendedFeaturesSize = ReadExtendedFeatures(dungeonData, offset);
    if (ExtendedFeaturesSize > 0) {
      offset += ExtendedFeaturesSize;
      console.log('ReadDatabases: Extended features size=' + ExtendedFeaturesSize);
    }
  }

  // Allocate and read DUNGEONDATINDEX (44 bytes)
  CSB.d.dungeonDatIndex = new DUNGEONDATINDEX();
  var ddiBytes = dungeonData.subarray(offset, offset + 44);
  CSB.d.dungeonDatIndex.FromBytes(ddiBytes);
  offset += 44;
  CheckSum = AddToChecksum(ddiBytes, CheckSum, 44);

  var numLevel = CSB.d.dungeonDatIndex.NumLevel();
  var sentinel = CSB.d.dungeonDatIndex.Sentinel();
  console.log('ReadDatabases: sentinel=' + sentinel + ', numLevel=' + numLevel);
  
  // Validate Dungeon ID (Sentinel field)
  // 8 = CSB Prison (DUNGEON.DAT)
  // 13 = CSB Main dungeon (MINI.DAT)
  // 99 = Dungeon Master
  // DAT_CSB_specs.md:16-18, DAT_DM_specs.md:19
  if (sentinel !== 8 && sentinel !== 13 && sentinel !== 99) {
    console.error('ReadDatabases: Invalid Dungeon ID: ' + sentinel + ', expected 8 (CSB Prison), 13 (CSB Main), or 99 (DM)');
    return false;
  }
  console.log('ReadDatabases: Dungeon ID validated - ' + (sentinel === 8 ? 'CSB Prison' : (sentinel === 13 ? 'CSB Main' : 'Dungeon Master')));

  // Set starting party position from DUNGEONDATINDEX
  if (CSB.d.gameState !== CSB.GAMESTATE_ResumeSavedGame) {
    CSB.d.partyX = CSB.d.dungeonDatIndex.StartingPartyX();
    CSB.d.partyY = CSB.d.dungeonDatIndex.StartingPartyY();
    CSB.d.partyFacing = CSB.d.dungeonDatIndex.StartingPartyFacing();
    CSB.d.partyLevel = 0;
    console.log('ReadDatabases: Starting party at (' + CSB.d.partyX + ',' + CSB.d.partyY + ') facing=' + CSB.d.partyFacing);
  }

  // Allocate and read level descriptors (16 bytes each)
  CSB.d.pLevelDescriptors = new Array(numLevel);
  for (var i = 0; i < numLevel; i++) {
    CSB.d.pLevelDescriptors[i] = new LEVELDESC();
    var ldBytes = dungeonData.subarray(offset, offset + 16);
    CSB.d.pLevelDescriptors[i].FromBytes(ldBytes);
    offset += 16;
    CheckSum = AddToChecksum(ldBytes, CheckSum, 16);
  }
  swapLevelDescriptors(numLevel);

  // Read object level index (2 bytes per level)
  var objectLevelIndexSize = numLevel * 2;
  CSB.d.objectLevelIndex = new Uint16Array(dungeonData.subarray(offset, offset + objectLevelIndexSize));
  offset += objectLevelIndexSize;
  CheckSum = AddToChecksum(CSB.d.objectLevelIndex, CheckSum, objectLevelIndexSize);

  // Swap object level index
  for (var i = 0; i < numLevel; i++) {
    CSB.d.objectLevelIndex[i] = LE16(CSB.d.objectLevelIndex[i]);
  }

  // Read object list index
  var numColumnPointers = CSB.d.dungeonDatIndex.DBSize(0);
  var objectListIndexSize = numColumnPointers * 2;
  CSB.d.objectListIndex = new Uint16Array(dungeonData.subarray(offset, offset + objectListIndexSize));
  offset += objectListIndexSize;
  CheckSum = AddToChecksum(CSB.d.objectListIndex, CheckSum, objectListIndexSize);

  // Swap object list index
  for (var i = 0; i < numColumnPointers; i++) {
    CSB.d.objectListIndex[i] = LE16(CSB.d.objectListIndex[i]);
  }

  // Read object list
  var objectListLength = CSB.d.dungeonDatIndex.ObjectListLength();
  var objectListSize = objectListLength * 2;
  CSB.d.objectList = new Uint16Array(dungeonData.subarray(offset, offset + objectListSize));
  offset += objectListSize;
  CheckSum = AddToChecksum(CSB.d.objectList, CheckSum, objectListSize);

  // Swap object list
  for (var i = 0; i < objectListLength; i++) {
    CSB.d.objectList[i] = LE16(CSB.d.objectList[i]);
  }

  // Read text array (direct or indirect)
  var numWordsInTextArray = CSB.d.dungeonDatIndex.NumWordsInTextArray();
  var textArraySize = numWordsInTextArray * 2;
  CSB.d.indirectTextIndex = null;
  CSB.d.compressedText = null;

  if (CSB.d.IndirectText) {
    // Indirect text - read index array
    CSB.d.indirectTextIndex = new Uint32Array(dungeonData.subarray(offset, offset + textArraySize * 2));
    offset += textArraySize * 2;
    CheckSum = AddToChecksum(CSB.d.indirectTextIndex, CheckSum, textArraySize * 2);

    // Swap indirect text index
    for (var i = 0; i < numWordsInTextArray; i++) {
      CSB.d.indirectTextIndex[i] = LE32(CSB.d.indirectTextIndex[i]);
    }

    // Read compressed text size and data
    CSB.d.sizeOfCompressedText = dungeonData[offset] | (dungeonData[offset + 1] << 8) |
                                    (dungeonData[offset + 2] << 16) | (dungeonData[offset + 3] << 24);
    offset += 4;
    var compressedTextSize = CSB.d.sizeOfCompressedText * 2;
    CSB.d.compressedText = new Uint16Array(dungeonData.subarray(offset, offset + compressedTextSize));
    offset += compressedTextSize;
    CheckSum = AddToChecksum(CSB.d.compressedText, CheckSum, compressedTextSize);

    // Swap compressed text
    for (var i = 0; i < CSB.d.sizeOfCompressedText; i++) {
      CSB.d.compressedText[i] = LE16(CSB.d.compressedText[i]);
    }
  } else {
    // Direct text
    CSB.d.compressedText = new Uint16Array(dungeonData.subarray(offset, offset + textArraySize));
    offset += textArraySize;
    CheckSum = AddToChecksum(CSB.d.compressedText, CheckSum, textArraySize);

    // Swap direct text
    for (var i = 0; i < numWordsInTextArray; i++) {
      CSB.d.compressedText[i] = LE16(CSB.d.compressedText[i]);
    }
  }

  // Read 16 database blocks
  for (var dbNum = 0; dbNum < 16; dbNum++) {
    var dbSize = CSB.d.dungeonDatIndex.DBSize(dbNum);
    console.log('ReadDatabases: DBSize(' + dbNum + ') = ' + dbSize);
    if (dbSize === 0) continue;

    var dbEntrySize = GetDBEntrySize(dbNum);
    var dbTotalSize = dbSize * dbEntrySize;

    console.log('ReadDatabases: Reading DB' + dbNum + ': ' + dbSize + ' entries × ' + dbEntrySize + ' bytes = ' + dbTotalSize + ' bytes');

    var dbData = dungeonData.subarray(offset, offset + dbTotalSize);
    offset += dbTotalSize;
    CheckSum = AddToChecksum(dbData, CheckSum, dbTotalSize);

    // Store in appropriate database array
    StoreDatabase(dbNum, dbData, dbSize);
  }

  // Read cell flag array
  var cellflagArraySize = CSB.d.dungeonDatIndex.LegacyCellFlagArraySize();
  console.log('ReadDatabases: cellflagArraySize=' + cellflagArraySize + ', offset=' + offset + ', dungeonData.length=' + dungeonData.length);
  
  // Validate cellflagArraySize - it must be reasonable
  // For CSB: typical size is 4096-65536 bytes (16 levels × 16 columns × 16 rows × variable)
  // Minimum valid size: at least enough for one cell per level × column × row
  var minCellSize = 64; // Absolute minimum
  var maxCellSize = dungeonData.length; // Can't be larger than file
  
  if (cellflagArraySize === 0) {
    console.error('ReadDatabases: cellflagArraySize is 0 - file may be corrupted or invalid format');
    // Try to calculate a reasonable fallback size
    var calculatedSize = 0;
    if (CSB.d.pLevelDescriptors && numLevel > 0) {
      for (var lv = 0; lv < numLevel; lv++) {
        var ld = CSB.d.pLevelDescriptors[lv];
        if (ld) {
          var cols = ld.LastColumn() + 1;
          var rows = ld.LastRow() + 1;
          calculatedSize += cols * rows;
        }
      }
      console.log('ReadDatabases: Calculated fallback cellflagArraySize=' + calculatedSize);
      if (calculatedSize > 0 && calculatedSize < maxCellSize) {
        cellflagArraySize = calculatedSize;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
  
  // Sanity check: cellflagArraySize must not exceed remaining file data
  var remainingData = dungeonData.length - offset;
  if (cellflagArraySize > remainingData) {
    console.error('ReadDatabases: cellflagArraySize (' + cellflagArraySize + ') exceeds remaining file data (' + remainingData + ')');
    console.error('ReadDatabases: This indicates the dungeon.dat file is truncated or invalid');
    console.error('ReadDatabases: Expected file size: at least ' + (offset + cellflagArraySize) + ' bytes');
    
    // Try to use remaining data as fallback (may be incomplete but better than failing)
    if (remainingData > minCellSize) {
      console.warn('ReadDatabases: Using remaining ' + remainingData + ' bytes as cellflagArraySize (file may be truncated)');
      cellflagArraySize = remainingData;
    } else {
      return false;
    }
  }
  
  CSB.d.cellFlagArray = new Uint8Array(dungeonData.subarray(offset, offset + cellflagArraySize));
  console.log('ReadDatabases: cellFlagArray created, size=' + CSB.d.cellFlagArray.length);
  offset += cellflagArraySize;
  CheckSum = AddToChecksum(CSB.d.cellFlagArray, CheckSum, cellflagArraySize);

    // Build 3D cell flag pointer array: d.pppdPointer10450[level][column]
    // This follows the C++ ReadDatabases implementation (lines 2888-2941)
    // Uses cellOffset from each level descriptor to properly calculate pointers

    // Safety check for cellFlagArray
    if (!CSB.d.cellFlagArray || CSB.d.cellFlagArray.length === 0) {
      console.error('ReadDatabases: cellFlagArray not initialized, cannot create pppdPointer10450');
      return false;
    }

    CSB.d.pppdPointer10450 = new Array(numLevel);
    console.log('ReadDatabases: Creating pppdPointer10450 for ' + numLevel + ' levels, cellFlagArray.length=' + CSB.d.cellFlagArray.length);
    if (numLevel === 0) {
      console.error('ReadDatabases: numLevel is 0 - dungeon.dat has no levels!');
      return false;
    }
    var cellOffset = 0;
  
    for (var level = 0; level < numLevel; level++) {
      var ld = CSB.d.pLevelDescriptors[level];

      // Safety check for level descriptor
      if (!ld) {
        console.error('ReadDatabases: Level descriptor ' + level + ' is null/undefined');
        continue;
      }

      var numColumns = ld.LastColumn() + 1;
      var numRows = ld.LastRow() + 1;

      CSB.d.pppdPointer10450[level] = new Array(numColumns + 1); // +1 for end pointer
      console.log('ReadDatabases: Level ' + level + ' - ' + numColumns + ' columns x ' + numRows + ' rows');

      // Calculate cell offset for this level
      if (level === 0) {
        cellOffset = ld.readLE16(0); // cellOffset is at offset 0 in the 16-byte structure
        console.log('ReadDatabases: Level 0 cellOffset=' + cellOffset);
      } else {
        var prevLd = CSB.d.pLevelDescriptors[level - 1];
        var prevCellOffset = prevLd.readLE16(0);
        var currCellOffset = ld.readLE16(0);
        cellOffset += (currCellOffset - prevCellOffset) & 0xFFFF;
        console.log('ReadDatabases: Level ' + level + ' cellOffset=' + cellOffset);
      }

      // Set first column pointer to cell offset position
      if (cellOffset + numRows > CSB.d.cellFlagArray.length) {
        console.error('ReadDatabases: subarray would exceed cellFlagArray for level ' + level + ', offset=' + cellOffset + ', numRows=' + numRows + ', cellFlagArray.length=' + CSB.d.cellFlagArray.length);
        continue;
      }
      var columnPtr = CSB.d.cellFlagArray.subarray(cellOffset, cellOffset + numRows);
      CSB.d.pppdPointer10450[level][0] = columnPtr;
      console.log('ReadDatabases: Level ' + level + ', column 0 - subarray(' + cellOffset + ',' + (cellOffset + numRows) + ') length=' + columnPtr.length);

      // Build remaining column pointers using row counts from level descriptor
      var currentPtr = columnPtr;
      for (var col = 1; col <= numColumns; col++) {
        var prevRowCount = numRows;
        if (level > 0) {
          var prevLd = CSB.d.pLevelDescriptors[level - 1];
          if (!prevLd) {
            console.warn('ReadDatabases: prevLd for level ' + (level-1) + ' is null');
            prevRowCount = numRows;
          } else {
            prevRowCount = prevLd.LastRow() + 1;
          }
        }
        currentPtr = currentPtr.subarray(prevRowCount);
        CSB.d.pppdPointer10450[level][col] = currentPtr;
        numRows = ld.LastRow() + 1; // Update for next iteration
      }
      console.log('ReadDatabases: Level ' + level + ' - completed ' + (numColumns+1) + ' columns');
    }

  console.log('ReadDatabases: Complete, offset=' + offset + ', file size=' + dungeonData.length);
  console.log('ReadDatabases: pppdPointer10450.length=' + CSB.d.pppdPointer10450.length);

  // Verify pppdPointer10450 was actually created
  if (!CSB.d.pppdPointer10450 || CSB.d.pppdPointer10450.length === 0) {
    console.error('ReadDatabases: pppdPointer10450 was not created properly!');
    return false;
  }

  if (CSB.d.pppdPointer10450[0]) {
    console.log('ReadDatabases: pppdPointer10450[0].length=' + CSB.d.pppdPointer10450[0].length);
    console.log('ReadDatabases: pppdPointer10450[0][0].length=' + CSB.d.pppdPointer10450[0][0].length);
  } else {
    console.warn('ReadDatabases: pppdPointer10450[0] is undefined - may cause issues');
  }

  // Load door characteristics and other game tables from graphics.dat
  // This matches C++ flow where ReadTablesFromGraphicsFile() is called
  // after reading dungeon structures (SaveGame.cpp:2558-10702)
  if (typeof CSB.ReadTablesFromGraphicsFile === 'function') {
    console.log('ReadDatabases: Loading game tables from graphics.dat...');
    CSB.ReadTablesFromGraphicsFile();
    console.log('ReadDatabases: Game tables loaded. DoorCharacteristics:', 
      CSB.d.DoorCharacteristics ? 'exists with values [' + Array.prototype.join.call(CSB.d.DoorCharacteristics, ',') + ']' : 'MISSING');
    
    // Load critical graphics items (fonts, escape tables) that may not be loaded by ReadTablesFromGraphicsFile
    if (typeof CSB.LoadCriticalGraphicsItems === 'function') {
      console.log('ReadDatabases: Loading critical graphics items (fonts, escape tables)...');
      CSB.LoadCriticalGraphicsItems();
      console.log('ReadDatabases: Critical graphics items loaded');
    }
  } else {
    console.error('ReadDatabases: ReadTablesFromGraphicsFile not available - DoorCharacteristics will not be initialized');
  }

  return true;
};

// Read extended features block (optional)
// Returns size of block (0 if not present)
function ReadExtendedFeatures(dungeonData, offset) {
  if (offset + 20 > dungeonData.length) {
    return 0;
  }

  // Check for sentinel " Extended Features "
  var sentinel = '';
  for (var i = 0; i < 20; i++) {
    sentinel += String.fromCharCode(dungeonData[offset + i]);
  }

  if (sentinel !== ' Extended Features ') {
    console.log('ReadExtendedFeatures: No extended features found');
    return 0;
  }

  console.log('ReadExtendedFeatures: Found extended features block');

  // Read data map length and checksums
  var dataMapLength = dungeonData[offset + 20] | (dungeonData[offset + 21] << 8) |
                       (dungeonData[offset + 22] << 16) | (dungeonData[offset + 23] << 24);
  var dataTypeMapChecksum = dungeonData[offset + 24] | (dungeonData[offset + 25] << 8) |
                         (dungeonData[offset + 26] << 16) | (dungeonData[offset + 27] << 24);
  var dataIndexMapChecksum = dungeonData[offset + 28] | (dungeonData[offset + 29] << 8) |
                          (dungeonData[offset + 30] << 16) | (dungeonData[offset + 31] << 24);

  // Read feature flags
  var flags = dungeonData[offset + 37];
  CSB.d.IndirectText = (flags & 0x08) !== 0;
  CSB.d.BigActuators = (flags & 0x80) !== 0;

  console.log('ReadExtendedFeatures: IndirectText=' + CSB.d.IndirectText + ', BigActuators=' + CSB.d.BigActuators);

  return 512; // Extended features block is always 512 bytes
}

// Fetch data bytes from array with checksum accumulation
// SaveGame.cpp style
function FetchDataBytes(dungeonData, offset, dest, CheckSum, size) {
  if (offset + size > dungeonData.length) {
    return offset;
  }

  // Ensure dungeonData is a Uint8Array
  if (typeof dungeonData === 'string') {
    console.log('FetchDataBytes: Converting string to Uint8Array');
    dungeonData = new Uint8Array(dungeonData.split('').map(function(c) {
      return c.charCodeAt(0);
    }));
  } else if (!(dungeonData instanceof Uint8Array)) {
    console.error('FetchDataBytes: dungeonData is not Uint8Array, type=' + typeof dungeonData);
    // Try to convert
    dungeonData = new Uint8Array(dungeonData);
  }

  // Check if destination is null
  if (dest === null) {
    console.warn('FetchDataBytes: dest is null, skipping copy');
    var data = dungeonData.subarray(offset, offset + size);
    CheckSum = AddToChecksum(data, CheckSum, size);
    return offset + size;
  }

  var data = dungeonData.subarray(offset, offset + size);

  // Copy to destination
  if (dest instanceof Array) {
    for (var i = 0; i < size; i++) {
      dest[i] = data[i];
    }
  } else if (dest.buffer) {
    // TypedArray
    for (var i = 0; i < size; i++) {
      dest[i] = data[i];
    }
  }

  // Add to checksum
  CheckSum = AddToChecksum(data, CheckSum, size);

  return offset + size;
}

// Calculate checksum for data block
function CalculateChecksum(data, initSum, size) {
  var result = initSum || 0;
  for (var i = 0; i < size; i++) {
    result = (result + data[i]) & 0xFFFF;
  }
  return result;
}

// Add data to checksum
function AddToChecksum(data, checksum, size) {
  var result = checksum || 0;
  for (var i = 0; i < size; i++) {
    result = (result + data[i]) & 0xFFFF;
  }
  return result;
}

// Get database entry size for each database type
function GetDBEntrySize(dbNum) {
  // Based on Data.h database definitions
  var sizes = [
    26,  // DB0 - text
    8,   // DB1 - teleporter
    8,   // DB2 - text
    10,  // DB3 - actuator
    26,  // DB4 - monster
    8,   // DB5 - weapon
    4,   // DB6 - clothing
    4,   // DB7 - scroll
    4,   // DB8 - misc
    2,   // DB9 - ?
    4,   // DB10 - misc2
    2,   // DB11 - ?
    2,   // DB12 - ?
    2,   // DB13 - ?
    4,   // DB14 - ?
    2     // DB15 - ?
  ];
  return sizes[dbNum] || 4;
}

// Store database data in DATABASES class (db object)
function StoreDatabase(dbNum, data, size) {
  if (!CSB.db) {
    console.error('StoreDatabase: CSB.db not initialized');
    return;
  }

  // Allocate and copy database data
  var numEntries = size / dbEntrySize(dbNum);
  CSB.db.Allocate(dbNum, numEntries);

  var destArray = CSB.db.m_Address[dbNum];
  if (!destArray) {
    console.error('StoreDatabase: Failed to allocate DB' + dbNum);
    return;
  }

  // Copy data to database array
  for (var i = 0; i < size; i++) {
    destArray[i] = data[i];
  }

  // Swap database words
  CSB.db.swap(dbNum);

  console.log('StoreDatabase: Stored DB' + dbNum + ' (' + numEntries + ' entries, ' + size + ' bytes)');
}

// ========================================
// Level Loading Functions
// ========================================

// Load a specific level
// CSBCode.cpp:5756-5778, TAG00a9d4
CSB.LoadLevel = function(newLevel) {
  console.log('LoadLevel: newLevel=' + newLevel);
  
  if (!CSB.d || !CSB.d.dungeonDatIndex) {
    console.error('LoadLevel: Database not loaded');
    return false;
  }

  // Ensure required arrays are initialized
  if (!CSB.d.DoorCharacteristics) {
    CSB.d.DoorCharacteristics = new Uint16Array(4);
    console.warn('LoadLevel: DoorCharacteristics was not initialized, creating default');
  }
  if (!CSB.d.DoorTOC) {
    CSB.d.DoorTOC = new Uint16Array(2);
    console.warn('LoadLevel: DoorTOC was not initialized, creating default');
  }
  if (!CSB.d.pppdPointer10450) {
    console.error('LoadLevel: pppdPointer10450 not initialized');
    return false;
  }

  var oldLevel = CSB.d.LoadedLevel;

  if (newLevel >= CSB.d.dungeonDatIndex.NumLevel()) {
    console.error('LoadLevel: Illegal dungeon level ' + newLevel + ', max=' + CSB.d.dungeonDatIndex.NumLevel());
    return false;
  }

  if (oldLevel !== newLevel) {
    CSB.d.LoadedLevel = newLevel;

    // Set level cell flags
    if (!CSB.d.pLevelDescriptors || !CSB.d.pLevelDescriptors[newLevel]) {
      console.error('LoadLevel: Level descriptor not available for level ' + newLevel);
      return false;
    }
    CSB.d.pCurLevelDesc = CSB.d.pLevelDescriptors[newLevel];

    // Safety check before assigning LevelCellFlags
    if (!CSB.d.pppdPointer10450 || !CSB.d.pppdPointer10450[newLevel]) {
      console.error('LoadLevel: pppdPointer10450[' + newLevel + '] not initialized');
      return false;
    }

    CSB.d.LevelCellFlags = CSB.d.pppdPointer10450[newLevel];

    // Set level dimensions
    CSB.d.width = CSB.d.pCurLevelDesc.LastColumn() + 1;
    CSB.d.height = CSB.d.pCurLevelDesc.LastRow() + 1;

    // Set door characteristics
    var door1Type = CSB.d.pCurLevelDesc.Door1Type();
    CSB.d.DoorTOC[0] = CSB.d.DoorCharacteristics[door1Type];
    var door2Type = CSB.d.pCurLevelDesc.Door2Type();
    CSB.d.DoorTOC[1] = CSB.d.DoorCharacteristics[door2Type];

    // Set object index for this level
    var objectIdx = CSB.d.objectLevelIndex[newLevel];
    CSB.d.pCurrentLevelObjectIndex = new Uint16Array(CSB.d.objectListIndex.subarray(objectIdx));

    console.log('LoadLevel: Loaded level ' + newLevel + ', width=' + CSB.d.width + ', height=' + CSB.d.height);
  }

  return true;
};

// Set party to specific level
// CSBCode.cpp:5781-5802, TAG00aa9c
CSB.SetPartyLevel = function(level) {
  console.log('SetPartyLevel: level=' + level);
  
  if (!CSB.LoadLevel(level)) {
    console.error('SetPartyLevel: LoadLevel failed');
    return false;
  }

  // Ensure decoration TOCs are initialized
  if (!CSB.d.WallDecorationTOC) CSB.d.WallDecorationTOC = new Uint8Array(16);
  if (!CSB.d.FloorDecorationTOC) CSB.d.FloorDecorationTOC = new Int8Array(16);
  if (!CSB.d.DoorDecorationTOC) CSB.d.DoorDecorationTOC = new Int8Array(18);

  CSB.d.partyLevel = level;

  // Calculate end of cell flags - LevelCellFlags[width-1] is a subarray, +height gives subarray at end
  if (CSB.d.LevelCellFlags && CSB.d.LevelCellFlags[CSB.d.width - 1]) {
    CSB.d.EndOfCELLFLAGS = CSB.d.LevelCellFlags[CSB.d.width - 1].subarray(CSB.d.height);
  } else {
    console.error('SetPartyLevel: LevelCellFlags not properly initialized');
    return false;
  }

  // Copy decoration TOCs
  CSB.d.NumWallDecoration = CSB.d.pCurLevelDesc.NumWallDecoration();
  var monsterCount = CSB.d.pCurLevelDesc.numMonsterType();

  // Copy wall decorations from end of cell flags
  var wallDecorOffset = monsterCount;
  for (var i = 0; i < CSB.d.NumWallDecoration; i++) {
    CSB.d.WallDecorationTOC[i] = CSB.d.EndOfCELLFLAGS[wallDecorOffset + i];
  }
  CSB.d.WallDecorationTOC[CSB.d.NumWallDecoration] = 0; // Far Text decoration

  // Copy floor decorations
  var floorDecorOffset = wallDecorOffset + CSB.d.NumWallDecoration;
  for (var i = 0; i < CSB.d.pCurLevelDesc.NumFloorDecorations(); i++) {
    CSB.d.FloorDecorationTOC[i] = CSB.d.EndOfCELLFLAGS[floorDecorOffset + i];
  }

  // Copy door decorations
  var doorDecorOffset = floorDecorOffset + CSB.d.pCurLevelDesc.NumFloorDecorations();
  for (var i = 0; i < CSB.d.pCurLevelDesc.NumDoorDecorations(); i++) {
    CSB.d.DoorDecorationTOC[i] = CSB.d.EndOfCELLFLAGS[doorDecorOffset + i];
  }

  console.log('SetPartyLevel: Party on level ' + level + ', X=' + CSB.d.partyX + ', Y=' + CSB.d.partyY);

  return true;
};

// Get cell flags at specific position
CSB.GetCellFlags = function(x, y) {
  if (!CSB.d || !CSB.d.LevelCellFlags) {
    return 0;
  }

  if (x < 0 || x >= CSB.d.width || y < 0 || y >= CSB.d.height) {
    return 0;
  }

  return CSB.d.LevelCellFlags[x][y];
};

// ========================================
// GetCellFlagsAddress - Returns pointer to cell flags at location
// Ported from SmartDiscard.cpp:360-368
// ========================================

CSB.GetCellFlagsAddress = function(level, x, y) {
  if (!CSB.d || !CSB.d.pppdPointer10450) {
    return null;
  }
  
  if (level < 0 || level >= CSB.d.pppdPointer10450.length) {
    return null;
  }
  
  if (!CSB.d.pppdPointer10450[level]) {
    return null;
  }
  
  if (x < 0 || x >= CSB.d.pppdPointer10450[level].length) {
    return null;
  }
  
  if (!CSB.d.pppdPointer10450[level][x]) {
    return null;
  }
  
  if (y < 0 || y >= CSB.d.pppdPointer10450[level][x].length) {
    return null;
  }
  
  return CSB.d.pppdPointer10450[level][x][y];
};

// Overload for LOCATIONREL-style objects
CSB.GetCellFlagsAddressLocr = function(locr) {
  if (!locr || locr.l === undefined) {
    return null;
  }
  return CSB.GetCellFlagsAddress(locr.l, locr.x, locr.y);
};

// ========================================
// GetCellflagRelative - Get cell flags at relative position
// Ported from CSBCode.cpp:4660-4673
// ========================================

CSB.GetCellflagRelative = function(facing, stepsForward, stepsRight, x, y) {
  var newX = x;
  var newY = y;
  
  // Calculate relative position
  switch (facing) {
    case 0: // North
      newY -= stepsForward;
      newX += stepsRight;
      break;
    case 1: // East
      newX += stepsForward;
      newY += stepsRight;
      break;
    case 2: // South
      newY += stepsForward;
      newX -= stepsRight;
      break;
    case 3: // West
      newX -= stepsForward;
      newY -= stepsRight;
      break;
  }
  
  var cellFlags = CSB.GetCellFlags(newX, newY);
  return cellFlags & 0xff;
};

// ========================================
// GetCelltypeRelative - Get room type at relative position
// Ported from CSBCode.cpp:4675-4694
// ========================================

CSB.GetCelltypeRelative = function(facing, stepsForward, stepsRight, x, y) {
  var cellFlags = CSB.GetCellflagRelative(facing, stepsForward, stepsRight, x, y);
  return (cellFlags >> 5) & 7;
};

// ========================================
// IncrementLevel - Navigate between levels with coordinate translation
// Ported from CSBCode.cpp:4700-4751
// ========================================

CSB.IncrementLevel = function(level, delta, mapX, mapY) {
  if (!CSB.d || !CSB.d.dungeonDatIndex || !CSB.d.pLevelDescriptors) {
    return -1;
  }
  
  if (CSB.d.partyLevel === 255) {
    return -1;
  }
  
  var pldA3 = CSB.d.pLevelDescriptors[level];
  if (!pldA3) {
    return -1;
  }
  
  var offsetX = pldA3.offsetX !== undefined ? pldA3.offsetX : 0;
  var offsetY = pldA3.offsetY !== undefined ? pldA3.offsetY : 0;
  
  var absX = offsetX + mapX;
  var absY = offsetY + mapY;
  var newLevel = pldA3.Level() + delta;
  
  // Search for new level among level descriptors
  var numLevel = CSB.d.dungeonDatIndex.NumLevel();
  for (var LOCAL_2 = 0; LOCAL_2 < numLevel; LOCAL_2++) {
    var currPld = CSB.d.pLevelDescriptors[LOCAL_2];
    if (!currPld) continue;
    
    if (currPld.Level() === newLevel) {
      var currOffsetX = currPld.offsetX !== undefined ? currPld.offsetX : 0;
      var currOffsetY = currPld.offsetY !== undefined ? currPld.offsetY : 0;
      
      // Check if absolute coordinates fall within new level bounds
      if (absX >= currOffsetX) {
        var lastColumn = currPld.LastColumn();
        var LOCAL_12 = currOffsetX + lastColumn;
        if (absX <= LOCAL_12) {
          if (absY >= currOffsetY) {
            var lastRow = currPld.LastRow();
            LOCAL_12 = currOffsetY + lastRow;
            if (absY <= LOCAL_12) {
              // Found matching level - update map coordinates
              mapY = absY - currOffsetY;
              mapX = absX - currOffsetX;
              return LOCAL_2;
            }
          }
        }
      }
    }
  }
  
  return -1;
};

// ========================================
// ExitStairsDirection - Determine direction when exiting stairs
// Ported from CSBCode.cpp
// ========================================

CSB.ExitStairsDirection = function(x, y, level) {
  if (!CSB.d || !CSB.d.pLevelDescriptors) {
    return 0;
  }
  
  var pld = CSB.d.pLevelDescriptors[level];
  if (!pld) {
    return 0;
  }
  
  // Determine which edge of the level this position is on
  var lastColumn = pld.LastColumn();
  var lastRow = pld.LastRow();
  var offsetX = pld.offsetX !== undefined ? pld.offsetX : 0;
  var offsetY = pld.offsetY !== undefined ? pld.offsetY : 0;
  
  var absX = offsetX + x;
  var absY = offsetY + y;
  
  // Check if at east edge
  if (absX === offsetX + lastColumn) {
    return 1; // East
  }
  // Check if at west edge
  if (absX === offsetX) {
    return 3; // West
  }
  // Check if at south edge
  if (absY === offsetY + lastRow) {
    return 2; // South
  }
  // Check if at north edge
  if (absY === offsetY) {
    return 0; // North
  }
  
  return 0; // Default to North
};

// ========================================
// FindFirstObject - Find first object at location
// Ported from SmartDiscard.cpp:371-391
// ========================================

CSB.FindFirstObject = function(level, x, y) {
  if (!CSB.d || !CSB.d.dungeonDatIndex) {
    return CSB.RNeof;
  }
  
  if (x < 0 || y < 0) {
    return CSB.RNeof;
  }
  
  var pld = CSB.d.pLevelDescriptors[level];
  if (!pld) {
    return CSB.RNeof;
  }
  
  if (x > pld.LastColumn() || y > pld.LastRow()) {
    return CSB.RNeof;
  }
  
  // Check for objects at this cell
  var pCF = CSB.d.pppdPointer10450[level][x];
  if (!pCF) {
    return CSB.RNeof;
  }
  
  if ((pCF[y] & 16) === 0) {
    return CSB.RNeof; // Nothing here!
  }
  
  // Calculate object list index
  var levIndex = CSB.d.objectLevelIndex[level];
  var index = CSB.d.objectListIndex[levIndex + x];
  
  // Count objects in previous rows
  for (var i = 0; i < y; i++) {
    if ((pCF[i] & 16) !== 0) {
      index++;
    }
  }
  
  if (index >= CSB.d.objectList.length) {
    return CSB.RNeof;
  }
  
  return CSB.d.objectList[index];
};

// ========================================
// SearchForObject - Search for object by RN
// Ported from SmartDiscard.cpp:393-405
// ========================================

CSB.SearchForObject = function(objID) {
  if (!CSB.d || !CSB.d.objectList) {
    return null;
  }
  
  var len = CSB.d.dungeonDatIndex ? CSB.d.dungeonDatIndex.ObjectListLength() : CSB.d.objectList.length;
  
  for (var i = 0; i < len; i++) {
    if (CSB.d.objectList[i] === objID) {
      // Found - create search packet
      var srchPkt = {
        level: 0,
        x: 0,
        y: 0,
        found: true,
        index: i
      };
      return srchPkt;
    }
  }
  
  return null;
};

// ========================================
// LOCATIONREL helper - Location relative structure
// ========================================

function LOCATIONREL() {
  this.l = 0;
  this.x = 0;
  this.y = 0;
}

CSB.LOCATIONREL = LOCATIONREL;

console.log('DungeonDatParser.js loaded - Full dungeon.dat parsing implementation');
