// GraphicsParser_DM.js - Dungeon Master graphics.dat parsing
// DM format: 563 graphics, big-endian
// ES5 Conversion

var CSB = CSB || {};

console.log('GraphicsParser_DM.js: LOADED - DM (Dungeon Master) specific graphics parser');

// ========================================
// Helper Functions
// ========================================

// Big-endian word read
function BE16(array, offset) {
  return (array[offset] << 8) | array[offset + 1];
}

// Little-endian word read
function LE16(array, offset) {
  return array[offset] | (array[offset + 1] << 8);
}

// ========================================
// Graphics Data Storage (DM format)
// ========================================

var graphicsFileData = null;
var graphicsFileOffset = 0;
var graphicsInitialized = false;

// Graphics file format constants
var GRAPHIC_HEADER_SIZE = 10;

// ========================================
// Parse graphics.dat (DM format)
// ========================================

function ParseGraphicsDat_DM(fileData) {
  console.log('ParseGraphicsDat_DM: Parsing DM graphics.dat, size=' + fileData.length);

  if (!fileData || fileData.length < 4) {
    console.error('ParseGraphicsDat_DM: Invalid or too small graphics.dat');
    return false;
  }

  var offset = 0;

  // DM format is always big-endian
  // File format:
  //   2 bytes: NumGraphic (big-endian)
  //   NumGraphic * 2 bytes: compressed sizes (big-endian)
  //   NumGraphic * 2 bytes: decompressed sizes (big-endian)

  var firstWord = BE16(fileData, offset);
  console.log('ParseGraphicsDat_DM: First word = 0x' + firstWord.toString(16));

  var numGraphics = firstWord;
  offset += 2;

  console.log('ParseGraphicsDat_DM: NumGraphics=' + numGraphics + ' (DM format)');

  if (numGraphics < 1 || numGraphics > 10000) {
    console.error('ParseGraphicsDat_DM: Invalid NumGraphics=' + numGraphics);
    return false;
  }

  // Allocate size tables
  var numGraphicsMax = numGraphics + 100;

  if (!CSB.d) {
    CSB.d = {};
  }

  CSB.d.GraphicCompressedSizes = new Uint16Array(numGraphicsMax);
  CSB.d.GraphicDecompressedSizes = new Uint16Array(numGraphicsMax);
  CSB.d.NumGraphic = numGraphics;

  console.log('ParseGraphicsDat_DM: Allocated size tables for ' + numGraphicsMax + ' graphics');

  // Read compressed sizes (big-endian)
  for (var i = 0; i < numGraphics; i++) {
    CSB.d.GraphicCompressedSizes[i] = BE16(fileData, offset);
    offset += 2;
  }

  // Read decompressed sizes (big-endian)
  for (var i = 0; i < numGraphics; i++) {
    CSB.d.GraphicDecompressedSizes[i] = BE16(fileData, offset);
    offset += 2;
  }

  // Log first few graphics
  for (var i = 0; i < Math.min(10, numGraphics); i++) {
    console.log('ParseGraphicsDat_DM: Graphic ' + i +
      ': comp=' + CSB.d.GraphicCompressedSizes[i] +
      ', decomp=' + CSB.d.GraphicDecompressedSizes[i]);
  }

  console.log('ParseGraphicsDat_DM: Read ' + numGraphics + ' graphics, offset=' + offset);

  // Store file data and offset for later use
  graphicsFileData = fileData;
  graphicsFileOffset = offset;
  graphicsInitialized = true;

  // Calculate and store GraphicFileEOF (total file size)
  var lastGraphicOffset = LocateNthGraphic_DM(numGraphics - 1);
  var lastGraphicSize = CSB.d.GraphicCompressedSizes[numGraphics - 1];
  CSB.d.GraphicFileEOF = lastGraphicOffset + lastGraphicSize;
  console.log('ParseGraphicsDat_DM: GraphicFileEOF=' + CSB.d.GraphicFileEOF);

  return true;
}

// ========================================
// Locate graphic in graphics.dat file (DM format)
// ========================================

function LocateNthGraphic_DM(graphicNum) {
  if (!graphicsInitialized || !graphicsFileData) {
    console.error('LocateNthGraphic_DM: Not initialized');
    return 0;
  }

  if (graphicNum < 0 || graphicNum >= (CSB.d ? CSB.d.NumGraphic : 0)) {
    console.error('LocateNthGraphic_DM: Invalid graphicNum=' + graphicNum);
    return 0;
  }

  var numGraphic = CSB.d.NumGraphic;

  // Calculate offset
  // D0L = d.NumGraphic*4+2; // Skip index (2 bytes) + size tables (NumGraphic * 4)
  var offset = 2 + numGraphic * 4;

  // Add sum of compressed sizes for all graphics before the requested one
  for (var i = 0; i < graphicNum; i++) {
    offset += CSB.d.GraphicCompressedSizes[i];
  }

  return offset;
}

// ========================================
// Read and decompress graphic from file (DM format)
// ========================================

function ReadGraphic_DM(graphicNum, dest, maxSize) {
  console.log('ReadGraphic_DM: graphicNum=' + graphicNum + ', dest=' + (dest ? 'buffer' : 'null') + ', maxSize=' + maxSize);

  if (!CSB.d || !graphicsInitialized) {
    console.error('ReadGraphic_DM: Not initialized');
    return 0;
  }

  if (graphicNum < 0 || graphicNum >= CSB.d.NumGraphic) {
    console.error('ReadGraphic_DM: Invalid graphicNum=' + graphicNum);
    return 0;
  }

  var decompressedSize = CSB.d.GraphicDecompressedSizes[graphicNum];
  var compressedSize = CSB.d.GraphicCompressedSizes[graphicNum];

  console.log('ReadGraphic_DM: compSize=' + compressedSize + ', decompSize=' + decompressedSize);

  if (!dest) {
    return decompressedSize;
  }

  var fileOffset = LocateNthGraphic_DM(graphicNum);

  // Check if data is compressed or already uncompressed
  var isCompressed = (compressedSize !== decompressedSize);

  if (isCompressed) {
    // Data is compressed - read compressed data
    var sizeToRead = Math.min(compressedSize, maxSize || compressedSize);

    if (fileOffset + sizeToRead > graphicsFileData.length) {
      console.error('ReadGraphic_DM: Offset beyond file');
      return 0;
    }

    for (var i = 0; i < sizeToRead; i++) {
      dest[i] = graphicsFileData[fileOffset + i];
    }

    console.log('ReadGraphic_DM: Read ' + sizeToRead + ' compressed bytes from offset ' + fileOffset);
    return sizeToRead;
  } else {
    // Data is already uncompressed
    var sizeToRead = Math.min(decompressedSize, maxSize || decompressedSize);

    if (fileOffset + sizeToRead > graphicsFileData.length) {
      console.error('ReadGraphic_DM: Offset beyond file');
      return 0;
    }

    for (var i = 0; i < sizeToRead; i++) {
      dest[i] = graphicsFileData[fileOffset + i];
    }

    console.log('ReadGraphic_DM: Read ' + sizeToRead + ' uncompressed bytes from offset ' + fileOffset);
    return sizeToRead;
  }
}

// ========================================
// ReadAndExpandGraphic - Full implementation with LZW (DM format)
// ========================================

function ReadAndExpandGraphic_DM(graphicNum, dest, x, y) {
  console.log('ReadAndExpandGraphic_DM: graphicNum=' + graphicNum + ' to dest=' +
    (dest ? 'buffer' : 'null') + ' at (' + x + ',' + y + ')');

  if (!CSB.d || !graphicsInitialized) {
    console.log('ReadAndExpandGraphic_DM: Not initialized');
    return 0;
  }

  var isDerivedGraphic = (graphicNum & 0x8000) !== 0;
  var actualGraphicNum = graphicNum & 0x7fff;

  var compressedSize = CSB.d.GraphicCompressedSizes[actualGraphicNum];
  var decompressedSize = CSB.d.GraphicDecompressedSizes[actualGraphicNum];

  console.log('ReadAndExpandGraphic_DM: graphicNum=0x' + graphicNum.toString(16) +
    ', actual=0x' + actualGraphicNum.toString(16) +
    ', isDerived=' + isDerivedGraphic +
    ', compSize=' + compressedSize +
    ', decompSize=' + decompressedSize);

  if (!dest) {
    return decompressedSize;
  }

  var fileOffset = LocateNthGraphic_DM(actualGraphicNum);

  if (typeof CSB.LZWExpand === 'function') {
    // Create a wrapper to pass compressed data from file
    var compressedData = new Uint8Array(compressedSize);
    for (var i = 0; i < compressedSize; i++) {
      compressedData[i] = graphicsFileData[fileOffset + i];
    }

    // Allocate scratch buffer for LZW
    var scratchSize = 5004;
    var scratchBuffer = new Uint8Array(scratchSize);

    // Use pViewportBMP as scratch space for LZW
    var lzwDest = CSB.d.pViewportBMP ? CSB.d.pViewportBMP : new Uint8Array(32000);

    var resultSize = CSB.LZWExpand(
      compressedData,
      compressedSize,
      lzwDest,
      scratchBuffer
    );

    console.log('ReadAndExpandGraphic_DM: LZW decompressed ' + resultSize + ' bytes');

    if (isDerivedGraphic === 0) {
      // Move from lzwDest to dest
      var copySize = Math.min(resultSize, dest.length);
      for (var i = 0; i < copySize; i++) {
        dest[i] = lzwDest[i];
      }
    }

    return resultSize;
  } else {
    console.error('ReadAndExpandGraphic_DM: LZWExpand not available');
    return 0;
  }
}

// ========================================
// Initialize graphics system from loaded graphics.dat (DM format)
// ========================================

function InitializeGraphicsFromDat_DM(graphicsData) {
  console.log('InitializeGraphicsFromDat_DM: Initializing from DM graphics.dat');

  if (!graphicsData) {
    console.error('InitializeGraphicsFromDat_DM: No data provided');
    return false;
  }

  // Parse graphics.dat file
  var success = ParseGraphicsDat_DM(graphicsData);

  if (success) {
    console.log('InitializeGraphicsFromDat_DM: Graphics parsed successfully');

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

  console.error('InitializeGraphicsFromDat_DM: Failed to parse graphics');
  return false;
}

// Export functions
CSB.ParseGraphicsDat_DM = ParseGraphicsDat_DM;
CSB.LocateNthGraphic_DM = LocateNthGraphic_DM;
CSB.ReadGraphic_DM = ReadGraphic_DM;
CSB.ReadAndExpandGraphic_DM = ReadAndExpandGraphic_DM;
CSB.InitializeGraphicsFromDat_DM = InitializeGraphicsFromDat_DM;

console.log('GraphicsParser_DM.js: LOADED - DM (Dungeon Master) graphics parser ready');
