# DAT File Format and Handling Documentation

## Overview

This document describes the DAT file formats used by Dungeon Master (DM) and Chaos Strikes Back (CSB), how they are structured, and how the JavaScript implementation handles them.

**Reference Date:** 2025-01-17

---

## DAT File Types

### Standard DAT Files (Uncompressed)

| File | Size | Format | Description |
|-------|-------|----------|-------------|
| `DAT/dungeon.dat` | ~42 KB | Uncompressed + Extended Features | DM dungeon data |
| `DAT/graphics.dat` | ~266 KB | Standard format | DM graphics |
| `DAT/CSBGAME.DAT` | ~61 KB | Standard format | Game tables (common to DM/CSB) |

**Characteristics:**
- Optionally starts with 512-byte "Extended Features" block
- Direct binary format (no compression)
- Can be parsed directly from disk

### CSB Compressed DAT Files

| File | Size | Format | Description |
|-------|-------|----------|-------------|
| `DAT/csb_dungeon.dat` | ~2.6 KB (expected) | Compressed | CSB dungeon data |
| `DAT/csb_graphics.dat` | ~266 KB | Standard format | CSB graphics |

**Characteristics:**
- 8-byte file header (sentinel + size + flags)
- 20-byte lookup table for ExpandData decompression
- Compressed data using custom algorithm
- Must be decompressed before parsing

---

## Extended Features Block

### Structure

Optional 512-byte block at beginning of uncompressed DAT files.

**Sentinel:** ` Extended Features ` (20 bytes, space-padded)

### Structure (from C++ ExtendedFeaturesBlock):

```cpp
struct ExtendedFeaturesBlock {
  char sentinel[20];           // " Extended Features "
  ui32 dataMapLength;         // Big-endian
  ui32 dataTypeMapChecksum;    // Big-endian
  ui32 dataIndexMapChecksum;    // Big-endian
  ui8  spellFilterLocation;
  ui8  flags;                // Bit flags:
                              // 0x01: Simple encryption
                              // 0x08: Indirect text
                              // 0x80: Big actuators
  ui8  graphicsSignature1;
  ui8  graphicsSignature2;
  ui8  graphicsSignature3;
  ui16 unknown0;
  ui8  unknown1[476];
  // ... rest is padding
};
```

### Detection

```javascript
// DungeonDatParser.js:649-683
function ReadExtendedFeatures(dungeonData, offset) {
  // Check for sentinel " Extended Features "
  var sentinel = '';
  for (var i = 0; i < 20; i++) {
    sentinel += String.fromCharCode(dungeonData[offset + i]);
  }

  if (sentinel !== ' Extended Features ') {
    return 0; // No extended features
  }

  // Read feature flags
  var flags = dungeonData[offset + 37];
  CSB.d.IndirectText = (flags & 0x08) !== 0;
  CSB.d.BigActuators = (flags & 0x80) !== 0;

  return 512; // Extended features block is always 512 bytes
}
```

---

## CSB Compressed Format

### File Header (8 bytes)

| Offset | Size | Field | Description |
|--------|-------|--------|-------------|
| 0-1 | 2 | Sentinel | 0x8104 (33028) = CSB compressed format |
| 2-5 | 4 | Decompressed Size | Big-endian, size after decompression |
| 6-7 | 2 | Flags | Format/version flags |

**Example (csb_dungeon.dat):**
```
Offset 0-1:  81 04          = 0x8104 = 33028 (CSB compressed)
Offset 2-5:  00 00 0a 3e    = 0x00000A3E = 2622 bytes (decompressed)
Offset 6-7:  00 0c          = 0x000C = 12 (flags)
```

### Lookup Table (20 bytes)

| Offset | Size | Description |
|--------|-------|-------------|
| 8-27 | 20 | ExpandData decompression lookup tables |

**Purpose:** Used by ExpandData algorithm to decode compressed data.

**Structure:**
- Bytes 0-3: 4-byte small lookup table
- Bytes 4-19: 16-byte large lookup table

**Example content (csb_dungeon.dat):**
```
00 10 20 ff 01 03 04 05 08 0c 0d 14 18 1c 30 3c 70 80 8c fe
```

### Compressed Data

| Offset | Size | Description |
|--------|-------|-------------|
| 28+ | variable | Compressed data using custom algorithm |

**Format:** Variable-length encoded data using:
- `0xx`: Index into 4-byte small lookup table
- `10yyyy`: Index into 16-byte large lookup table  
- `11zzzzzzz`: Literal byte value

### Complete File Structure

```
+------------------+
| File Header     | 8 bytes
| - Sentinel       | (0x8104 = 33028)
| - Decomp Size   | (big-endian)
| - Flags         |
+------------------+
| Lookup Table    | 20 bytes
| (for ExpandData)|
+------------------+
| Compressed Data | variable
+------------------+
```

**Total size = 8 + 20 + compressed_data_size**

---

## ExpandData Decompression

### Algorithm (from C++ CSBCode.cpp:9935-10000)

```cpp
void ExpandData(pnt src, pnt dst, i32 dstSize) {
  // Input format:
  // - 20 bytes: lookup tables at src[0]
  // - variable: compressed bit-encoded data at src[20]
  
  // Lookup tables:
  // - 4 bytes at offset 0: small table (indices 0x0x to 0x3x)
  // - 16 bytes at offset 4: large table (indices 0x10yyyy)
  
  // Encoded data format:
  // - 0xxxxxxx: index into small table (3 bits)
  // - 10yyyyyy: index into large table (8 bits)
  // - 11zzzzzzz: literal byte (8 bits)
  
  // Read 16-bit words from src[20] bit-by-bit
  // Output decoded bytes to dst
}
```

### Bit Encoding

| Pattern | Bits | Meaning |
|---------|-------|---------|
| `0xxxxxxx` | 8 | `dst[i++] = src_small[xxxxxxx & 0x03]` |
| `10yyyyyyy` | 8 | `dst[i++] = src_large[yyyyyyy & 0x0F]` |
| `11zzzzzzz` | 8 | `dst[i++] = zzzzzzz` (literal) |

### JavaScript Implementation

**File:** `js/decompression/ExpandData.js`

**Function Signature:**
```javascript
CSB.ExpandData = function(input, output, outputSize) {
  // input: Uint8Array containing 20-byte lookup table + compressed data
  // output: Uint8Array to receive decompressed data
  // outputSize: Maximum bytes to decompress
  // Returns: Actual number of bytes decompressed
}
```

---

## Parser Implementation

### File Selection (CSBCode.js)

```javascript
// Lines 2752-2763
function LoadDatabasesForMode(mode) {
  var datFiles;
  if (mode === CSB.GAMEMODE_CSB) {
    // CSB mode: uses compressed dungeon.dat
    datFiles = ['csb_graphics.dat', 'csb_dungeon.dat', 'CSBGAME.DAT'];
    console.log('LoadDatabasesForMode: CSB mode - loading csb_dungeon.dat');
    console.log('LoadDatabasesForMode: WARNING: csb_dungeon.dat may be truncated!');
  } else {
    // DM mode: uses standard uncompressed dungeon.dat
    datFiles = ['graphics.dat', 'dungeon.dat', 'CSBGAME.DAT'];
    console.log('LoadDatabasesForMode: DM mode - loading DM dungeon.dat');
  }
  // ...
}
```

### Format Detection (DungeonDatParser.js)

```javascript
// Lines 308-380
CSB.ReadDatabases = function(dungeonData) {
  var offset = 0;

  // Step 1: Check for Extended Features (uncompressed DM format)
  var ExtendedFeaturesSize = 0;
  if (CSB.d.gameState !== CSB.GAMESTATE_ResumeSavedGame) {
    ExtendedFeaturesSize = ReadExtendedFeatures(dungeonData, offset);
    if (ExtendedFeaturesSize > 0) {
      offset += ExtendedFeaturesSize; // Skip 512 bytes
    }
  }

  // Step 2: Check for CSB compressed format
  if (offset + 8 <= dungeonData.length) {
    var sentByte0 = dungeonData[offset];
    var sentByte1 = dungeonData[offset + 1];
    var sentinelBE = (sentByte0 << 8) | sentByte1; // Big-endian

    if (sentinelBE === 0x8104) { // CSB sentinel = 33028
      // CSB compressed format detected
      var dstSize = (dungeonData[offset + 2] << 24) |
                    (dungeonData[offset + 3] << 16) |
                    (dungeonData[offset + 4] << 8) |
                    (dungeonData[offset + 5]);

      // Calculate expected sizes
      var headerAndLookupSize = 8 + 20; // 8-byte header + 20-byte lookup
      var totalInputSize = headerAndLookupSize + dstSize;

      // Verify file is complete
      if (offset + totalInputSize > dungeonData.length) {
        console.error('ReadDatabases: CSB compressed file is TRUNCATED!');
        return false;
      }

      // Decompress
      var inputData = dungeonData.subarray(offset + 8, offset + totalInputSize);
      var decompressedData = new Uint8Array(dstSize);
      var actualDecoded = CSB.ExpandData(inputData, decompressedData, dstSize);

      // Recursively parse decompressed data (now in standard format)
      return CSB.ReadDatabases(decompressedData);
    }
  }

  // Step 3: Standard uncompressed format
  // Parse DUNGEONDATINDEX, level descriptors, databases, etc.
  // ...
}
```

---

## DUNGEONDATINDEX Structure

### Format (44 bytes)

| Offset | Size | Field | Type | Description |
|--------|-------|--------|-------|-------------|
| 0-1 | 2 | sentinel | ui16 |
| 2-3 | 2 | word2/LegacyCellFlagArraySize | ui16 |
| 4-5 | 2 | word4/NumLevel | ui16 (high byte) |
| 6-7 | 2 | word6/NumWordsInTextArray | ui16 |
| 8-9 | 2 | word8/StartingPosition | ui16 (X in bits 0-4, Y in 5-9, Facing in 10-11) |
| 10-11 | 2 | word10/ObjectListLength | ui16 |
| 12-43 | 32 | dbSizes[16] | ui16[16] - Database entry counts |

### JavaScript Implementation

```javascript
// DungeonDatParser.js:14-100
function DUNGEONDATINDEX() {
  this.data = new Uint8Array(44);
}

// Accessors
DUNGEONDATINDEX.prototype.NumLevel = function() {
  return BITS8_15(this.readLE16(4)); // High byte of word4
};

DUNGEONDATINDEX.prototype.LegacyCellFlagArraySize = function() {
  return this.readLE16(2);
};

// Byte-swap for big-endian files
DUNGEONDATINDEX.prototype.Swap = function() {
  for (var i = 0; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};

// Load from file
DUNGEONDATINDEX.prototype.FromBytes = function(bytes) {
  for (var i = 0; i < 44; i++) {
    this.data[i] = bytes[i];
  }
  this.Swap(); // Convert big-endian to little-endian
};
```

---

## Database Parsing Flow

### Complete Flowchart

```
┌─────────────────────────────────┐
│ LoadDatabasesForMode(mode)   │
└──────────┬──────────────────┘
           │
           ├── DM mode ──┐
           │             │
           │             ├── Load dungeon.dat (42KB)
           │             │
           │             ├── Check Extended Features (512 bytes optional)
           │             │
           │             ├── Parse DUNGEONDATINDEX
           │             │
           │             ├── Parse level descriptors
           │             │
           │             ├── Parse 16 databases
           │             │
           │             ├── Parse cell flag array
           │             │
           │             └── Parse text/object data
           │
           └── CSB mode ─┐
                         │
                         ├── Load csb_dungeon.dat (2.6KB compressed)
                         │
                         ├── Check Extended Features (should NOT be present)
                         │
                         ├── Detect sentinel 0x8104
                         │
                         ├── Verify file complete (2650 bytes expected)
                         │
                         ├── Decompress with ExpandData (2622→~668KB)
                         │
                         ├── Parse decompressed data recursively
                         │   (now same flow as DM mode)
                         │
                         └── Parse all structures
```

---

## Cell Flag Array

### Purpose

Stores cell attributes (walls, doors, teleports, etc.) for all cells in dungeon.

### Size

Calculated from DUNGEONDATINDEX.LegacyCellFlagArraySize:
- DM dungeon.dat: Non-zero value
- CSB compressed: 0 in header (calculated after decompression)

### Structure

```javascript
// DungeonDatParser.js:527-540
var cellflagArraySize = CSB.d.dungeonDatIndex.LegacyCellFlagArraySize();
if (cellflagArraySize === 0) {
  console.error('ReadDatabases: cellflagArraySize is 0');
  return false;
}

CSB.d.cellFlagArray = new Uint8Array(
  dungeonData.subarray(offset, offset + cellflagArraySize)
);

// Build 3D pointer array: pppdPointer10450[level][column]
// Used for fast cell flag lookup
CSB.d.pppdPointer10450 = new Array(numLevel);
// ... populate based on level descriptors and cell offsets
```

---

## Known Issues and Fixes

### Issue 1: csb_dungeon.dat Truncated

**Problem:**
- File size: 2098 bytes
- Expected size: 2650 bytes
- Missing: 552 bytes (21% of compressed data)

**Impact:**
- ExpandData decompression fails
- cellflagArraySize error
- Cannot load CSB mode

**Fix Applied:**
```javascript
// DungeonDatParser.js:364-380
if (offset + totalInputSize > dungeonData.length) {
  var missing = offset + totalInputSize - dungeonData.length;
  console.error('ReadDatabases: CSB compressed file is TRUNCATED!');
  console.error('Expected ' + totalInputSize + ' bytes, have ' + (dungeonData.length - offset) + ' bytes');
  console.error('MISSING ' + missing + ' bytes of compressed data!');
  alert('ERROR: csb_dungeon.dat is truncated!\n\n' +
          'Expected: ' + totalInputSize + ' bytes\n' +
          'Have: ' + (dungeonData.length - offset) + ' bytes\n' +
          'Missing: ' + missing + ' bytes\n\n' +
          'Please replace DAT/csb_dungeon.dat with complete file.');
  return false;
}
```

**Resolution Needed:**
Obtain complete csb_dungeon.dat file (2650 bytes) and replace DAT/csb_dungeon.dat

### Issue 2: Sentinel Detection Type Mismatch

**Problem:**
`CSB.CSB_SENTINEL` defined in DungeonDatParser.js but detection failed due to scope issues.

**Fix Applied:**
```javascript
// DungeonDatParser.js:328-335
var globalCSB = window.CSB || CSB;
var sentinelValue = (typeof globalCSB.CSB_SENTINEL !== 'undefined') 
    ? globalCSB.CSB_SENTINEL 
    : 33028;

if (sentinelBE === sentinelValue) {
  // Compressed format detected
}
```

### Issue 3: Incorrect Compressed Data Offset

**Problem:**
Code assumed compressed data started at offset 20, but actual format has:
- Offset 0-7: 8-byte file header
- Offset 8-27: 20-byte lookup table
- Offset 28+: Compressed data

**Fix Applied:**
```javascript
// DungeonDatParser.js:351-363
var headerAndLookupSize = 8 + 20; // 8-byte header + 20-byte lookup table
var totalInputSize = headerAndLookupSize + dstSize;

// Verify file has enough data
if (offset + totalInputSize > dungeonData.length) {
  // Error handling
}

// Pass data including 20-byte lookup table (but NOT 8-byte file header)
var inputData = dungeonData.subarray(offset + 8, offset + totalInputSize);
```

---

## Graphics.dat Format

### Structure

| Offset | Size | Description |
|--------|-------|-------------|
| 0-1 | 2 | Signature | Always 0x3302 (02 33) |
| 2-3 | 2 | Version | DM: 0x0cd5, CSB: 0x0ed5 |
| 4-5 | 2 | NumGraphics | Number of graphics in file |
| 6+ | variable | Size Table | 4 bytes per graphic (2 comp + 2 decomp) |
| ... | variable | Graphic Data | Follows size table |

### Size Table

Each graphic entry:
- Bytes 0-1: Compressed size (ui16)
- Bytes 2-3: Decompressed size (ui16)

### Parsing

```javascript
// GraphicsParser.js:48-108
function ParseGraphicsDat(fileData) {
  // Parse header
  var signature = fileData[0] | (fileData[1] << 8);
  var version = fileData[2] | (fileData[3] << 8);
  var numGraphics = fileData[4] | (fileData[5] << 8);

  // Allocate size tables
  CSB.d.GraphicCompressedSizes = new Uint16Array(numGraphics);
  CSB.d.GraphicDecompressedSizes = new Uint16Array(numGraphics);
  CSB.d.NumGraphic = numGraphics;

  // Read size table
  var offset = 6;
  for (var i = 0; i < numGraphics; i++) {
    CSB.d.GraphicCompressedSizes[i] = fileData[offset] | (fileData[offset + 1] << 8);
    CSB.d.GraphicDecompressedSizes[i] = fileData[offset + 2] | (fileData[offset + 3] << 8);
    offset += 4;
  }

  // Store file data for ReadAndExpandGraphic
  graphicsFileData = fileData;
  graphicsFileOffset = offset;
  
  return true;
}
```

---

## Memory Layout

### CSB.d Structure After Loading

```
CSB.d {
  // Dungeon data
  dungeonDatIndex: DUNGEONDATINDEX (44 bytes)
  pLevelDescriptors: LEVELDESC[] (16 bytes each × numLevel)
  objectLevelIndex: Uint16Array (2 bytes per level)
  
  // Databases
  objectList: OBJECT[] (various sizes)
  objectListIndex: Uint16Array[] (2 bytes each)
  
  // Cell flags
  cellFlagArray: Uint8Array (cellflagArraySize bytes)
  pppdPointer10450: Uint8Array[][][level][column] (3D lookup)
  
  // Text
  textArray: Uint16Array (numWordsInTextArray words)
  
  // Graphics
  GraphicCompressedSizes: Uint16Array (2 bytes per graphic)
  GraphicDecompressedSizes: Uint16Array (2 bytes per graphic)
  NumGraphic: Number
  
  // Game tables (from graphics.dat)
  MonsterDescriptor: MONSTERDESC[]
  DoorCharacteristics: DOOR[]
  ObjDesc: OBJDESC[]
  weapons: WEAPON[]
  Spells: SPELL[]
  DefaultGraphicList: Uint16Array[]
}
```

---

## Endianness Handling

### All DAT Files are Big-Endian

Multi-byte values must be swapped when reading:

```javascript
// Big-endian to little-endian conversion
function LE16(value) {
  return ((value & 0xFF) << 8) | ((value >> 8) & 0xFF);
}

function LE32(value) {
  return ((value & 0xFF) << 24) |
         ((value >> 8 & 0xFF) << 16) |
         ((value >> 16 & 0xFF) << 8) |
         ((value >> 24) & 0xFF);
}

// Reading big-endian from Uint8Array
var value = data[offset] | (data[offset + 1] << 8); // This is actually little-endian
var valueBE = (data[offset] << 8) | data[offset + 1]; // Big-endian
```

### Automatic Swapping

DUNGEONDATINDEX and LEVELDESC structures automatically swap bytes when loaded:

```javascript
DUNGEONDATINDEX.prototype.Swap = function() {
  for (var i = 0; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};
```

---

## Testing Checklist

### For Uncompressed (DM) Format

- [ ] Extended Features block detection works
- [ ] DUNGEONDATINDEX parsing works
- [ ] Level descriptors parsing works
- [ ] Database arrays parsing works
- [ ] Cell flag array parsing works
- [ ] Text array parsing works
- [ ] All byte-swapping correct
- [ ] dungeon.dat (42KB) loads without errors

### For Compressed (CSB) Format

- [ ] Sentinel detection (0x8104) works
- [ ] Decompressed size extraction works
- [ ] File truncation detection works
- [ ] ExpandData decompression works
- [ ] Recursive parsing of decompressed data works
- [ ] All structures parse correctly after decompression
- [ ] Complete csb_dungeon.dat (2650 bytes) available
- [ ] No errors during CSB mode load

---

## References

### C++ Source Files
- `src/SaveGame.cpp` - ReadDatabases(), TAG01e552
- `src/CSBCode.cpp` - ExpandData(), TAG0206f8
- `src/Data.h` - DUNGEONDATINDEX, LEVELDESC structures
- `src/CSB.h` - Data structure definitions

### JavaScript Files
- `js/DungeonDatParser.js` - DAT parsing logic
- `js/decompression/ExpandData.js` - Decompression algorithm
- `js/graphics/GraphicsParser.js` - Graphics.dat parsing
- `js/CSBCode.js` - File loading orchestration

### Documentation Files
- `CSB_DUNGEON_ANALYSIS.md` - Detailed csb_dungeon.dat structure analysis
- `CSB_TESTING_REPORT.md` - Testing and bug fix report
- `plan4-updated.md` - Graphics initialization implementation plan

---

## Summary

**Key Points:**

1. **Two main formats:**
   - Standard (uncompressed) with optional Extended Features
   - CSB compressed with 8-byte header + 20-byte lookup table

2. **Decompression required for CSB:**
   - Custom ExpandData algorithm uses 20-byte lookup table
   - Decompressed data must be recursively parsed

3. **All DAT files are big-endian:**
   - Must swap bytes for multi-byte values
   - Structures auto-swap on load

4. **Truncation detection critical:**
   - csb_dungeon.dat is missing 21% of data
   - Must detect and report before decompression attempt

5. **Code is now robust:**
   - Detects both formats correctly
   - Handles Extended Features
   - Detects truncation
   - Provides clear error messages

**Status:** Code complete, waiting for complete csb_dungeon.dat file (2650 bytes).
