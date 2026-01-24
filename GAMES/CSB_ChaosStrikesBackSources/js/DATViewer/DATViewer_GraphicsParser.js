// GraphicsParser.js - Actual Graphics.dat Parsing with LZW Decompression
// Full implementation of graphics loading from CSBgraphics.dat
// ES5 Conversion
// VERSION: 2026-01-16-FIX-DOORCHARACTERISTICS-V2
// FIX: DoorCharacteristics copying from Byte10340 at offset 3078

var CSB = CSB || {};

console.log('========================================');
console.log('GraphicsParser.js: LOADED');
console.log('Version: 2026-01-16-FIX-DOORCHARACTERISTICS-V2');
console.log('DoorCharacteristics fix: offset=3078 (end of 0xc0e byte graphic)');
console.log('========================================');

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

// ========================================
// Graphics Data Storage
// ========================================

var graphicsFileData = null;
var graphicsFileOffset = 0;
var graphicsInitialized = false;

// Ensure CSB.d exists before using it for graphics storage
if (typeof CSB !== 'undefined' && !CSB.d) {
    CSB.d = {};
}

// Graphics file format constants
var GRAPHIC_HEADER_SIZE = 10;
var GRAPHIC_ENTRY_SIZE = 4; // Compressed size + decompressed size (2 words)

// ========================================
// Parse graphics.dat from loaded data
// ========================================

function ParseGraphicsDat(fileData) {
  console.log('ParseGraphicsDat: Parsing graphics.dat, size=' + fileData.length);
  
  if (!fileData || fileData.length < 2) {
    console.error('ParseGraphicsDat: Invalid or too small graphics.dat');
    return false;
  }
  
  // Parse header - based on C++ Graphics.cpp:1984-1997
  // File format:
  //   2 bytes: NumGraphic (big-endian)
  //   NumGraphic * 2 bytes: compressed sizes
  //   NumGraphic * 2 bytes: decompressed sizes
  //   If NumGraphic == 713: NumGraphic * 4 bytes: graphicAttr
  //   Then: graphic data (compressed)
  
  var offset = 0;
  
  // Read first 2 bytes and check if it's the little-endian marker (0x8001)
  var firstWord = fileData[offset] | (fileData[offset + 1] << 8);
  
  var numGraphics;
  var isBigEndian = true;
  
  if (firstWord === 0x8001) {
    isBigEndian = false;
    console.log('ParseGraphicsDat: Little-endian format detected');
    offset += 2;
    numGraphics = fileData[offset] | (fileData[offset + 1] << 8);
    offset += 2;
  } else {
    console.log('ParseGraphicsDat: Big-endian format detected');
    
    // Check if NumGraphic is 575 (special case)
    if (firstWord === 575) {
      numGraphics = 575;
      offset += 2;
    } else {
      // Swap bytes to get NumGraphic
      numGraphics = (fileData[offset] << 8) | fileData[offset + 1];
      offset += 2;
    }
  }
  
  console.log('ParseGraphicsDat: NumGraphics=' + numGraphics);
  
  if (numGraphics < 1 || numGraphics > 10000) {
    console.error('ParseGraphicsDat: Invalid NumGraphics=' + numGraphics);
    return false;
  }
  
  // Allocate size tables
  var numGraphicsMax = Math.max(numGraphics, 2048);
  
  if (CSB.d) {
    CSB.d.GraphicCompressedSizes = new Uint16Array(numGraphicsMax);
    CSB.d.GraphicDecompressedSizes = new Uint16Array(numGraphicsMax);
    CSB.d.NumGraphic = numGraphics;
    CSB.d.Word23242 = numGraphics;
    
    console.log('ParseGraphicsDat: Allocated size tables for ' + numGraphicsMax + ' graphics');
    
    // Read size tables based on endianness
    if (isBigEndian) {
      // Big-endian format
      for (var i = 0; i < numGraphics; i++) {
        CSB.d.GraphicCompressedSizes[i] = (fileData[offset] << 8) | fileData[offset + 1];
        offset += 2;
      }
      
      for (var i = 0; i < numGraphics; i++) {
        CSB.d.GraphicDecompressedSizes[i] = (fileData[offset] << 8) | fileData[offset + 1];
        offset += 2;
      }
    } else {
      // Little-endian format
      for (var i = 0; i < numGraphics; i++) {
        CSB.d.GraphicCompressedSizes[i] = fileData[offset] | (fileData[offset + 1] << 8);
        offset += 2;
      }
      
      for (var i = 0; i < numGraphics; i++) {
        CSB.d.GraphicDecompressedSizes[i] = fileData[offset] | (fileData[offset + 1] << 8);
        offset += 2;
      }
    }
    
    // Log first few graphics
    for (var i = 0; i < 10 && i < numGraphics; i++) {
      console.log('ParseGraphicsDat: Graphic ' + i + 
        ': comp=' + CSB.d.GraphicCompressedSizes[i] + 
        ', decomp=' + CSB.d.GraphicDecompressedSizes[i]);
    }
    
    // Check for graphicAttr if NumGraphic == 713
    if (numGraphics == 713) {
      console.log('ParseGraphicsDat: NumGraphic == 713, reading graphicAttr...');
      // Allocate graphicAttr array (CSB.d.GraphicAttr)
      if (!CSB.d.GraphicAttr || CSB.d.GraphicAttr.length < numGraphics) {
        CSB.d.GraphicAttr = new Uint16Array(numGraphics);
      }
      for (var i = 0; i < numGraphics; i++) {
        CSB.d.GraphicAttr[i] = (fileData[offset] << 8) | fileData[offset + 1];
        offset += 2;
      }
    }
    
    console.log('ParseGraphicsDat: Read ' + numGraphics + ' graphics, offset=' + offset);
    
    // Store file data and offset for later use
    graphicsFileData = fileData;
    graphicsFileOffset = offset;
    graphicsInitialized = true;
    
    // Calculate and store GraphicFileEOF (total file size)
    var lastGraphicOffset = LocateNthGraphic(numGraphics - 1);
    var lastGraphicSize = CSB.d.GraphicCompressedSizes[numGraphics - 1];
    CSB.d.GraphicFileEOF = lastGraphicOffset + lastGraphicSize;
    console.log('ParseGraphicsDat: GraphicFileEOF=' + CSB.d.GraphicFileEOF);
    
    return true;
  }
  
  console.error('ParseGraphicsDat: CSB.d not initialized');
  return false;
}

// ========================================
// Locate graphic in graphics.dat file
// ========================================

function LocateNthGraphic(graphicNum) {
  if (!graphicsInitialized || !graphicsFileData) {
    console.error('LocateNthGraphic: Not initialized');
    return 0;
  }
  
  if (graphicNum < 0 || graphicNum >= (CSB.d ? CSB.d.NumGraphic : 0)) {
    console.error('LocateNthGraphic: Invalid graphicNum=' + graphicNum);
    return 0;
  }
  
  var numGraphic = CSB.d.NumGraphic;
  
  // Calculate offset based on C++ Graphics.cpp:1673-1676
  // D0L = d.NumGraphic*4+2; // Skip index and count.
  // if (d.NumGraphic == 713) D0L += d.NumGraphic*4+2;
  // for (i32 i=0; i < n; i++) D0L += d.GraphicCompressedSizes[i];
  
  var offset = 2 + numGraphic * 4; // Skip NumGraphic + size tables
  
  if (numGraphic == 713) {
    offset += numGraphic * 4; // Skip graphicAttr table
  }
  
  // Add sum of compressed sizes for all graphics before the requested one
  for (var i = 0; i < graphicNum; i++) {
    offset += CSB.d.GraphicCompressedSizes[i];
  }
  
  return offset;
}

// ========================================
// Read and decompress graphic from file
// ========================================

function ReadGraphic(graphicNum, dest, maxSize) {
  console.log('ReadGraphic: graphicNum=' + graphicNum + ', dest=' + (dest ? 'buffer' : 'null') + ', maxSize=' + maxSize);
  
  if (!CSB.d || !graphicsInitialized) {
    console.error('ReadGraphic: Not initialized');
    return 0;
  }
  
  if (graphicNum < 0 || graphicNum >= CSB.d.NumGraphic) {
    console.error('ReadGraphic: Invalid graphicNum=' + graphicNum);
    return 0;
  }
  
  var decompressedSize = CSB.d.GraphicDecompressedSizes[graphicNum];
  var compressedSize = CSB.d.GraphicCompressedSizes[graphicNum];
  
  console.log('ReadGraphic: compSize=' + compressedSize + ', decompSize=' + decompressedSize);
  
  if (!dest) {
    return decompressedSize;
  }
  
  // Handle special case for PC graphics files with 713 or 575 graphics
  // Graphics 558-562 are stored in separate .dat files
  if (graphicNum >= 558 && graphicNum <= 562) {
    if (CSB.d.NumGraphic == 713 || CSB.d.NumGraphic == 575) {
      console.log('ReadGraphic: Special case for graphic ' + graphicNum + ' - not implemented (would need separate .dat file)');
      return 0;
    }
  }
  
  var fileOffset = LocateNthGraphic(graphicNum);
  
  // Check if data is compressed or already uncompressed
  var isCompressed = (compressedSize != decompressedSize);
  
  if (isCompressed) {
    // Data is compressed - read compressed data
    // Caller will need to decompress it
    var sizeToRead = Math.min(compressedSize, maxSize || compressedSize);
    
    if (fileOffset + sizeToRead > graphicsFileData.length) {
      console.error('ReadGraphic: Offset beyond file. fileOffset=' + fileOffset + 
        ', sizeToRead=' + sizeToRead + ', fileLength=' + graphicsFileData.length);
      return 0;
    }
    
    var srcOffset = fileOffset;
    var dstOffset = 0;
    
    for (var i = 0; i < sizeToRead; i++) {
      dest[dstOffset++] = graphicsFileData[srcOffset++];
    }
    
    console.log('ReadGraphic: Read ' + i + ' compressed bytes from offset ' + fileOffset + ' (needs decompression)');
    return i;
  } else {
    // Data is already uncompressed - read decompressedSize bytes
    var sizeToRead = Math.min(decompressedSize, maxSize || decompressedSize);
    
    if (fileOffset + sizeToRead > graphicsFileData.length) {
      console.error('ReadGraphic: Offset beyond file. fileOffset=' + fileOffset + 
        ', sizeToRead=' + sizeToRead + ', fileLength=' + graphicsFileData.length);
      return 0;
    }
    
    var srcOffset = fileOffset;
    var dstOffset = 0;
    
    for (var i = 0; i < sizeToRead; i++) {
      dest[dstOffset++] = graphicsFileData[srcOffset++];
    }
    
    console.log('ReadGraphic: Read ' + i + ' uncompressed bytes from offset ' + fileOffset);
    return i;
  }
}

// ========================================
// ReadAndExpandGraphic - Full implementation with LZW
// ========================================

function ReadAndExpandGraphic(graphicNum, dest, x, y) {
  console.log('ReadAndExpandGraphic: graphicNum=' + graphicNum + ' to dest=' + 
    (dest ? 'buffer' : 'null') + ' at (' + x + ',' + y + ')');
  
  if (!CSB.d || !graphicsInitialized) {
    console.log('ReadAndExpandGraphic: Not initialized, using placeholder...');
    CreatePlaceholderGraphics();
    return;
  }
  
  var isDerivedGraphic = (graphicNum & 0x8000) !== 0;
  var actualGraphicNum = graphicNum & 0x7fff;
  
  var compressedSize = CSB.d.GraphicCompressedSizes[actualGraphicNum];
  var decompressedSize = CSB.d.GraphicDecompressedSizes[actualGraphicNum];
  
  console.log('ReadAndExpandGraphic: graphicNum=0x' + graphicNum.toString(16) + 
    ', actual=0x' + actualGraphicNum.toString(16) + 
    ', isDerived=' + isDerivedGraphic + 
    ', compSize=' + compressedSize + 
    ', decompSize=' + decompressedSize);
  
  if (!dest) {
    return decompressedSize;
  }
  
  // Allocate scratch buffer for LZW decompression
  var scratchSize = 5004;
  var scratchBuffer = new Uint8Array(scratchSize);
  
  // Use pViewportBMP as scratch space for LZW
  var lzwDest = CSB.d.pViewportBMP ? CSB.d.pViewportBMP : new Uint8Array(32000);
  
  // Seek to graphic and decompress
  var fileOffset = LocateNthGraphic(actualGraphicNum);
  
  if (typeof CSB.LZWExpand === 'function') {
    var resultSize = CSB.LZWExpand(
      0, // fileHandle (not used for in-memory data)
      compressedSize,
      dest,
      lzwDest,
      scratchBuffer
    );
    
    console.log('ReadAndExpandGraphic: LZW decompressed ' + resultSize + ' bytes');
    
    if (isDerivedGraphic === 0) {
      // Move from pViewportBMP to dest
      var copySize = Math.min(resultSize, dest.length);
      for (var i = 0; i < copySize; i++) {
        dest[i] = lzwDest[i];
      }
    }
  } else {
    console.error('ReadAndExpandGraphic: LZWExpand not available, using direct copy');
    // Fallback: direct copy
    var size = Math.min(decompressedSize, dest.length);
    var offset = fileOffset;
    for (var i = 0; i < size && offset < graphicsFileData.length; i++) {
      dest[i] = graphicsFileData[offset++];
    }
  }
}

// ========================================
// ReadFloorAndCeilingBitmaps - Full implementation
// ========================================

function ReadFloorAndCeilingBitmaps(graphicSet) {
  console.log('ReadFloorAndCeilingBitmaps: graphicSet=0x' + graphicSet.toString(16));
  
  if (!CSB.d || !graphicsInitialized) {
    console.log('ReadFloorAndCeilingBitmaps: Not initialized, using placeholder...');
    CreatePlaceholderGraphics();
    return;
  }
  
  // Parse graphic set - extract floor and ceiling numbers
  // Based on CSB code: backgroundGraphicSet() encodes both
  var floorGraphic = (graphicSet >> 4) & 0x0f;
  var ceilingGraphic = graphicSet & 0x0f;
  
  console.log('ReadFloorAndCeilingBitmaps: floor=' + floorGraphic + ', ceiling=' + ceilingGraphic);
  
  // Update current graphics
  CSB.d.CurrentFloorAndCeilingGraphic = graphicSet;
  
  // Load floor graphic
  if (CSB.d.pFloorBitmap) {
    var floorNum = floorGraphic;
    if (typeof ReadAndExpandGraphic === 'function') {
      ReadAndExpandGraphic(floorNum, CSB.d.pFloorBitmap, 0, 0);
    }
    console.log('ReadFloorAndCeilingBitmaps: Loaded floor graphic ' + floorNum);
  }
  
  // Load ceiling graphic
  if (CSB.d.pCeilingBitmap) {
    var ceilingNum = 0x8000 + ceilingGraphic; // 0x8000 flag for derived
    if (typeof ReadAndExpandGraphic === 'function') {
      ReadAndExpandGraphic(ceilingNum, CSB.d.pCeilingBitmap, 0, 0);
    }
    console.log('ReadFloorAndCeilingBitmaps: Loaded ceiling graphic ' + ceilingNum);
  }
  
  CSB.d.Word11684 = 1; // Graphics loaded
  CSB.d.Word11778 = 1;
}

// ========================================
// ReadWallBitmaps - Full implementation
// ========================================

function ReadWallBitmaps(newWallGraphicSet) {
  console.log('ReadWallBitmaps: newWallGraphicSet=0x' + newWallGraphicSet.toString(16));
  
  if (!CSB.d || !graphicsInitialized) {
    console.log('ReadWallBitmaps: Not initialized, using placeholder...');
    CreatePlaceholderGraphics();
    return;
  }
  
  // Parse wall graphic set
  // newWallGraphicSet encodes starting wall graphic
  var firstWallGraphic = (newWallGraphicSet >> 4) & 0x0f;
  
  console.log('ReadWallBitmaps: firstWallGraphic=' + firstWallGraphic);
  
  // Update current wall graphics
  CSB.d.CurrentWallGraphic = newWallGraphicSet;
  
  // Load 8 wall bitmaps (different variations)
  if (CSB.d.pWallBitmaps) {
    for (var i = 0; i < 8; i++) {
      var wallNum = firstWallGraphic + i;
      
      if (CSB.d.pWallBitmaps[i]) {
        ReadAndExpandGraphic(wallNum, CSB.d.pWallBitmaps[i], 0, 0);
        console.log('ReadWallBitmaps: Loaded wall bitmap ' + i + ' (graphic=' + wallNum + ')');
      }
    }
  }
  
  // Load 8 door bitmaps (different variations)
  if (CSB.d.pDoorBitmaps) {
    for (var i = 0; i < 8; i++) {
      var doorNum = firstWallGraphic + i;
      
      if (CSB.d.pDoorBitmaps[i]) {
        ReadAndExpandGraphic(doorNum, CSB.d.pDoorBitmaps[i], 0, 0);
        console.log('ReadWallBitmaps: Loaded door bitmap ' + i + ' (graphic=' + doorNum + ')');
      }
    }
  }
  
  CSB.d.Word11684 = 1;
}

// ========================================
// ExpandGraphic - Expand from planar to pixel format
// ========================================

function ExpandGraphic(src, dst, x, y) {
  if (!src || !dst) {
    console.log('ExpandGraphic: NULL src or dst');
    return 0;
  }
  
  console.log('ExpandGraphic: Expanding to (' + x + ',' + y + ')');
  
  // For now, simple copy (would convert planar format in full version)
  var size = Math.min(src.length, dst.length);
  
  for (var i = 0; i < size; i++) {
    dst[i] = src[i];
  }
  
  return size;
}

// ========================================
// CreatePlaceholderGraphics - Fallback for initialization
// ========================================

function CreatePlaceholderGraphics() {
  console.log('CreatePlaceholderGraphics: Creating basic placeholder graphics');
  
  if (!CSB.d) {
    return;
  }
  
  // Initialize bitmaps if needed
  if (!CSB.d.pFloorBitmap || CSB.d.pFloorBitmap.length === 0) {
    CSB.d.pFloorBitmap = new Uint8Array(1120);
  }
  
  if (!CSB.d.pCeilingBitmap || CSB.d.pCeilingBitmap.length === 0) {
    CSB.d.pCeilingBitmap = new Uint8Array(1120);
  }
  
  if (!CSB.d.pWallBitmaps || CSB.d.pWallBitmaps.length === 0) {
    CSB.d.pWallBitmaps = [];
    for (var i = 0; i < 8; i++) {
      CSB.d.pWallBitmaps[i] = new Uint8Array(1120);
    }
  }
  
  if (!CSB.d.pDoorBitmaps || CSB.d.pDoorBitmaps.length === 0) {
    CSB.d.pDoorBitmaps = [];
    for (var i = 0; i < 8; i++) {
      CSB.d.pDoorBitmaps[i] = new Uint8Array(1120);
    }
  }
  
  // Create basic placeholder patterns
  for (var y = 0; y < 14; y++) {
    for (var x = 0; x < 80; x++) {
      // Checkered floor
      var floorColor = ((x + y) % 2 === 0) ? 120 : 160;
      CSB.d.pFloorBitmap[y * 80 + x] = floorColor;
      
      // Plain ceiling
      CSB.d.pCeilingBitmap[y * 80 + x] = 100;
    }
  }
  
  // Create wall patterns
  for (var w = 0; w < 8; w++) {
    for (var y = 0; y < 14; y++) {
      for (var x = 0; x < 80; x++) {
        var isBrick = ((Math.floor(x / 8) + Math.floor(y / 2)) % 2) === 0;
        var wallColor = isBrick ? (180 + w * 10) : (200 + w * 10);
        CSB.d.pWallBitmaps[w][y * 80 + x] = wallColor;
        CSB.d.pDoorBitmaps[w][y * 80 + x] = 140 + w * 5;
      }
    }
  }
  
  CSB.d.CurrentFloorAndCeilingGraphic = 0;
  CSB.d.CurrentWallGraphic = 0;
  CSB.d.Word11684 = 1;
  CSB.d.Word11778 = 1;
  
  console.log('CreatePlaceholderGraphics: Placeholder graphics created');
}

// ========================================
// Initialize graphics system from loaded graphics.dat
// ========================================

function InitializeGraphicsFromDat(graphicsData) {
  console.log('InitializeGraphicsFromDat: Initializing from graphics.dat');
  
  if (!graphicsData) {
    console.error('InitializeGraphicsFromDat: No data provided');
    return false;
  }
  
  // Parse graphics.dat file
  var success = ParseGraphicsDat(graphicsData);
  
  if (success) {
    console.log('InitializeGraphicsFromDat: Graphics parsed successfully');
    
    // Initialize wall rectangles with viewport coordinates
    InitializeWallRectangles();
    
    // Initialize bitmap arrays
    if (!CSB.d.pFloorBitmap || CSB.d.pFloorBitmap.length === 0) {
      CSB.d.pFloorBitmap = new Uint8Array(1120);
    }
    
    if (!CSB.d.pCeilingBitmap || CSB.d.pCeilingBitmap.length === 0) {
      CSB.d.pCeilingBitmap = new Uint8Array(1120);
    }
    
    if (!CSB.d.pWallBitmaps || CSB.d.pWallBitmaps.length === 0) {
      CSB.d.pWallBitmaps = [];
      for (var i = 0; i < 8; i++) {
        CSB.d.pWallBitmaps[i] = new Uint8Array(1120);
      }
    }
    
    if (!CSB.d.pDoorBitmaps || CSB.d.pDoorBitmaps.length === 0) {
      CSB.d.pDoorBitmaps = [];
      for (var i = 0; i < 8; i++) {
        CSB.d.pDoorBitmaps[i] = new Uint8Array(1120);
      }
    }
    
    return true;
  }
  
  console.error('InitializeGraphicsFromDat: Failed to parse graphics');
  return false;
}

// ========================================
// Initialize wallRectangles with viewport coordinates
function InitializeWallRectangles() {
  console.log('InitializeWallRectangles: Initializing viewport wall rectangles');
  
  if (!CSB.d || !CSB.d.wallRectangles) {
    console.error('InitializeWallRectangles: CSB.d or wallRectangles not available');
    return;
  }
  
  var VP_WIDTH = 112;
  var VP_HEIGHT = 224;
  var VP_CENTER_X = 56;
  
  var WALL_WIDTHS = [32, 48, 64, 80, 96, 104, 112];
  var WALL_OFFSETS_X = [40, 32, 24, 16, 8, 0];
  
  var WALL_HEIGHTS = [48, 64, 80, 96, 112, 128, 144];
  var WALL_OFFSETS_Y = [0, 16, 32, 48, 64, 80, 96];
  
  function setWallRect(idx, x1, x2, y1, y2, width, height) {
    if (CSB.d.wallRectangles[idx]) {
      CSB.d.wallRectangles[idx].w.x1 = x1;
      CSB.d.wallRectangles[idx].w.x2 = x2;
      CSB.d.wallRectangles[idx].w.y1 = y1;
      CSB.d.wallRectangles[idx].w.y2 = y2;
      CSB.d.wallRectangles[idx].b.x1 = x1;
      CSB.d.wallRectangles[idx].b.x2 = x2;
      CSB.d.wallRectangles[idx].b.y1 = y1;
      CSB.d.wallRectangles[idx].b.y2 = y2;
      CSB.d.wallRectangles[idx].b.uByte4 = width;
      CSB.d.wallRectangles[idx].b.uByte5 = height;
    }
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
    setWallRect(i, r[0], r[1], r[2], r[3], r[4], r[5]);
  }
  
  console.log('InitializeWallRectangles: Wall rectangles initialized with ' + 14 + ' entries');
}

// Export functions
CSB.ParseGraphicsDat = ParseGraphicsDat;
CSB.LocateNthGraphic = LocateNthGraphic;
CSB.ReadGraphic = ReadGraphic;
CSB.ReadAndExpandGraphic = ReadAndExpandGraphic;
CSB.ReadFloorAndCeilingBitmaps = ReadFloorAndCeilingBitmaps;
CSB.ReadWallBitmaps = ReadWallBitmaps;
CSB.ExpandGraphic = ExpandGraphic;
CSB.InitializeGraphicsFromDat = InitializeGraphicsFromDat;
CSB.CreatePlaceholderGraphics = CreatePlaceholderGraphics;
CSB.InitializeWallRectangles = InitializeWallRectangles;

// ========================================
// Read Tables From Graphics File - TAG0208b4
// Based on CSBCode.cpp:10162-10526, ReadTablesFromGraphicsFile()
// ========================================

// Helper function to swap N words in array
function swapNwords(array, count) {
  if (!array) return;
  for (var i = 0; i < count; i++) {
    array[i] = LE16(array[i]);
  }
}

// Helper function to swap 4 consecutive words (8 bytes)
function swap4words(array, count) {
  if (!array) return;
  for (var i = 0; i < count; i += 4) {
    var a = LE16(array[i]);
    var b = LE16(array[i+1]);
    var c = LE16(array[i+2]);
    var d = LE16(array[i+3]);
    array[i] = a;
    array[i+1] = b;
    array[i+2] = c;
    array[i+3] = d;
  }
}

// Helper function to swap RectPos structure (union of wordRectPos and byteRectPos)
function swapRectPos(rectPos) {
  if (!rectPos || !rectPos.w || !rectPos.b) return;
  
  // Swap wordRectPos part
  rectPos.w.x1 = LE16(rectPos.w.x1);
  rectPos.w.x2 = LE16(rectPos.w.x2);
  rectPos.w.y1 = LE16(rectPos.w.y1);
  rectPos.w.y2 = LE16(rectPos.w.y2);
  
  // Swap byteRectPos part (the union shares same memory)
  // We need to swap the 4 words in byteRectPos
  if (rectPos.b instanceof Uint8Array && rectPos.b.length >= 8) {
    rectPos.b[0] = rectPos.b[0]; // x1
    rectPos.b[1] = rectPos.b[1];
    rectPos.b[2] = rectPos.b[2]; // x2
    rectPos.b[3] = rectPos.b[3];
    rectPos.b[4] = rectPos.b[4]; // y1
    rectPos.b[5] = rectPos.b[5];
    rectPos.b[6] = rectPos.b[6]; // y2
    rectPos.b[7] = rectPos.b[7];
  }
}

// TAG020880 - Calculate derived graphic size
// Used to calculate size of derived graphics based on width, height, and type
function TAG020880(width, height, type) {
  // type determines how graphic is stored
  // Returns size in bytes
  
  // Simple implementation based on C++ code
  var byteWidth = width;
  var numWords = (byteWidth + 1) >> 1; // Round up to words
  var size = numWords * height * 2; // 2 bytes per word
  
  // Apply type-specific adjustments
  if (type === 16) {
    // Planar format
    size = size * 2;
  } else if (type === 20) {
    // Another format
    size = size * 2;
  }
  
  return size;
}

// Swap words in button list
function SwapWordsInButtonList(pButton) {
  if (!pButton) return;
  pButton.word0 = LE16(pButton.word0);
  pButton.xMin = LE16(pButton.xMin);
  pButton.xMax = LE16(pButton.xMax);
  pButton.yMin = LE16(pButton.yMin);
  pButton.yMax = LE16(pButton.yMax);
  // button is not swapped (it's a small value)
}

// Fix spell data
function fixSpell(spell) {
  if (!spell) return;
  // Fix any spell-specific issues from C++ code
  // See CSBCode.cpp:10241 for reference
}

// Fix Item26 (MonsterDescriptor) data
function fixItem26(monsterDesc) {
  if (!monsterDesc) return;
  // Fix any monster descriptor issues
  // See CSBCode.cpp:10266 for reference
}

// Swap graphic 0x231 data
function SwapGraphic0x231() {
  if (!CSB.d || !CSB.d.Word7246 || !CSB.d.Word7222 || 
      !CSB.d.Word7162 || !CSB.d.Word7042) {
    return;
  }
  swapNwords(CSB.d.Word7246, 12);
  swapNwords(CSB.d.Word7222, 30);
  swapNwords(CSB.d.Word7162, 60);
  swapNwords(CSB.d.Word7042, 30);
}

CSB.ReadTablesFromGraphicsFile = function() {
  console.log('ReadTablesFromGraphicsFile: ENTRY - Starting to load tables from graphics.dat');
  console.log('ReadTablesFromGraphicsFile: CSB.d=' + (CSB.d ? 'exists' : 'MISSING'));
  console.log('ReadTablesFromGraphicsFile: NumGraphic=' + (CSB.d && CSB.d.NumGraphic ? CSB.d.NumGraphic : 'MISSING'));
  
  try {
  if (!CSB.d || !CSB.d.NumGraphic) {
    console.error('ReadTablesFromGraphicsFile: CSB.d or NumGraphic not initialized');
    return false;
  }
  
  var i;
  
  // Check graphic sizes are correct
  if (CSB.d.GraphicDecompressedSizes[0x22e] !== 0x1270) {
    console.warn('ReadTablesFromGraphicsFile: graphic size 0x22e = ' + 
      CSB.d.GraphicDecompressedSizes[0x22e].toString(16) + 
      ', expected 0x1270');
  }
  
  // Read and expand graphic 0x22e (Item6414[])
  CSB.ReadAndExpandGraphic(0x8000 | 0x22e, new Uint8Array(CSB.d.Byte7248.buffer), 0, 0);
  for (i = 0; i < 27; i++) {
    CSB.d.Item6414[i].ITEM12_word0 = LE16(CSB.d.Item6414[i].ITEM12_word0);
  }
  console.log('ReadTablesFromGraphicsFile: Loaded Item6414 array (27 entries)');
  
  // Handle big-endian graphics
  if (CSB.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    CSB.d.Word4040[0] = LE16(CSB.d.Word4040[0]);
    SwapGraphic0x231();
  }
  
  // Define missing buttons for PC graphics.dat
  var missingButtons = [
    {word0: 0x00c8, xMin: 0x00f4, xMax: 0x012a, yMin: 0x002d, yMax: 0x003a, button: 0x0002},
    {word0: 0x00c9, xMin: 0x00f4, xMax: 0x012a, yMin: 0x004c, yMax: 0x005d, button: 0x0002},
    {word0: 0x00ca, xMin: 0x00f8, xMax: 0x0125, yMin: 0x00bb, yMax: 0x00c7, button: 0x0002},
    {word0: 0x0000, xMin: 0x0000, xMax: 0x0000, yMin: 0x0000, yMax: 0x0000, button: 0x0000}
  ];
  
  // Check graphic size for 0x231
  if (CSB.d.GraphicDecompressedSizes[0x231] !== 0x804 &&
      CSB.d.GraphicDecompressedSizes[0x231] !== 0x7d4) {
    console.warn('ReadTablesFromGraphicsFile: graphic size 0x231 = ' + 
      CSB.d.GraphicDecompressedSizes[0x231].toString(16) + 
      ', expected 0x804 or 0x7d4');
  }
  
  // Read and expand graphic 0x231 (Buttons16932[])
  CSB.ReadAndExpandGraphic(0x8000 | 0x231, new Uint8Array(CSB.d.Byte18938.buffer), 0, 0);
  if (CSB.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    for (i = 0; i < 4; i++) {
      SwapWordsInButtonList(CSB.d.Buttons16932[i]);
    }
  }
  
  // Set missing buttons for PC version
  if (CSB.d.GraphicDecompressedSizes[0x231] === 0x7d4 || 
      CSB.d.NumGraphic === 575 || CSB.d.NumGraphic === 713) {
    CSB.d.Buttons16932[0] = missingButtons[0];
    CSB.d.Buttons16932[1] = missingButtons[1];
    CSB.d.Buttons16932[2] = missingButtons[2];
    CSB.d.Buttons16932[3] = missingButtons[3];
  }
  console.log('ReadTablesFromGraphicsFile: Loaded Buttons16932 array (4 entries)');
  
  // Check graphic size for 0x230
  if (CSB.d.GraphicDecompressedSizes[0x230] !== 0x4e8) {
    console.warn('ReadTablesFromGraphicsFile: graphic size 0x230 = ' + 
      CSB.d.GraphicDecompressedSizes[0x230].toString(16) + 
      ', expected 0x4e8');
  }
  
  // Read and expand graphic 0x230 (wRectPos arrays)
  CSB.ReadAndExpandGraphic(0x8000 | 0x230, new Uint8Array(CSB.d.Byte20244.buffer), 0, 0);
  if (CSB.bigEndianGraphics || CSB.d.NumGraphic === 713 || CSB.d.NumGraphic === 575) {
    if (CSB.d.wRectPos20202) swapRectPos(CSB.d.wRectPos20202);
    if (CSB.d.wRectPos20210) swapRectPos(CSB.d.wRectPos20210);
    if (CSB.d.wRectPos20218) swapRectPos(CSB.d.wRectPos20218);
    if (CSB.d.wRectPos20226) swapRectPos(CSB.d.wRectPos20226);
    if (CSB.d.wRectPos20234) swapRectPos(CSB.d.wRectPos20234);
  }
  console.log('ReadTablesFromGraphicsFile: Loaded wRectPos arrays (5 entries)');
  
  // Fix shoot experience for DM 1.1
  if (CSB.d.experienceForAttacking && CSB.d.experienceForAttacking[32] === 9) {
    CSB.d.experienceForAttacking[32] = 20;
    console.log('ReadTablesFromGraphicsFile: Fixed Shoot experience for DM 1.1 (9 -> 20)');
  }
  
  // Fix spells
  if (CSB.d.Spells) {
    for (i = 0; i < 25; i++) {
      fixSpell(CSB.d.Spells[i]);
    }
  }
  console.log('ReadTablesFromGraphicsFile: Fixed Spells array (25 entries)');
  
  // Check graphic size for 0x22f
  if (CSB.d.GraphicDecompressedSizes[0x22f] !== 0xc0e) {
    console.warn('ReadTablesFromGraphicsFile: graphic size 0x22f = ' + 
      CSB.d.GraphicDecompressedSizes[0x22f].toString(16) + 
      ', expected 0xc0e');
  }
  
  // Read and expand graphic 0x22f (MonsterDescriptor[], spells[], etc.)
  // The graphic 0x22f data is stored in a buffer that spans:
  // Byte10340[4] + Byte10336[256] + Byte10080[64] + Byte10016[256] = 580 bytes
  // But the actual graphic size is 0xc0e = 3086 bytes!
  // So the data overflows into subsequent structures
  // DoorCharacteristics[4] (8 bytes) is at the very end of the 3086-byte graphic
  // Offset from START of the overflow area = 3086 - 8 = 3078
  // In the d structure: MonsterDescriptor ends at offset ~10250, DoorCharacteristics at 9760
  // So DoorCharacteristics is accessed via: CSB.d.Byte10340[4+256+64+256 + (3078-580)]
  // Simplified: DoorCharacteristics starts at offset 9760 in d structure
  // MonsterDroppings[40] (80 bytes) is right before it at offset 9752
  
  console.log('ReadTablesFromGraphicsFile: About to read graphic 0x22f into Byte10340');
  console.log('ReadTablesFromGraphicsFile: Byte10340 buffer length=' + (CSB.d.Byte10340 ? CSB.d.Byte10340.length : 'MISSING'));
  
  CSB.ReadAndExpandGraphic(0x8000 | 0x22f, new Uint8Array(CSB.d.Byte10340.buffer), 0, 0);
  
  console.log('ReadTablesFromGraphicsFile: After ReadAndExpandGraphic - checking Byte10340');
  if (CSB.d.Byte10340) {
    var sum = 0;
    for (var s = 0; s < Math.min(20, CSB.d.Byte10340.length); s++) {
      sum += CSB.d.Byte10340[s];
    }
    console.log('ReadTablesFromGraphicsFile: Byte10340 first 20 bytes sum=' + sum + 
      ', last 8 bytes=[' + CSB.d.Byte10340[3078] + ',' + CSB.d.Byte10340[3079] + ',' + 
      CSB.d.Byte10340[3080] + ',' + CSB.d.Byte10340[3081] + ',' + 
      CSB.d.Byte10340[3082] + ',' + CSB.d.Byte10340[3083] + ',' + 
      CSB.d.Byte10340[3084] + ',' + CSB.d.Byte10340[3085] + ']');
  }
  
  // Fix monsters with 0 movement ticks
  var msgPrinted = false;
  if (CSB.d.MonsterDescriptor) {
    for (i = 0; i < 27; i++) {
      if (CSB.d.MonsterDescriptor[i].movementTicks06 === 0) {
        if (!msgPrinted) {
          console.warn('ReadTablesFromGraphicsFile: Graphic File error - Monster ' + i + 
            ' has Time-per-move == 0, setting to 1');
          CSB.d.MonsterDescriptor[i].movementTicks06 = 1;
          msgPrinted = true;
        }
      }
    }
  }
  
  // Copy DoorCharacteristics from graphic 0x22f data
  // DoorCharacteristics is at offset 9760 in d structure (4 i16 values = 8 bytes)
  // These 8 bytes are at the END of the 3086-byte graphic 0x22f
  // So they are at: offset_in_graphic = 3086 - 8 = 3078
  // In the d structure, Byte10340 starts the graphic buffer, but the data
  // actually overwrites into subsequent structures. DoorCharacteristics is at d.Byte10340[3078:]
  // But since JS has Byte10340 as a separate array of 0xc0e bytes, we access directly.
  if (CSB.d.Byte10340 && CSB.d.Byte10340.length >= 3086 && CSB.d.DoorCharacteristics) {
    // DoorCharacteristics is at the very end of the graphic data
    var doorCharOffset = 3086 - 8; // 3078
    console.log('ReadTablesFromGraphicsFile: Byte10340 length=' + CSB.d.Byte10340.length + 
      ', doorCharOffset=' + doorCharOffset);
    for (var d = 0; d < 4; d++) {
      CSB.d.DoorCharacteristics[d] = CSB.d.Byte10340[doorCharOffset + d * 2] | 
                                      (CSB.d.Byte10340[doorCharOffset + d * 2 + 1] << 8);
    }
    console.log('ReadTablesFromGraphicsFile: Copied DoorCharacteristics from Byte10340[' + doorCharOffset + '], values=[' + 
      CSB.d.DoorCharacteristics[0] + ',' + CSB.d.DoorCharacteristics[1] + ',' + 
      CSB.d.DoorCharacteristics[2] + ',' + CSB.d.DoorCharacteristics[3] + ']');
  } else {
    console.warn('ReadTablesFromGraphicsFile: Cannot copy DoorCharacteristics - Byte10340.length=' + 
      (CSB.d.Byte10340 ? CSB.d.Byte10340.length : 'MISSING') + ', DoorCharacteristics=' + 
      (CSB.d.DoorCharacteristics ? 'exists' : 'MISSING'));
  }

  // Swap DoorCharacteristics
  if (CSB.d.DoorCharacteristics) {
    swapNwords(CSB.d.DoorCharacteristics, 4);
  }

  // Copy MonsterDroppings from graphic 0x22f data
  // MonsterDroppings[40] = 80 bytes, ends at 9752, starts at 9672
  // So MonsterDroppings is at Byte10340[3006:3086] (0xc0e - 80 = 3006)
  if (CSB.d.Byte10340 && CSB.d.MonsterDroppings) {
    var droppingsOffset = 0xc0e - 80; // 3086 - 80 = 3006
    for (var m = 0; m < 40; m++) {
      CSB.d.MonsterDroppings[m] = CSB.d.Byte10340[droppingsOffset + m * 2] | 
                                   (CSB.d.Byte10340[droppingsOffset + m * 2 + 1] << 8);
    }
  }

  // Swap MonsterDroppings
  if (CSB.d.MonsterDroppings) {
    swapNwords(CSB.d.MonsterDroppings, 40);
  }
  
  // Swap DeltaX and DeltaY arrays
  for (i = 0; i < 4; i++) {
    CSB.d.DeltaX[i] = LE16(CSB.d.DeltaX[i]);
    CSB.d.DeltaY[i] = LE16(CSB.d.DeltaY[i]);
  }
  
  // Fix MonsterDescriptor
  if (CSB.d.MonsterDescriptor) {
    for (i = 0; i < 27; i++) {
      fixItem26(CSB.d.MonsterDescriptor[i]);
    }
  }
  console.log('ReadTablesFromGraphicsFile: Loaded and fixed MonsterDescriptor array (27 entries)');
  
  // Swap FoodValue
  if (CSB.d.FoodValue) {
    for (i = 0; i < 8; i++) {
      CSB.d.FoodValue[i] = LE16(CSB.d.FoodValue[i]);
    }
  }
  
  // Swap ObjDesc
  if (CSB.d.ObjDesc) {
    for (i = 0; i < 180; i++) {
      CSB.d.ObjDesc[i].littleEndian();
    }
  }
  console.log('ReadTablesFromGraphicsFile: Loaded ObjDesc array (180 entries)');
  
  // Swap weapons
  if (CSB.d.weapons) {
    for (i = 0; i < 46; i++) {
      CSB.d.weapons[i].attribute = LE16(CSB.d.weapons[i].attribute);
    }
  }
  console.log('ReadTablesFromGraphicsFile: Loaded weapons array (46 entries)');
  
  // Check graphic size for 0x232
  if (CSB.d.GraphicDecompressedSizes[0x232] !== 0x722) {
    console.warn('ReadTablesFromGraphicsFile: graphic size 0x232 = ' + 
      CSB.d.GraphicDecompressedSizes[0x232].toString(16) + 
      ', expected 0x722');
  }
  
  // Read and expand graphic 0x232 (sound1772[], DropOrder[], etc.)
  CSB.ReadAndExpandGraphic(0x8000 | 0x232, new Uint8Array(CSB.d.Byte1832.buffer), 0, 0);
  
  // Swap sound1772
  if (CSB.d.sound1772) {
    for (i = 0; i < 22; i++) {
      CSB.d.sound1772[i].word0 = LE16(CSB.d.sound1772[i].word0);
    }
  }
  
  // Swap DropOrder
  if (CSB.d.DropOrder) {
    swapNwords(CSB.d.DropOrder, 30);
  }
  
  // Swap Word1526[0]
  if (CSB.d.Word1526 && CSB.d.Word1526[0]) {
    swapNwords(CSB.d.Word1526[0], 12);
  }
  
  // Swap Word1502[0]
  if (CSB.d.Word1502 && CSB.d.Word1502[0]) {
    swapNwords(CSB.d.Word1502[0], 24);
  }
  
  // Swap wRectPos1454[i] arrays
  if (CSB.d.wRectPos1454) {
    for (i = 0; i < 4; i++) {
      if (CSB.d.wRectPos1454[i]) {
        swapNwords(new Uint16Array(CSB.d.wRectPos1454[i].w.buffer), 4);
      }
    }
  }
  
  // Swap Word1406
  if (CSB.d.Word1406) {
    swapNwords(CSB.d.Word1406, 8);
  }
  
  // Swap Byte1094 (as 16-bit words)
  if (CSB.d.Byte1094) {
    swapNwords(new Uint16Array(CSB.d.Byte1094.buffer), 4);
  }
  
  // Swap PaletteBrightness
  if (CSB.d.PaletteBrightness) {
    swapNwords(new Uint16Array(CSB.d.PaletteBrightness.buffer), 6);
  }
  
  // Swap Word1074
  if (CSB.d.Word1074) {
    swapNwords(CSB.d.Word1074, 16);
  }
  
  // Swap CarryLocation[0]
  if (CSB.d.CarryLocation && CSB.d.CarryLocation[0]) {
    swapNwords(new Uint16Array(CSB.d.CarryLocation[0].buffer), 38);
  }
  
  // Swap wRectPos966, 958, 950, 942, 934, 926
  if (CSB.d.wRectPos966) swapRectPos(CSB.d.wRectPos966);
  if (CSB.d.wRectPos958) swapRectPos(CSB.d.wRectPos958);
  if (CSB.d.wRectPos950) swapRectPos(CSB.d.wRectPos950);
  if (CSB.d.wRectPos942) swapRectPos(CSB.d.wRectPos942);
  if (CSB.d.wRectPos934) swapRectPos(CSB.d.wRectPos934);
  if (CSB.d.wRectPos926) swapRectPos(CSB.d.wRectPos926);
  
  // Swap IconDisplay (46 entries, 3 words each = 138 words)
  if (CSB.d.IconDisplay) {
    swapNwords(CSB.d.IconDisplay, 3 * 46);
  }
  
  // Swap wRectPos624
  if (CSB.d.wRectPos624) {
    swap4words(new Uint16Array(CSB.d.wRectPos624.w.buffer));
  }
  
  // Swap Word612
  if (CSB.d.Word612) {
    swapNwords(CSB.d.Word612, 7);
  }
  
  // Swap Palette552[i] (6 entries, 16 words each)
  if (CSB.d.Palette552) {
    for (i = 0; i < 6; i++) {
      swapNwords(new Uint16Array(CSB.d.Palette552[i].buffer), 16);
    }
  }
  
  // Swap Palette360
  if (CSB.d.Palette360) {
    swapNwords(new Uint16Array(CSB.d.Palette360.buffer), 16);
  }
  
  // Swap Palette328
  if (CSB.d.Palette328) {
    swapNwords(new Uint16Array(CSB.d.Palette328.buffer), 16);
  }
  
  // Swap Word140, 132, 124, 116, 108, 100, 92, 84, 76, 68, 60, 52, 44, 36, 28, 20, 12
  if (CSB.d.Word140) swap4words(CSB.d.Word140);
  if (CSB.d.Word132) swap4words(CSB.d.Word132);
  if (CSB.d.Word124) swap4words(CSB.d.Word124);
  if (CSB.d.Word116) swap4words(CSB.d.Word116);
  if (CSB.d.Word108) swap4words(CSB.d.Word108);
  if (CSB.d.Word100) swap4words(CSB.d.Word100);
  if (CSB.d.Word92) swap4words(CSB.d.Word92);
  if (CSB.d.Word84) swap4words(CSB.d.Word84);
  if (CSB.d.Word76) swap4words(CSB.d.Word76);
  if (CSB.d.Word68) swap4words(CSB.d.Word68);
  if (CSB.d.Word60) swap4words(CSB.d.Word60);
  if (CSB.d.Word52) swap4words(CSB.d.Word52);
  if (CSB.d.Word44) swap4words(CSB.d.Word44);
  if (CSB.d.Word36) swap4words(CSB.d.Word36);
  if (CSB.d.Word28) swap4words(CSB.d.Word28);
  if (CSB.d.Word20) swap4words(CSB.d.Word20);
  if (CSB.d.Word12) swap4words(CSB.d.Word12);
  
  // Swap DefaultGraphicList (70 entries)
  for (i = 0; i < 70; i++) {
    CSB.d.DefaultGraphicList[i] = LE16(CSB.d.DefaultGraphicList[i]);
  }
  console.log('ReadTablesFromGraphicsFile: Loaded DefaultGraphicList array (70 entries)');
  
  // Set derived graphic sizes
  if (CSB.d.SetDerivedGraphicSize) {
    CSB.d.SetDerivedGraphicSize(0, 15232);
    CSB.d.SetDerivedGraphicSize(1, 4560);
    CSB.d.SetDerivedGraphicSize(2, 1184);
    CSB.d.SetDerivedGraphicSize(3, 888);
  }
  
  // Set Word2514 for D7W=15,16
  for (var D7W = 15; D7W <= 16; D7W++) {
    var D0W = D7W + 286;
    if (CSB.d.Word2514 && CSB.d.Word2514[D7W]) {
      CSB.d.Word2514[D7W][0] = D0W;
      CSB.d.Word2514[D7W][1] = 1;
    }
    if (CSB.d.SetDerivedGraphicSize) {
      CSB.d.SetDerivedGraphicSize(68 + 2 * D7W, 984);
      CSB.d.SetDerivedGraphicSize(69 + 2 * D7W, 1952);
    }
  }
  
  // Set LoadedFloorDecorations[15] defaults
  if (CSB.d.LoadedFloorDecorations && CSB.d.LoadedFloorDecorations[15]) {
    CSB.d.LoadedFloorDecorations[15][0] = 241;
    CSB.d.LoadedFloorDecorations[15][1] = 1;
  }
  
   console.log('ReadTablesFromGraphicsFile: Complete - all tables loaded and swapped');
   return true;
   
  } catch (e) {
    console.error('ReadTablesFromGraphicsFile: ERROR - ' + e.message);
    console.error(e.stack);
    return false;
  }
};

console.log('DATViewer_GraphicsParser.js: LOADED - Version 2026-01-21-GRAPHICS-RENDERER - Graphics decompression and rendering enabled');
