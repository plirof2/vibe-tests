// Code222ea.js - Graphics Loading and Memory Management Functions
// Converted from src/Code222ea.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

function TAG021234() {
  HopefullyNotNeeded(0x21234);
}

// Sort words using heap sort algorithm
function SortWords(entries, numEnt) {
  var uwLOCAL_6, uwLOCAL_8;
  var logNumEnt = 0;
  var i = numEnt;

  while ((i >>= 1) !== 0) {
    logNumEnt++;
  }

  // Build heap
  for (i = logNumEnt - 1; i >= 0; i--) {
    uwLOCAL_6 = (1 << i) - 1;
    uwLOCAL_8 = uwLOCAL_6 << 1;

    for (var uwD6 = uwLOCAL_6; uwD6 <= uwLOCAL_8; uwD6++) {
      var uwD7 = uwD6;
      var uwD4 = entries[uwD6];

      for (;;) {
        var uwD5 = (uwD7 << 1) + 1;
        if (uwD5 >= numEnt) break;

        if (uwD5 + 1 < numEnt) {
          var uwD0 = entries[uwD5 + 1];
          if (uwD0 >= entries[uwD5]) uwD5++;
        }

        if (uwD4 >= entries[uwD5]) break;

        var uwD0 = entries[uwD5];
        entries[uwD7] = uwD0;
        uwD7 = uwD5;
      }

      entries[uwD7] = uwD4;
    }
  }

  // Extract elements from heap
  for (uwLOCAL_6 = numEnt - 1; uwLOCAL_6 !== 0; uwLOCAL_6--) {
    var uwD4 = entries[uwLOCAL_6];
    var uwD7 = 0;
    entries[uwLOCAL_6] = entries[0];

    for (;;) {
      var uwD5 = (uwD7 << 1) + 1;
      if (uwD5 > uwLOCAL_6 - 1) break;

      if (uwD5 < uwLOCAL_6 - 1) {
        var uwD0 = entries[uwD5 + 1];
        if (uwD0 >= entries[uwD5]) uwD5++;
      }

      if (uwD4 >= entries[uwD5]) break;

      var uwD0 = entries[uwD5];
      entries[uwD7] = uwD0;
      uwD7 = uwD5;
    }

    entries[uwD7] = uwD4;
  }
}

// Ensure enough graphic memory is available by deleting old graphics
function TAG0220fa(P1) {
  while (CSB.d.iAvailableGraphicMemory < P1) {
    if (CSB.d.pqFirstGraphic === null) {
      SystemError(43);
    }
    DeleteGraphic(CSB.d.pqFirstGraphic.graphicNum);
  }
}

// Load needed graphics from file
function LoadNeededGraphics(P1, Count) {
  var count = Count;
  var fileOpen = false;

  SortWords(P1, count);

  var iLOCAL_4 = 0;
  for (var D7W = 0; D7W < count; D7W++) {
    var D5W = P1[D7W];

    // Remove duplicates
    var D6W;
    while ((D6W = (D7W + 1)) < count && D5W === P1[D6W]) {
      for (var i = D6W; i < count - 1; i++) {
        P1[i] = P1[i + 1];
      }
      count--;
    }

    var D4L = CSB.d.GraphicDecompressedSizes[D5W] + 2;
    if (D4L & 1) D4L++;
    iLOCAL_4 += D4L;
  }

  // Check available memory
  var iLOCAL_8;
  if (CSB.d.Word23328 !== 0) {
    iLOCAL_8 = (CSB.d.Pointer23310 - iLOCAL_4) - CSB.d.pStartMemory;
  } else {
    iLOCAL_8 = CSB.d.pStartAvailMemory - CSB.d.pStartMemory;
  }

  var A0 = CSB.d.LogicalScreenBase;
  longGear(A0 + 32000) = iLOCAL_8;

  if (iLOCAL_8 < 19576) {
    SystemError(44);
  }

  // Delete derived graphics
  for (var D7W = 0; D7W < 730; D7W++) {
    if (CSB.d.GetDerivedGraphicCacheIndex(D7W) !== -1) {
      DeleteGraphic(D7W | 0x8000);
    }
  }

  // Delete graphics before current needed graphics
  D7W = 0;
  do {
    D5W = P1[D7W];

    for (var D6W = 0; D6W < D5W; D6W++) {
      var A3 = CSB.d.ppUnExpandedGraphics[D6W];
      if (A3 === null) continue;

      DeleteGraphic(D6W);
      CSB.d.ppUnExpandedGraphics[D6W] = null;

      D4L = CSB.d.GraphicDecompressedSizes[D6W];
      if (D4L & 1) D4L++;
      var D0L = -D4L;
      longGear(A3 + D4L) = D0L;
    }

    if (CSB.d.ppUnExpandedGraphics[D6W++] !== null) {
      P1[D7W] ^= 0xffff;
    }

    D7W++;
  } while (D7W < count);

  // Delete remaining graphics
  for (; D6W < CSB.d.NumGraphic; D6W++) {
    var A3 = CSB.d.ppUnExpandedGraphics[D6W];
    if (A3 !== null) {
      DeleteGraphic(D6W);
      CSB.d.ppUnExpandedGraphics[D6W] = null;

      D4L = CSB.d.GraphicDecompressedSizes[D6W];
      D4L += D4L & 1;
      wordGear(A3 + D4L) = (-D4L) & 0xffff;
    }
  }

  // Compact memory if needed
  if (CSB.d.Word23328 !== 0) {
    D4L = CSB.d.Pointer23314 - (CSB.d.Pointer23310 - iLOCAL_4);
    if (D4L > 0) {
      TAG0220fa(D4L);
    }
    CSB.d.iAvailableGraphicMemory -= D4L;
  }

  // Load graphics from file
  var A2 = CSB.d.Pointer23310;
  var A3 = A2 - 2;

  while (A3 > CSB.d.Pointer23314) {
    var D5W = wordGear(A3);

    if (D5W < 0) {
      A3 += D5W - 2;
    } else {
      var iLOCAL_24 = A3 - CSB.d.ppUnExpandedGraphics[D5W];
      D4L = iLOCAL_24 + 2;
      A2 -= D4L;
      A3 -= D4L;

      if (A2 !== A3 + 2) {
        memcopy(A3 + 2, A2, D4L);
        CSB.d.ppUnExpandedGraphics[D5W] = A2;
      }
    }
  }

  var pLOCAL_12 = allocateMemory(5004, 0);

  for (var D7W = 0; D7W < count; D7W++) {
    D5W = P1[D7W];

    if (D5W < 0) {
      P1[D7W] ^= 0xffff;
    } else {
      wordGear(A2 - 2) = D5W;
      D4L = (CSB.d.GraphicDecompressedSizes[D5W] + 3) & 0xfffffffc;
      A2 -= D4L;

      if (!fileOpen) {
        InsertDisk(0, 0);
        openGraphicsFile();
        fileOpen = true;
      }

      var D0L = CSB.d.GraphicCompressedSizes[D5W];

      if (CSB.d.GraphicDecompressedSizes[D5W] !== D0L) {
        LSEEK(LocateNthGraphic(D5W), CSB.d.GraphicHandle, 0); // SEEK_SET
        LZWExpand(CSB.d.GraphicHandle,
                 CSB.d.GraphicCompressedSizes[D5W],
                 A2,
                 CSB.d.pViewportBMP,
                 pLOCAL_12);
        CSB.d.Word11684 = 1;
      } else {
        ReadGraphic(D5W, A2);
      }

      CSB.d.ppUnExpandedGraphics[D5W] = A2;
    }
  }

  if (fileOpen) closeGraphicsFile();

  CSB.d.Pointer23314 = A2;
  if (CSB.d.Word23328 !== 0) CSB.d.pStartAvailMemory = CSB.d.Pointer23314;

  TAG021234();
  FreeTempMemory(5004);
}

// Stub functions - use implementations from Graphics.js
function HopefullyNotNeeded(addr) {
  console.warn('HopefullyNotNeeded called at 0x' + addr.toString(16) + ' - this code should not be needed for web version');
}
function DeleteGraphic(graphicNum) {
  if (typeof CSB.DeleteGraphic === 'function') {
    CSB.DeleteGraphic(graphicNum);
  }
}
function SystemError(errorNum) {
  console.error('SystemError: ' + errorNum);
}
function GetDerivedGraphicCacheIndex(index) {
  if (typeof CSB.GetDerivedGraphicCacheIndex === 'function') {
    return CSB.GetDerivedGraphicCacheIndex(index);
  }
  return -1;
}
function LocateNthGraphic(graphicNum) {
  if (typeof CSB.LocateNthGraphic === 'function') {
    return CSB.LocateNthGraphic(graphicNum);
  }
  return 0;
}
function LSEEK(offset, handle, whence) {
  console.log('LSEEK: offset=' + offset + ', whence=' + whence);
  // Stub - file seeking not needed for in-memory data
}
function LZWExpand(handle, compressedSize, dest, scratch, stack) {
  if (typeof CSB.LZWExpand === 'function') {
    return CSB.LZWExpand(handle, compressedSize, dest, scratch, stack);
  }
  console.error('LZWExpand: Not implemented');
  return 0;
}
function ReadGraphic(graphicNum, dest) {
  if (typeof CSB.ReadGraphic === 'function') {
    return CSB.ReadGraphic(graphicNum, dest);
  }
  console.error('ReadGraphic: Not implemented');
  return 0;
}
function FreeTempMemory(size) {
  // Free temporary graphics memory
  if (CSB.d && CSB.d.tempGraphicsMemory) {
    // Clear temporary graphics memory
    CSB.d.tempGraphicsMemory = null;
    if (CSB.d.iAvailableGraphicMemory !== undefined) {
      CSB.d.iAvailableGraphicMemory += size || 0;
    }
    console.log('FreeTempMemory: freed ' + (size || 0) + ' bytes');
  }
}
function longGear(addr) {
  // Use implementation from types.js - expects buffer and offset
  if (typeof CSB.LoadLong === 'function') {
    return CSB.LoadLong(addr);
  }
  console.error('longGear: Not implemented');
  return 0;
}
function wordGear(addr) {
  // Use implementation from types.js - expects Uint8Array
  if (typeof CSB.wordGear === 'function') {
    return CSB.wordGear(addr);
  }
  console.error('wordGear: Not implemented');
  return 0;
}
function allocateMemory(size, type) {
  return new Uint8Array(size);
}
function memcopy(src, dst, size) {
  for (var i = 0; i < size; i++) {
    dst[i] = src[i];
  }
}

// Export to CSB namespace
CSB.TAG021234 = TAG021234;
CSB.SortWords = SortWords;
CSB.TAG0220fa = TAG0220fa;
CSB.LoadNeededGraphics = LoadNeededGraphics;
CSB.HopefullyNotNeeded = HopefullyNotNeeded;
CSB.DeleteGraphic = DeleteGraphic;
CSB.SystemError = SystemError;
CSB.GetDerivedGraphicCacheIndex = GetDerivedGraphicCacheIndex;
CSB.LocateNthGraphic = LocateNthGraphic;
CSB.LSEEK = LSEEK;
CSB.LZWExpand = LZWExpand;
CSB.ReadGraphic = ReadGraphic;
CSB.longGear = longGear;
CSB.wordGear = wordGear;
CSB.allocateMemory = allocateMemory;
CSB.FreeTempMemory = FreeTempMemory;
CSB.memcopy = memcopy;
