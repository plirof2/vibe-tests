# Graphics.dat Format Analysis - Final Findings
Date: 2026-01-19

---

## **KEY FINDING: graphics.dat Has NO Item Headers**

### File Structure (Atari ST Version)
Based on analysis of actual graphics.dat file:

```
Offset 0:        NumGraphic (2 bytes, big-endian) = 563
Offset 2-2254:   Compressed size table (NumGraphic × 2 bytes) = 563 × 2 = 1126 bytes
Offset 2254-3380: Decompressed size table (NumGraphic × 2 bytes) = 563 × 2 = 1126 bytes
Offset 3380+:     Graphic data (raw data, NO 2-byte headers)
```

### Key Discovery: Distance Between Graphics is Zero
```
Graphic #0: 239 bytes, distance to next graphic: 0
Graphic #1: 3702 bytes, distance to next graphic: 0
Graphic #2: 3673 bytes, distance to next graphic: 0
Graphic #3: 3755 bytes, distance to next graphic: 0
Graphic #4: 10152 bytes, distance to next graphic: 0
...
Graphic #557: 768 bytes, distance to next graphic: 0
Graphic #559: 3086 bytes, distance to next graphic: 0
```

**Conclusion:** Each graphic is stored back-to-back with NO 2-byte size headers in the data.

### Size Table vs Headers
- The size table ALREADY stores each graphic's size
- Size table entry: 2 bytes for compressed + 2 bytes for decompressed
- No additional headers needed in the data
- ReadGraphic reads exact number of bytes from size table

---

## **FORMAT COMPARISON**

### DAT_DM_specs.md (PC Version?)
Describes format with item headers:
```
Header + array of items
Each item starts with:
   - Word: Size (bytes)
   - Data follows (raw graphic data)
```

### Actual graphics.dat (Atari ST Version)
```
Header (NumGraphic + size tables) + raw graphic data (back-to-back)
No item headers in data
Size from table tells exact bytes to read
```

---

## **WHY GraphicsItems.js IS WRONG**

### What It Expects (WRONG)
```javascript
// ParseGraphicsItemHeader(data)
var size = data[0] | (data[1] << 8);  // Parse first 2 bytes as size
var dataWithoutHeader = data.subarray(2); // Skip 2-byte header
```

### What Actually Exists (CORRECT)
```javascript
// Data has NO 2-byte header
// First 2 bytes are part of the graphic data, not a size field
var rawData = data;  // Use all data as-is
```

### Example with Graphic #557 (768 bytes)
**GraphicsItems.js expects:**
- Bytes 0-1: Size header (30 or 7680 depending on endianness)
- Bytes 2-769: Graphic data (766 or -6912 bytes... impossible)

**Actual data:**
- Bytes 0-767: All graphic data (768 bytes)
- First bytes: 0x00 0x1e 0x16 0x0f... (actual bitmap data)
- No size header anywhere

---

## **ACTUAL GRAPHICS AND THEIR FORMATS**

### Graphic #557 (0x022d) - 768 bytes
**Purpose:** Character bitmap table for text rendering
**Usage:** `d.Pointer12926` in C++ code
**Format:** Character lookup table (768 bytes)

**From C++ (CSBCode.cpp:1820-1821):**
```c
d.Pointer12926 = (pnt)allocateMemory(768, 1);
ReadAndExpandGraphic(0x822d, (ui8 *)d.Pointer12926, 0, 0, 768);
// 0x822d & 0x7fff = 0x022d = 557
```

**From C++ (Graphics.cpp:340):**
```c
// In TAG0016d8 / TextOut_OneLine
A2 = d.Pointer12926 + D2W;  // D2W is character code
// Use as character bitmap pointer
```

**Format Hypothesis:**
- 768 bytes total
- Likely: 128 characters × 6 bytes each (lookup table)
- Or: 256 characters × 3 bytes each
- Used by text rendering to find character bitmaps

### Graphic #559 (0x22f) - 3,086 bytes
**Purpose:** Structured data containing multiple tables
**Usage:** ReadTablesFromGraphicsFile() function
**Format:** Complex structure with multiple tables

**From DAT_DM_specs.md:**
```
Item #559 – Door characteristics + escape code tables for text decoding (critical for Atari ST text parsing)
Contains door types, ornate numbers, weights, copy protection values, escape tables for codes 29/30
```

**From GraphicsParser.js:900:**
```javascript
CSB.ReadAndExpandGraphic(0x8000 | 0x22f, new Uint8Array(CSB.d.Byte10340.buffer), 0, 0);
```

**Structure:**
- Bytes 0-3077: Various data tables (MonsterDescriptor, spells, etc.)
- Bytes 3078-3085: DoorCharacteristics[4] (8 bytes, last part of graphic)
- Bytes 3006-3085: MonsterDroppings[40] (80 bytes, second-to-last)

### Graphic #120 - 954 bytes
**Purpose:** Unknown (no C++ reference found)
**Format:** Unknown
**Expected:** 36 chars × 4 bytes = 144 bytes + header = 146 bytes
**Actual:** 954 bytes (6.6x larger)

**Notes:**
- No reference found in C++ code
- May be different graphic number
- May be PC-specific or different game version
- Size suggests it's NOT a simple character table

---

## **FIXES REQUIRED**

### 1. Remove ParseGraphicsItemHeader() Function
**Why:** Expects 2-byte headers that don't exist

**Code to Remove:**
```javascript
CSB.ParseGraphicsItemHeader = function(data) {
  if (data.length < 2) {
    return null;
  }
  var size = data[0] | (data[1] << 8);
  return {
    size: size,
    data: data.subarray(2)  // WRONG: skips 2 bytes that are part of data
  };
};
```

**Replace With:** Nothing (function not needed)

### 2. Update LoadCriticalGraphicsItems() Function
**Current (WRONG):**
```javascript
// Read item #557 - Message/scroll font (128 chars × 30 bytes + 2 byte header = 3842 bytes)
var font557Data = CSB.ReadGraphicsItem(557, 4000);
if (font557Data) {
  var parsed = CSB.ParseGraphicsItemHeader(font557Data);
  if (parsed) {
    CSB.d.Font557 = parsed.data.subarray(0, Math.min(parsed.size, 4000));
  }
}
```

**New (CORRECT):**
```javascript
// Read item #557 - Character bitmap table (768 bytes)
var font557Data = CSB.ReadGraphic(557, new Uint8Array(768), 768);
if (font557Data && font557Data.length === 768) {
  CSB.d.CharacterBitmapTable = font557Data;  // 768 bytes
  // No header parsing needed
}
```

### 3. Update Variable Names
**Current (WRONG):**
- `CSB.d.Font120` - Implies it's a font
- `CSB.d.Font557` - Implies it's a message font
- `CSB.d.DoorCharacteristics` - Partially correct but loading is wrong

**New (CORRECT):**
- `CSB.d.CharacterBitmapTable` - For graphic #557 (768 bytes)
- `CSB.d.DoorCharacteristics` - Already correct, but from graphic #559 not GraphicsItems.js
- Use ReadTablesFromGraphicsFile() for graphic #559

### 4. Document Actual Formats
**Need to Document:**
- Graphic #557: Character bitmap table format (768 bytes)
- Graphic #559: Full structure documentation
- How character codes map to bitmaps in graphic #557
- DoorCharacteristics offset in graphic #559 (already documented)

---

## **GRAPHICS.JS SYNTAX ERROR**

### Issue: Unconverted goto statements
**Location:** Lines ~3436-3555 in Graphics.js
**Error:** `goto tag008aba;` - Invalid JavaScript syntax

**Status:** Partially fixed (line 3436 commented out)
**Remaining:** Many more goto statements exist

**Note:** These are in complex TAG008... function conversions, not directly related to ReadGraphic

---

## **SUMMARY**

### What Works ✅
1. ParseGraphicsDat - Correctly parses graphics.dat file
2. ReadGraphic - Correctly reads graphics data
3. LocateNthGraphic - Correctly calculates offsets
4. ReadTablesFromGraphicsFile - Handles structured data correctly

### What's Broken ⚠️
1. GraphicsItems.js - Based on completely wrong format assumptions
2. ParseGraphicsItemHeader() - Expects 2-byte headers that don't exist
3. LoadCriticalGraphicsItems() - Uses incorrect graphic numbers and formats
4. Graphics.js - Has syntax errors (unconverted goto statements)

### What's Blocked 🔶
1. Font rendering - Depends on correct character bitmap data
2. Text output - Needs correct data source
3. Integration testing - Waiting on data format fixes

---

## **NEXT STEPS**

### Immediate (Priority 1)
1. Remove ParseGraphicsItemHeader() from both GraphicsItems.js files
2. Create new function for character bitmap table loading
3. Update LoadCriticalGraphicsItems() to use ReadGraphic directly
4. Remove incorrect header parsing logic

### High Priority (Priority 2)
1. Document character bitmap table format (#557, 768 bytes)
2. Test character bitmap table with text rendering
3. Verify DoorCharacteristics loading from ReadTablesFromGraphicsFile()
4. Remove duplicate GraphicsItems.js file

### Medium Priority (Priority 3)
1. Fix remaining goto statements in Graphics.js (if time permits)
2. Test complete graphics pipeline
3. Integration testing with actual game data

---

## **FILES TO UPDATE**

### Remove Completely
- `/js/graphics/GraphicsItems.js` - All functions wrong

### Update Significantly
- `/js/Graphics.js` - Remove GraphicsItems code block, fix goto statements

### Test After Updates
- All text rendering functions
- All graphics loading functions
- Complete game startup sequence
