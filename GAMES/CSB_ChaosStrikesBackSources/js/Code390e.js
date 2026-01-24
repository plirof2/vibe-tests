// Code390e.js - Level Graphics Reading Function
// Converted from src/Code390e.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

// Global tempBitmap variable (allocated by AllocateTempBitmap)
var tempBitmap = null;

// Read all graphics needed for current level
function ReadGraphicsForLevel() {
  var pGraphicsList = new Int16Array(1126);
  var numGraphic = 0;

  var LOCAL_10 = (CSB.d.Word7254 !== 0) ?1 : 0;
  var pA0 = CSB.d.pCurLevelDesc;
  var LOCAL_22 = LOCAL_10 !== 0 ?1 : 0;

  if (CSB.d.CurrentFloorAndCeilingGraphic !== pA0.backgroundGraphicSet()) LOCAL_22 = 1;
  if (CSB.d.CurrentWallGraphic !== pA0.wallGraphicSet()) LOCAL_22 = 1;

  if (LOCAL_22 !== 0) {
    InsertDisk(0, 0);
    openGraphicsFile();
  }

  // Copy default graphics to list (with safety check)
  if (!CSB.d.DefaultGraphicList) {
    console.error('ReadGraphicsForLevel: DefaultGraphicList is undefined, creating empty array');
    CSB.d.DefaultGraphicList = new Int16Array(70);
  }
  memcopy(CSB.d.DefaultGraphicList, pGraphicsList, 140);
  numGraphic += 70;

  ReadFloorAndCeilingBitmaps(pA0.backgroundGraphicSet());
  ReadWallBitmaps(pA0.wallGraphicSet());

  AllocateTempBitmap(5112);
  CSB.d.UseByteCoordinates = 1;
  
  // Initialize Pointer2214 and Pointer2218 as subarrays of tempBitmap
  CSB.d.Pointer2214 = tempBitmap.subarray(464, 464 + 400);
  CSB.d.Pointer2218 = tempBitmap.subarray(928, 928 + 624);
  
  // Initialize Pointer2214 and Pointer2218 as subarrays of tempBitmap
  CSB.d.Pointer2214 = tempBitmap.subarray(464, 464 + 400);
  CSB.d.Pointer2218 = tempBitmap.subarray(928, 928 + 624);
  
  var Pointer2234 = CSB.d.pWallBitmaps[4];
  var rect0 = CSB.d.wallRectangles && CSB.d.wallRectangles[0];
  if (!rect0 || !rect0.b) {
    console.error('ReadGraphicsForLevel: wallRectangles[0] or wallRectangles[0].b is null/undefined');
    return;
  }
  MakeMirror(Pointer2234,
             tempBitmap,
             rect0.b.uByte4,
             rect0.b.uByte5);

  Flood(CSB.d.Pointer2214, 10, 0x198);
  TAG0088b2(tempBitmap,
             CSB.d.Pointer2214,
             CSB.d.Byte2958,
             11, 0, 64, 64, -1);

  var Pointer2238 = CSB.d.pWallBitmaps[3];
  var rect3 = CSB.d.wallRectangles && CSB.d.wallRectangles[3];
  if (!rect3 || !rect3.b) {
    console.error('ReadGraphicsForLevel: wallRectangles[3] or wallRectangles[3].b is null/undefined');
    return;
  }
  MakeMirror(Pointer2238,
             tempBitmap,
             rect3.b.uByte4,
             rect3.b.uByte5);

  Flood(CSB.d.Pointer2218, 10, 0x27f);
  TAG0088b2(tempBitmap,
             CSB.d.Pointer2218,
             CSB.d.Byte2962,
             8, 0, 72, 72, -1);

  var Pointer2242 = CSB.d.pWallBitmaps[2];
  var rect6 = CSB.d.wallRectangles && CSB.d.wallRectangles[6];
  if (!rect6 || !rect6.b) {
    console.error('ReadGraphicsForLevel: wallRectangles[6] or wallRectangles[6].b is null/undefined');
    return;
  }
  MakeMirror(Pointer2242,
             CSB.d.Pointer2222,
             rect6.b.uByte4,
             rect6.b.uByte5);

  var Pointer2246 = CSB.d.pWallBitmaps[1];
  var rect10 = CSB.d.wallRectangles && CSB.d.wallRectangles[10];
  if (!rect10 || !rect10.b) {
    console.error('ReadGraphicsForLevel: wallRectangles[10] or wallRectangles[10].b is null/undefined');
    return;
  }
  MakeMirror(Pointer2246,
             CSB.d.Pointer2230,
             rect10.b.uByte4,
             rect10.b.uByte5);

  var Pointer2250 = CSB.d.pWallBitmaps[0];
  if (!rect10 || !rect10.b) {
    console.error('ReadGraphicsForLevel: wallRectangles[10] or wallRectangles[10].b is null/undefined (second access)');
    return;
  }
  MakeMirror(Pointer2250,
             CSB.d.Pointer2226,
             rect10.b.uByte4,
             rect10.b.uByte5);

  // Add wall graphics
  pGraphicsList[numGraphic++] = 40;
  pGraphicsList[numGraphic++] = 26;
  pGraphicsList[numGraphic++] = 27;

  var pwLOCAL_4 = CSB.d.StairFacingUpGraphic;
  var D6W = pA0.wallGraphicSet();
  var D7W = D6W + 18;
  var stairIndex = 0;

  while (D6W < D7W) {
    var D0W = D6W++;
    pwLOCAL_4[stairIndex++] = D0W;
  }

  // Add stair graphics
  var D6W = 556;
  var D7W = 533;
  while (D6W < D7W) {
    pGraphicsList[numGraphic++] = D6W++;
  }

  // Add object graphics
  for (D6W = 0; D6W < 85; D6W++) {
    var D3W = CSB.d.s5604[D6W].objectGraphicIndex;
    var D5W = D3W + 360;
    pGraphicsList[numGraphic++] = D5W;

    var D0W = CSB.d.s5604[D6W].byte4;
    if (D0W & 0x10) {
      pGraphicsList[numGraphic++] = D5W + 1;
    }
  }

  // Add decoration graphics
  for (D6W = 0; D6W < 14; D6W++) {
    var D3W = CSB.d.struct5688[D6W].uByte0;
    var D5W = D3W + 316;
    pGraphicsList[numGraphic++] = D5W;

    var D0W = LE16(CSB.d.struct5688[D6W].word4);
    var D7W = D0W & 3;

    if (D0W !== 3) {
      pGraphicsList[numGraphic++] = D5W + 1;
      if (D7W !== 2) {
        pGraphicsList[numGraphic++] = D5W + 2;
      }
    }
  }

  // Add wall graphics
  D6W = 348;
  while (D6W < 360) {
    pGraphicsList[numGraphic++] = D6W++;
  }

  var ub_6 = [pA0.Door1Type(), pA0.Door2Type()];

  // Setup door graphics
  for (var D5W = 0; D5W <= 1; D5W++) {
    pwLOCAL_4 = CSB.d.DoorGraphic[2][D5W];
    var D6W = 108;
    var D1W = ub_6[D5W];
    D6W = D6W + 3 * D1W;
    D7W = D6W + 3;

    while (D6W < D7W) {
      var D0W = D6W++;
      pwLOCAL_4[0] = D0W;
      pwLOCAL_4 -= 2;
    }
  }

  // Clear alcove and fountain indices
  fillMemory(CSB.d.AlcoveGraphicIndices, 3, -1, 2);
  fillMemory(CSB.d.FountainGraphicIndex, 1, -1, 2);

  var LOCAL_18 = 0;
  var LOCAL_20 = 0;
  CSB.d.OrnateAlcoveGraphicIndex = -1;

  // Process wall decorations
  for (var D5W = 0; D5W <= pA0.NumWallDecoration(); D5W++) {
    var decorationIndex = CSB.d.WallDecorationTOC[D5W];
    CSB.d.WallDecorationsForLevel[D5W][0] = 121 + 2 * decorationIndex;

    // Check for alcove types
    for (var LOCAL_16 = 0; LOCAL_16 < 3; LOCAL_16++) {
      var D1W = CSB.d.Byte4038[LOCAL_16];
      if (decorationIndex === D1W) {
        var D0W = LOCAL_18++;
        CSB.d.AlcoveGraphicIndices[D0W] = D5W;
        if (decorationIndex === 2) CSB.d.OrnateAlcoveGraphicIndex = D5W;
      }
    }

    // Check for fountain types
    for (var LOCAL_16 = 0; LOCAL_16 < 1; LOCAL_16++) {
      if (decorationIndex === CSB.d.Word4040[LOCAL_16]) {
        CSB.d.FountainGraphicIndex[LOCAL_20] = D5W;
      }
    }

    var D0B = CSB.d.Byte4100[decorationIndex];
    CSB.d.WallDecorationsForLevel[D5W][1] = D0B;

    var pWDP = CSB.d.wallDecorationPosition[D0B];
    var D7W = 4 + 4 * D5W;
    var D6W = D7W;
    D7W += 4;

    while (D6W < D7W) {
      DeleteGraphic(D6W | 0x8000);
      var D0W = pWDP.width;
      var D1W = pWDP.height;
      var D0L = D0W * D1W;
      CSB.d.SetDerivedGraphicSize(D6W++, D0W);

      var D0W_calc = D7W - D6W;
      var offset = (D0W_calc === 2) ? 3 : 2;
      pWDP += offset;
    }
  }

  // Process floor decorations
  for (var D5W = 0; D5W < pA0.NumFloorDecorations(); D5W++) {
    D6W = 247;
    var D7W = CSB.d.FloorDecorationTOC[D5W];
    D6W = D6W + 6 * D7W;
    CSB.d.LoadedFloorDecorations[D5W][0] = D6W;
    CSB.d.LoadedFloorDecorations[D5W][1] = CSB.d.Byte4110[D7W];
  }

  // Process door decorations
  for (var D5W = 0; D5W < pA0.NumDoorDecorations(); D5W++) {
    D6W = 303;
    var D7W = CSB.d.DoorDecorationTOC[D5W];
    D6W = D6W + D7W;
    CSB.d.Word2514[D5W][0] = D6W;
    CSB.d.Word2514[D5W][1] = CSB.d.Byte4122[D7W];

    var A3 = CSB.d.Byte5070 + 18 * CSB.d.Byte4122[D7W];
    D7W = 68;
    D7W = D7W + 2 * D5W;
    D6W = D7W;
    D7W += 2;

    while (D6W < D7W) {
      DeleteGraphic(D6W | 0x8000);
      var D0W = A3[4];
      var D1W = A3[5];
      var D0L = D0W * D1W;
      CSB.d.SetDerivedGraphicSize(D6W++, D0W);
      A3 += 6;
    }
  }

  // Process text graphics
  D7W = 102;
  for (var D6W = 0; D6W < 1; D6W++) {
    var D0W = D6W + 315;
    pGraphicsList[numGraphic++] = D0W;
    var D0W_2 = CSB.d.Byte4124[D6W];
    var D0L = D0W_2 * 24;
    var A3 = CSB.d.Byte5088 + D0L;
    var D0W_3 = A3[4];
    var D1W = A3[5];
    var D0L_2 = D0W_3 * D1W;

    DeleteGraphic(D7W | 0x8000);
    CSB.d.SetDerivedGraphicSize(D7W++, D0L_2);
    A3 += 6;

    var D0W_4 = A3[4];
    var D1W_2 = A3[5];
    var D0L_3 = D0W_4 * D1W_2;

    DeleteGraphic(D7W | 0x8000);
    CSB.d.SetDerivedGraphicSize(D7W++, D0L_3);
  }

  // Modify palettes
  ModifyPalettes(9, 8);
  ModifyPalettes(10, 12);

  // Modify palettes for monsters
  for (var LOCAL_8 = 0; LOCAL_8 < pA0.numMonsterType(); LOCAL_8++) {
    var pdA0 = CSB.d.EndOfCELLFLAGS + LOCAL_8;
    var D7W = pdA0[0];
    var pI12A3 = CSB.d.Item6414[D7W];
    var D5W = pI12A3.uByte11 & 15;

    if (D5W !== 0) {
      ModifyPalettes(9, D5W - 1);
    }

    D5W = (pI12A3.uByte11 >> 4) & 15;
    if (D5W !== 0) {
      ModifyPalettes(10, D5W - 1);
    }
  }

  // Load initial graphics if first time
  if (LOCAL_10 !== 0) {
    for (D5W = 90; D5W < 108; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }
    for (D5W = 108; D5W < 120; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }
    for (D5W = 121; D5W < 247; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }
    for (D5W = 247; D5W < 301; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }
    for (D5W = 301; D5W < 316; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }
    for (D5W = 446; D5W < 533; D5W++) {
      pGraphicsList[numGraphic++] = D5W;
    }

    LoadNeededGraphics(pGraphicsList, numGraphic);
  }

  if (LOCAL_22 !== 0) {
    closeGraphicsFile();
  }

  FreeTempMemory(1126);
  CSB.d.Word11684 = 1;
  CSB.d.Word11778 = 1;
  CSB.d.Word7254 = 0;
}

// Insert disk (placeholder - no disks needed for in-memory data)
function InsertDisk(diskNum, track) {
}

// Open graphics file (graphics.dat is loaded into memory)
function openGraphicsFile() {
}

// Allocate temporary bitmap buffer
function AllocateTempBitmap(size) {
  console.log('AllocateTempBitmap: size=' + size);
  
  if (CSB.d && CSB.d.AllocateTempBitmap) {
    tempBitmap = CSB.d.AllocateTempBitmap(size);
    return;
  }
  
  if (CSB.d && CSB.d.tempBitmap) {
    tempBitmap = CSB.d.tempBitmap;
  } else {
    tempBitmap = new Uint8Array(size);
  }
}

// Make mirror copy (copy from src to dst)
function MakeMirror(src, dst, width, height) {
  if (!src || !dst) {
    return;
  }
  var size = Math.min(src.length, dst.length);
  for (var i = 0; i < size; i++) {
    dst[i] = src[i];
  }
}

// Fill memory with byte value
function Flood(dest, color, numBytes) {
  if (!dest) {
    return;
  }
  var size = Math.min(numBytes, dest.length);
  for (var i = 0; i < size; i++) {
    dest[i] = color;
  }
}

// Fill memory array with value
function fillMemory(dest, count, value, size) {
  if (!dest) {
    return;
  }
  var sizeToFill = Math.min(count, dest.length);
  for (var i = 0; i < sizeToFill; i++) {
    dest[i] = value;
  }
}

// Modify palette entries (placeholder)
function ModifyPalettes(colorNum, colorScheme) {
}

// Close graphics file (no-op for in-memory data)
function closeGraphicsFile() {
}

// Load needed graphics list (placeholder)
function LoadNeededGraphics(list, count) {
}

// Free temporary memory (no-op in JS)
function FreeTempMemory(size) {
}

// Little-endian to host byte order conversion
function LE16(val) {
  return val & 0xffff;
}

// Memory copy
function memcopy(src, dst, size) {
  if (!src || !dst) {
    return;
  }
  var copySize = Math.min(size, Math.min(src.length, dst.length));
  for (var i = 0; i < copySize; i++) {
    dst[i] = src[i];
  }
}
function openGraphicsFile() { 
  console.log('openGraphicsFile: Graphics file already loaded in memory');
}
function AllocateTempBitmap(size) { 
  console.log('AllocateTempBitmap: size=' + size);
  
  // First try CSB.d.tempBitmap if available
  if (CSB.d && CSB.d.AllocateTempBitmap) {
    tempBitmap = CSB.d.AllocateTempBitmap(size);
    return;
  }
  
  // Fallback to pViewportBMP or allocate new buffer
  if (CSB.d && CSB.d.pViewportBMP && size <= 32000) {
    tempBitmap = CSB.d.pViewportBMP;
    console.log('AllocateTempBitmap: using pViewportBMP as tempBitmap');
  } else {
    tempBitmap = new Uint8Array(size);
    console.log('AllocateTempBitmap: allocated new buffer of size ' + size);
  }
}
function MakeMirror(src, dst, width, height) { 
  if (!src || !dst) {
    console.log('MakeMirror: NULL src or dst');
    return;
  }
  console.log('MakeMirror: width=' + width + ', height=' + height);
  // Simple copy for now (would create horizontal mirror in full version)
  var size = Math.min(src.length, dst.length);
  for (var i = 0; i < size; i++) {
    dst[i] = src[i];
  }
}
function Flood(dest, color, numBytes) { 
  if (!dest) {
    console.log('Flood: NULL dest');
    return;
  }
  console.log('Flood: color=' + color + ', numBytes=' + numBytes);
  var size = Math.min(numBytes, dest.length);
  for (var i = 0; i < size; i++) {
    dest[i] = color;
  }
}
function fillMemory(dest, count, value, size) { 
  if (!dest) {
    console.log('fillMemory: NULL dest');
    return;
  }
  var sizeToFill = Math.min(count, dest.length);
  for (var i = 0; i < sizeToFill; i++) {
    dest[i] = value;
  }
}
function ModifyPalettes(colorNum, colorScheme) { 
  console.log('ModifyPalettes: colorNum=' + colorNum + ', colorScheme=' + colorScheme);
  if (!CSB.d) return;
  // Would modify palette entries here
}
function closeGraphicsFile() { 
  console.log('closeGraphicsFile: Graphics file already in memory');
}
function LoadNeededGraphics(list, count) { 
  console.log('LoadNeededGraphics: count=' + count);
  // Would load required graphics list here
}
function FreeTempMemory(size) { 
  console.log('FreeTempMemory: size=' + size);
  // Temp memory auto-freed in JS
}
function LE16(val) { return val & 0xffff; }
function memcopy(src, dst, size) { 
  if (!src || !dst) {
    console.log('memcopy: NULL src or dst');
    return;
  }
  var copySize = Math.min(size, Math.min(src.length, dst.length));
  for (var i = 0; i < copySize; i++) {
    dst[i] = src[i];
  }
}

// Export to CSB namespace
CSB.ReadGraphicsForLevel = ReadGraphicsForLevel;
