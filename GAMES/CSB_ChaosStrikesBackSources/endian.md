# dungeon.dat Endianness Analysis and Fix

## Problem Statement

The `dungeon.dat` file uses **big-endian byte order**, but the JavaScript implementation in `js/DungeonDatParser.js` does not correctly handle all the byte-swapping required. This causes the file to fail parsing.

## File Format

### DUNGEONDATINDEX Structure (44 bytes)

| Offset | Size | Field | C++ Swap? | JS Swap? |
|--------|------|-------|-----------|----------|
| 0 | 2 | Sentinel | YES | NO ❌ |
| 2 | 2 | LegacyCellFlagArraySize | YES | NO ❌ |
| 4 | 2 | NumWordsInTextArray | YES | NO ❌ |
| 6 | 2 | (unused?) | ??? | NO |
| 8 | 2 | StartingPartyX/Y/Facing | YES | NO ❌ |
| 10 | 2 | ObjectListLength | YES | NO ❌ |
| 12-43 | 32 | DBSize[16] | YES | YES ✓ |

### LEVELDESC Structure (16 bytes)

| Word Offset | Byte Offset | Field | C++ Swap? | JS Swap? |
|-------------|-------------|-------|-----------|----------|
| 0 | 0-1 | cellOffset | YES | YES (but also swaps others) ⚠️ |
| 1 | 2-3 | (unused?) | NO | YES ❌ |
| 2 | 4-5 | (unused?) | NO | YES ❌ |
| 3 | 6-7 | (unused?) | NO | YES ❌ |
| 4 | 8-9 | word8 (LastColumn, LastRow, Level) | YES | YES (but also swaps others) ⚠️ |
| 5 | 10-11 | word10 (decorations) | YES | YES (but also swaps others) ⚠️ |
| 6 | 12-13 | word12 (monster/experience) | YES | YES (but also swaps others) ⚠️ |
| 7 | 14-15 | word14 (graphics/doors) | YES | YES (but also swaps others) ⚠️ |

## Current JavaScript Bugs

### Bug 1: DUNGEONDATINDEX.Swap() misses offsets 0-10

**File**: `js/DungeonDatParser.js`
**Lines**: 93-101

**Current (WRONG)**:
```javascript
DUNGEONDATINDEX.prototype.Swap = function() {
  // Only swaps offsets 12-43 (DBSize array)
  for (var i = 12; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};
```

**Should be**:
```javascript
DUNGEONDATINDEX.prototype.Swap = function() {
  // Swap ALL words: 0, 2, 4, 6, 8, 10, 12-43
  for (var i = 0; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};
```

### Bug 2: LEVELDESC.Swap() swaps ALL words

**File**: `js/DungeonDatParser.js`
**Lines**: 137-146

**Current (WRONG)**:
```javascript
LEVELDESC.prototype.Swap = function() {
  var temp = new Uint8Array(16);
  temp.set(this.data);
  // Swaps ALL 8 words (0-15 bytes)
  for (var i = 0; i < 16; i += 2) {
    this.data[i] = temp[i + 1];
    this.data[i + 1] = temp[i];
  }
};
```

**Should be** (only swap words 0, 4, 5, 6, 7):
```javascript
LEVELDESC.prototype.Swap = function() {
  var temp = new Uint8Array(16);
  temp.set(this.data);
  // Swap only words at byte offsets: 0, 8, 10, 12, 14
  var swapOffsets = [0, 8, 10, 12, 14];
  for (var i = 0; i < swapOffsets.length; i++) {
    var offset = swapOffsets[i];
    var low = temp[offset];
    var high = temp[offset + 1];
    this.data[offset] = high;
    this.data[offset + 1] = low;
  }
};
```

## Verification

Hex dump of dungeon.dat first 44 bytes:
```
00000000: 8104 0000 0a3e 000c 0010 20ff 0103 0405  .....>.... .....
00000010: 080c 0d14 181c 303c 7080 8cfe 1260 5ca6  ......0<p....`\.
00000020: 0430 2aa4 c246 8222 0063 431e 1280 0000  .0*..F.".cC.....
00000030: 0000 0000 0000 0000 1be7 8020 1011 0684  ........... ....
```

### Expected Values After Correct Swapping

- **Byte 0-1 (Sentinel)**: `0x0481` (after swap from `0x8104`)
- **Byte 2-3 (LegacyCellFlagArraySize)**: `0x003e` (after swap from `0x0000` then `0x3e00`)
- **Byte 4-5 (NumWordsInTextArray)**: `0x0c00` (after swap from `0x0a3e`)
- **Byte 6-7**: Unknown/unused
- **Byte 8-9 (Party position)**: `0x1000` (after swap from `0x0010`)
- **Byte 10-11 (ObjectListLength)**: `0xff20` (after swap from `0x20ff`)
- **Byte 12-43 (DBSize)**: Array of 16 swapped values

## Fix Implementation Steps

### Step 1: Fix DUNGEONDATINDEX.Swap()

Replace lines 93-101 in `js/DungeonDatParser.js`:

```javascript
// OLD (WRONG):
DUNGEONDATINDEX.prototype.Swap = function() {
  for (var i = 12; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};

// NEW (CORRECT):
DUNGEONDATINDEX.prototype.Swap = function() {
  for (var i = 0; i < 44; i += 2) {
    var low = this.data[i];
    var high = this.data[i + 1];
    this.data[i] = high;
    this.data[i + 1] = low;
  }
};
```

### Step 2: Fix LEVELDESC.Swap()

Replace lines 137-146 in `js/DungeonDatParser.js`:

```javascript
// OLD (WRONG):
LEVELDESC.prototype.Swap = function() {
  var temp = new Uint8Array(16);
  temp.set(this.data);
  for (var i = 0; i < 16; i += 2) {
    this.data[i] = temp[i + 1];
    this.data[i + 1] = temp[i];
  }
};

// NEW (CORRECT):
LEVELDESC.prototype.Swap = function() {
  var temp = new Uint8Array(16);
  temp.set(this.data);
  // Swap only words at byte offsets: 0, 8, 10, 12, 14
  var swapOffsets = [0, 8, 10, 12, 14];
  for (var i = 0; i < swapOffsets.length; i++) {
    var offset = swapOffsets[i];
    this.data[offset] = temp[offset + 1];
    this.data[offset + 1] = temp[offset];
  }
};
```

## C++ Reference Implementation

### DUNGEONDATINDEX::Swap() from src/data.cpp:1778-1791

```cpp
void DUNGEONDATINDEX::Swap(void) {
  i32 i;
  sentinel = LE16(sentinel);      // byte 0-1
  word2 = LE16(word2);            // byte 2-3
  word4 = LE16(word4);            // byte 4-5
  word6 = LE16(word6);            // byte 6-7
  word8 = LE16(word8);            // byte 8-9
  word10= LE16(word10);           // byte 10-11
  for (i=0; i<16; i++) {
    dbSizes[i] = LE16(dbSizes[i]); // byte 12-43
  };
}
```

### swapLevelDescriptors() from src/SaveGame.cpp:619-630

```cpp
void swapLevelDescriptors(i32 numLevel) {
  for (i32 j=0; j<numLevel; j++) {
    d.pLevelDescriptors[j].cellOffset = LE16(...);  // word 0, byte 0-1
    d.pLevelDescriptors[j].word8 = LE16(...);       // word 4, byte 8-9
    d.pLevelDescriptors[j].word10= LE16(...);       // word 5, byte 10-11
    d.pLevelDescriptors[j].word12= LE16(...);       // word 6, byte 12-13
    d.pLevelDescriptors[j].word14= LE16(...);       // word 7, byte 14-15
  };
}
```

## Testing

After applying fixes, verify:

1. `NumLevel()` returns correct value (should be `3` for dungeon.dat)
2. `LegacyCellFlagArraySize()` returns non-zero value
3. `NumWordsInTextArray()` returns correct word count
4. `StartingPartyX()`, `StartingPartyY()`, `StartingPartyFacing()` work correctly
5. Level loading succeeds without errors

## Root Cause

The dungeon.dat file was created on a big-endian system (Atari ST). The C++ code handles this with explicit byte-swapping functions. The JavaScript port only partially implemented this swapping logic.
