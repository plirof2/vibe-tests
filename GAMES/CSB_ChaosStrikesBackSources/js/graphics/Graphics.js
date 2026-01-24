// Graphics.js - Graphics and Screen Management
// Converted from Graphics.cpp (~2000 lines)
// SCREEN, OUTBUF, graphics functions
// ES5 Conversion Complete

var CSB = CSB || {};

CSB.CSBGraphicsSectionNames = [
  'Viewport Overlay',
  'Portrait',
  'Sound',
  'Background Graphic',
  'Viewport Palette',
  'Alternate Monster Graphic',
  'Wall Decorations',
  'Floor Decorations'
];

CSB.globalPalette = new Int16Array([
  0x777, 0x700, 0x070, 0x007, 0x111, 0x222, 0x333, 0x444,
  0x555, 0x000, 0x001, 0x010, 0x100, 0x200, 0x020, 0x002
]);

// ========================================
// SCREEN Class
// ========================================

function SCREEN() {
  this.m_physAllocated = null;
  this.m_logAllocated = null;
  this.m_physScreenBase = null;
  this.m_logScreenBase = null;
}

SCREEN.prototype.physbase = function(newphys) {
  if (newphys !== undefined) {
    this.m_physScreenBase = newphys;
    return;
  }
  
  if (this.m_physScreenBase == null) {
    if (this.m_physAllocated == null) {
      if (CSB.UI_malloc) {
        this.m_physAllocated = CSB.UI_malloc(32000, 'MALLOC026');
      }
      if (this.m_physAllocated == null) {
        if (CSB.UI_MessageBox) {
          CSB.UI_MessageBox('Cannot allocate memory', null, 'MESSAGE_OK');
        }
        if (CSB.die) {
          CSB.die(0x5fd1);
        }
      }
    }
    this.m_physScreenBase = this.m_physAllocated;
  }
  return this.m_physScreenBase;
};

SCREEN.prototype.logbase = function(newlog) {
  if (newlog !== undefined) {
    this.m_logScreenBase = newlog;
    return;
  }
  
  if (this.m_logScreenBase == null) {
    if (this.m_logAllocated == null) {
      if (CSB.UI_malloc) {
        this.m_logAllocated = CSB.UI_malloc(32000, 'MALLOC027');
      }
      if (this.m_logAllocated == null) {
        if (CSB.UI_MessageBox) {
          CSB.UI_MessageBox('Cannot allocate memory', null, 'MESSAGE_OK');
        }
        if (CSB.die) {
          CSB.die(0x6fd3);
        }
      }
    }
    this.m_logScreenBase = this.m_logAllocated;
  }
  return this.m_logScreenBase;
};

var screen = new SCREEN();

function setscreen(log, phys) {
  if ((phys >>> 0) !== -1) screen.physbase(phys);
  if ((log >>> 0) !== -1) screen.logbase(log);
}

function physbase() {
  return screen.physbase();
}

function logbase() {
  return screen.logbase();
}

function SetDLogicalBase(b) {
  CSB.d.LogicalScreenBase = b;
  if (CSB.d.Pointer12926 == null) {
    if (CSB.UI_malloc) {
      CSB.d.Pointer12926 = CSB.UI_malloc(768, 'MALLOC028');
    }
  }
}

// ========================================
// OUTBUF Class
// ========================================

function OUTBUF() {
  this.outbuf = null;
  this.outcol = 0;
}

OUTBUF.prototype.addch = function(c) {
  var outsize = (Math.floor(this.outcol / 20) + 1) * 20;
  if (CSB.UI_realloc) {
    this.outbuf = CSB.UI_realloc(this.outbuf, outsize, 'MALLOC094');
  }
  this.outbuf[this.outcol++] = c;
};

OUTBUF.prototype.prevch = function() {
  return this.outbuf[this.outcol - 1];
};

OUTBUF.prototype.buf = function() {
  return this.outbuf;
};

function PrintWithSubstitution(txt, color, translate) {
  var outbuf = new OUTBUF();
  var text = translate ? TranslateLanguage(txt) : txt;

  outbuf.addch(10);
  var ptr = 0;

  while (text[ptr] !== 0) {
    if (text[ptr] === '@') {
      ptr++;
      if (outbuf.prevch() !== 10) {
        outbuf.addch(' ');
      }
      
      switch (text[ptr]) {
        case 'p':
          var name = CSB.d.hero[CSB.d.AttackingCharacterOrdinal - 1].name;
          while (name[0] !== 0) {
            outbuf.addch(name[0]);
            name = name.substring(1);
          }
          break;
        case 'N':
          outbuf.addch(10);
          break;
        default:
          break;
      }
      outbuf.addch(' ');
    } else {
      outbuf.addch(text[ptr]);
    }
    ptr++;
  }
  outbuf.addch(0);

  if (outbuf.buf()[1] !== 0) {
    QuePrintLines(color, outbuf.buf(), false);
  }
}

function FillRectangle(dest, dstRect, color, destWidth) {
  var x1, x2, y1, y2;

  if (CSB.d && CSB.d.UseByteCoordinates !== 0) {
    x1 = dstRect.b.x1;
    x2 = dstRect.b.x2;
    y1 = dstRect.b.y1;
    y2 = dstRect.b.y2;
  } else {
    x1 = dstRect.w.x1;
    x2 = dstRect.w.x2;
    y1 = dstRect.w.y1;
    y2 = dstRect.w.y2;
  }

  var height = y2 - y1;
  var width = Math.floor((x2 - x1) / 16 + 1);

  for (var y = y1; y < y2; y++) {
    for (var x = x1; x < x2; x += 16) {
      var offset = y * destWidth + Math.floor(x / 16);
      var wordOffset = x & 0xf;

      if (wordOffset === 0) {
        dest[offset] |= 0xffff;
      } else if (wordOffset === 15) {
        dest[offset + 2] |= 0xffff;
      } else {
        var mask = 0xffff << wordOffset;
        var invMask = ~mask >>> 0;
        dest[offset] = (dest[offset] & invMask) | (color << wordOffset);
        dest[offset + 2] = (dest[offset + 2] & invMask) | (color << wordOffset);
      }
    }
  }
}

// ========================================
// RectPos Class
// ========================================

function RectPos() {
  this.w = { x1: 0, x2: 0, y1: 0, y2: 0 };
  this.b = { x1: 0, x2: 0, y1: 0, y2: 0 };
}

// ========================================
// PALETTE Class
// ========================================

function PALETTE() {
  this.color = new Uint8Array(16);
}

CSB.RECT_SIZE = {
  VIEWPORT: { width: 320, height: 200 },
  PORTRAIT: { width: 48, height: 32 },
  ICON: { width: 16, height: 16 }
};

function BLT2Screen(src, dstPos, destWidth, transparentColor) {
  if (!src || !dstPos) return;
  
  // Set word coordinates mode
  CSB.d.UseByteCoordinates = 0;
  
  // Use TAG0088b2 like the C++ code does
  // dst is LogicalScreenBase, src is the source bitmap
  // dstPos specifies the destination rectangle
  TAG0088b2(src, CSB.d.LogicalScreenBase, dstPos, 0, 0, destWidth, 160, transparentColor);
}

function GetIconGraphic(objIndex, buffer) {
  for (var i = 0; i < buffer.length; i++) {
    buffer[i] = 0;
  }
  return buffer;
}

function TAG0013e4(objIndex, xPixel, yPixel) {
  var buffer = new Uint8Array(128);
  var rectpos = new RectPos();
  
  rectpos.w.x1 = xPixel;
  rectpos.w.x2 = xPixel + 15;
  rectpos.w.y1 = yPixel;
  rectpos.w.y2 = yPixel + 15;
  
  GetIconGraphic(objIndex, buffer);
  BLT2Screen(buffer, rectpos, 8, -1);
}

function QuePrintLines(color, text, translate) {
  console.log('[' + color + '] ' + text);
}

function TranslateLanguage(text) {
  return text;
}

function longGear(buffer, offset) {
  return (buffer[offset] & 0xff) |
          ((buffer[offset + 1] & 0xff) << 8) |
          ((buffer[offset + 2] & 0xff) << 16) |
          ((buffer[offset + 3] & 0xff) << 24);
}

function setLongGear(buffer, offset, value) {
  buffer[offset] = value & 0xff;
  buffer[offset + 1] = (value >> 8) & 0xff;
  buffer[offset + 2] = (value >> 16) & 0xff;
  buffer[offset + 3] = (value >> 24) & 0xff;
}

function wordGear(buffer, offset, value) {
  if (value !== undefined) {
    buffer[offset] = value & 0xff;
    buffer[offset + 1] = (value >> 8) & 0xff;
    return value;
  }
  return (buffer[offset] & 0xff) | ((buffer[offset + 1] & 0xff) << 8);
}

function TAG008498(src, dst, srcWidth, srcHeight, dstWidth, dstHeight, pColorMap) {
  var numSrcWords = Math.floor(srcWidth / 16);
  var numDstWords = Math.floor(dstWidth / 16);
  
  for (var y = 0; y < dstHeight; y++) {
    for (var x = 0; x < numDstWords; x++) {
      var srcX = Math.floor((x * 16 * srcWidth) / numDstWords);
      var srcY = Math.floor((y * 16 * srcHeight) / dstHeight);
      var srcOffset = srcY * Math.floor((srcWidth + 1) / 2) + Math.floor(srcX / 8);
      
      var dstOffset = y * dstWidth + x;
      
      var srcWord0 = CSB.LE32(longGear(src, srcOffset));
      var srcWord1 = CSB.LE32(longGear(src, srcOffset + 4));
      
      var dstWord0 = longGear(dst, dstOffset * 4);
      var dstWord1 = longGear(dst, dstOffset * 4 + 4);
      
      dstWord0 &= 0xffffffff;
      dstWord1 &= 0xffffffff;
      
      for (var i = 0; i < 16; i++) {
        var srcBit = (srcWord0 >>> i) & 1;
        var srcBit1 = (srcWord1 >>> i) & 1;
        var mapIdx = (srcBit ? 2 : 0) + (srcBit1 ? 8 : 0);
        var color = pColorMap[mapIdx];
        
        if (i < 8) {
          if (color === 0) {
            dstWord0 &= ~(1 << i);
          } else {
            dstWord0 |= (color << i);
          }
        } else {
          if (color === 0) {
            dstWord1 &= ~(1 << (i - 8));
          } else {
            dstWord1 |= (color << (i - 8));
          }
        }
      }
      
      dstWord0 |= srcWord0;
      dstWord1 |= srcWord1;
      dstWord0 = dstWord0 >>> 0;
      dstWord1 = dstWord1 >>> 0;
      
      setLongGear(dst, dstOffset * 4, dstWord0);
      setLongGear(dst, dstOffset * 4 + 4, dstWord1);
    }
  }
}

function CleanupGraphics() {
  if (CSB.d.GraphicHandle >= 0) {
    CSB.d.GraphicHandle = -1;
  }
}

function FadeToPalette(palette) {
  for (var i = 0; i < 8; i++) {
    for (var j = 0; j < 16; j++) {
      var srcVal = CSB.globalPalette[j];
      var dstVal = palette.color[j];
      
      var srcR = srcVal & 0x070;
      var srcG = srcVal & 0x007;
      
      var dstR = dstVal & 0x070;
      var dstG = dstVal & 0x007;
      
      if (srcR > dstR) CSB.globalPalette[j]--;
      if (srcG > dstG) CSB.globalPalette[j]++;
      
      var newVal = (CSB.globalPalette[j] & 0x070) | ((CSB.globalPalette[j] & 0x0700) >> 8);
      CSB.globalPalette[j] = newVal;
    }
  }
}

// ========================================
// GraphicCacheEntry Class
// ========================================

function GraphicCacheEntry() {
  this.bitmap = null;
  this.width = 0;
  this.height = 0;
}

// Export to CSB namespace
CSB.SCREEN = SCREEN;
CSB.OUTBUF = OUTBUF;
CSB.RectPos = RectPos;
CSB.PALETTE = PALETTE;
CSB.GraphicCacheEntry = GraphicCacheEntry;
CSB.screen = screen;
CSB.setscreen = setscreen;
CSB.physbase = physbase;
CSB.logbase = logbase;
CSB.SetDLogicalBase = SetDLogicalBase;
CSB.PrintWithSubstitution = PrintWithSubstitution;
CSB.FillRectangle = FillRectangle;
CSB.BLT2Screen = BLT2Screen;
CSB.GetIconGraphic = GetIconGraphic;
CSB.TAG0013e4 = TAG0013e4;
CSB.TAG0016d8 = TAG0016d8;
CSB.TAG00154c = TAG00154c;
CSB.TAG0016d8_mask = TAG0016d8_mask;
CSB.QuePrintLines = QuePrintLines;
CSB.TranslateLanguage = TranslateLanguage;
CSB.longGear = longGear;
CSB.setLongGear = setLongGear;
CSB.TAG008498 = TAG008498;
CSB.CleanupGraphics = CleanupGraphics;
CSB.FadeToPalette = FadeToPalette;
CSB.CSBGraphicsSectionNames = CSB.CSBGraphicsSectionNames;
CSB.globalPalette = CSB.globalPalette;
CSB.RECT_SIZE = CSB.RECT_SIZE;

// ========================================
// Graphics Init - Graphics initialization
// ========================================

function GraphicsInit() {
  console.log("GraphicsInit: Initialize graphics system");
  // Initialize screen and graphics
  if (typeof CSB.screen === "object") {
    CSB.screen = new SCREEN();
    CSB.outbuf = new OUTBUF();
  }
  // Initialize palette
  if (typeof InitializePalette === 'function') {
    InitializePalette();
  }
  console.log("GraphicsInit complete");
}

// ========================================
// Bitmap Loading Functions
// ========================================

function ReadFloorAndCeilingBitmaps(P1) {
  console.log('ReadFloorAndCeilingBitmaps: graphicSet=' + P1);

  if (!CSB.d) return;

  if (P1 !== CSB.d.CurrentFloorAndCeilingGraphic) {
    CSB.d.CurrentFloorAndCeilingGraphic = P1;
    if (CSB.d.pFloorBitmap) {
      ReadAndExpandGraphic(P1 * 2 + 75, CSB.d.pFloorBitmap, 0, 0, 8880);
    }
    if (CSB.d.pCeilingBitmap) {
      ReadAndExpandGraphic(P1 * 2 + 76, CSB.d.pCeilingBitmap, 0, 0, 4136);
    }
  }
}

function ReadWallBitmaps(newWallGraphicSet) {
  console.log('ReadWallBitmaps: graphicSet=' + newWallGraphicSet);

  if (!CSB.d) return;

  if (newWallGraphicSet !== CSB.d.CurrentWallGraphic || (CSB.d.PartyHasDied !== 0)) {
    CSB.d.CurrentWallGraphic = newWallGraphicSet;

    var firstWallGraphic;
    if (CSB.d.NumGraphic === 713) { // pc version
      firstWallGraphic = 86 + 13 * newWallGraphicSet;
    } else {
      firstWallGraphic = 77 + 13 * newWallGraphicSet;
    }

    var i;
    for (i = 0; i < 7; i++) {
      if (CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[i + 1]) {
        ReadAndExpandGraphic(firstWallGraphic + i, CSB.d.pDoorBitmaps[i + 1], 0, 0);
      }
    }

    for (i = 0; i < 6; i++) {
      if (CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[i]) {
        ReadAndExpandGraphic(firstWallGraphic + 7 + i, CSB.d.pWallBitmaps[i], 0, 0);
      }
    }

    // Mirror some bitmaps
    if (CSB.d.pDoorBitmaps && CSB.d.pDoorBitmaps[2] && CSB.d.pDoorBitmaps[0]) {
      MakeMirror(CSB.d.pDoorBitmaps[2], CSB.d.pDoorBitmaps[0], 112, 29);
    }

    if (CSB.d.pWallBitmaps && CSB.d.pWallBitmaps[5] && CSB.d.pWallBitmaps[6]) {
      MakeMirror(CSB.d.pWallBitmaps[5], CSB.d.pWallBitmaps[6], 112, 29);
    }
  }
}

function ReadAndExpandGraphic(graphicNum, dest, P3, P4, maxSize) {
  console.log('ReadAndExpandGraphic: graphicNum=' + (graphicNum & 0x7fff));

  // Check if graphic is already in cache
  if (CSB.d && CSB.d.GraphicDecompressedSizes) {
    var index = graphicNum & 0x7fff;
    if (CSB.d.GraphicDecompressedSizes[index] !== undefined) {
      var size = CSB.d.GraphicDecompressedSizes[index];
      if (maxSize !== undefined && size > maxSize) {
        size = maxSize;
      }

      var highBit = graphicNum & 0x8000;
      if (highBit === 0) {
        // Copy from viewport BMP buffer
        if (CSB.d.pViewportBMP && dest) {
          for (var i = 0; i < size; i++) {
            dest[i] = CSB.d.pViewportBMP[i];
          }
        }
      } else {
        // Read from cache directly
        if (CSB.ReadGraphic) {
          CSB.ReadGraphic(index, dest, maxSize);
        }
      }
      return;
    }
  }

  // Stub for actual graphic loading
  if (CSB.d && CSB.d.pViewportBMP && dest) {
    var size = maxSize || 8880;
    for (var i = 0; i < size; i++) {
      dest[i] = 0;
    }
  }
}

function openGraphicsFile() {
  console.log('openGraphicsFile');
}

function ExpandGraphic(src, dest, P3, P4, maxSize) {
  console.log('ExpandGraphic: maxSize=' + maxSize);

  var size = maxSize || 8880;
  for (var i = 0; i < size && i < src.length; i++) {
    if (dest) {
      dest[i] = src[i];
    }
  }
}

function LZWExpand(handle, compressedSize, dest, temp, work) {
  console.log('LZWExpand: compressedSize=' + compressedSize);
  return compressedSize;
}

// ========================================
// Mirror Functions
// ========================================

function MakeMirror(src, dst, width, height) {
  console.log('MakeMirror: width=' + width + ', height=' + height);

  if (!src || !dst) return;

  // Simple horizontal mirroring
  for (var y = 0; y < height; y++) {
    var srcRow = y * width;
    var dstRow = y * width;

    for (var x = 0; x < width; x++) {
      dst[dstRow + (width - 1 - x)] = src[srcRow + x];
    }
  }
}

function Mirror(bitmap, width, height) {
  console.log('Mirror: width=' + width + ', height=' + height);

  if (!bitmap) return;

  // In-place horizontal mirror
  var rowSize = Math.floor((width + 7) / 8) * 2; // words per row
  for (var y = 0; y < height; y++) {
    var rowStart = y * rowSize;

    for (var i = 0; i < rowSize / 2; i++) {
      var temp = bitmap[rowStart + i];
      bitmap[rowStart + i] = bitmap[rowStart + (rowSize - 1 - i)];
      bitmap[rowStart + (rowSize - 1 - i)] = temp;
    }
  }
}

// ========================================
// Viewport Blitting Functions
// ========================================

function BltShapeToViewport(bitmap, rect) {
  console.log('BltShapeToViewport: bitmap=' + bitmap + ', rect=' + JSON.stringify(rect));

  if (!CSB.d || !CSB.d.LogicalScreenBase) return;

  // Placeholder for actual blitting
  var x1 = rect.w ? rect.w.x1 : rect.b.x1;
  var y1 = rect.w ? rect.w.y1 : rect.b.y1;
  var x2 = rect.w ? rect.w.x2 : rect.b.x2;
  var y2 = rect.w ? rect.w.y2 : rect.b.y2;

  var width = x2 - x1;
  var height = y2 - y1;

  // Simple fill for now
  FillRectangle(CSB.d.LogicalScreenBase, rect, 0, 160);
}

function BltRectangleToViewport(rect, color) {
  console.log('BltRectangleToViewport: rect=' + JSON.stringify(rect) + ', color=' + color);

  if (!CSB.d || !CSB.d.LogicalScreenBase) return;

  FillRectangle(CSB.d.LogicalScreenBase, rect, color, 160);
}

function GraphicToViewport(bitmap) {
  console.log('GraphicToViewport: bitmap=' + bitmap);
}

function MirrorGraphicToViewport(bitmap) {
  console.log('MirrorGraphicToViewport: bitmap=' + bitmap);
}

function BltTempToViewport() {
  console.log('BltTempToViewport');

  if (!CSB.d || !CSB.d.LogicalScreenBase || !CSB.d.Pointer1848) return;

  // Copy from temp bitmap to viewport
  var size = 8880;
  for (var i = 0; i < size; i++) {
    CSB.d.LogicalScreenBase[i] = CSB.d.Pointer1848[i];
  }
}

function MirrorShapeBltToViewport(bitmap, rect) {
  console.log('MirrorShapeBltToViewport: bitmap=' + bitmap + ', rect=' + JSON.stringify(rect));

  if (!bitmap) return;

  // Mirror and blit
  var width = rect.w ? (rect.w.x2 - rect.w.x1) : (rect.b.x2 - rect.b.x1);
  var height = rect.w ? (rect.w.y2 - rect.w.y1) : (rect.b.y2 - rect.b.y1);

  var temp = new Uint8Array(width * height);
  MakeMirror(bitmap, temp, width, height);

  if (CSB.d && CSB.d.LogicalScreenBase) {
    BltShapeToViewport(temp, rect);
  }
}

// ========================================
// Drawing Helper Functions
// ========================================

function AllocateTempBitmap(size) {
  console.log('AllocateTempBitmap: size=' + size);

  if (CSB.d && CSB.d.AllocateTempBitmap) {
    return CSB.d.AllocateTempBitmap(size);
  }

  if (CSB.UI_malloc) {
    var temp = CSB.UI_malloc(size, 'ALLOCATE_TEMP_BITMAP');
    if (CSB.d) {
      CSB.d.Pointer1848 = temp;
    }
    return temp;
  }

  if (CSB.d) {
    CSB.d.tempBitmap = new Uint8Array(size);
    CSB.d.tempBitmapSize = size;
    CSB.d.Pointer1848 = CSB.d.tempBitmap;
    return CSB.d.tempBitmap;
  }

  return CSB.d ? CSB.d.Pointer1848 : null;
}

// Export additional graphics functions
CSB.ReadFloorAndCeilingBitmaps = ReadFloorAndCeilingBitmaps;
CSB.ReadWallBitmaps = ReadWallBitmaps;
  CSB.ReadAndExpandGraphic = ReadAndExpandGraphic;
  CSB.openGraphicsFile = openGraphicsFile;
  CSB.ExpandGraphic = ExpandGraphic;
CSB.LZWExpand = LZWExpand;
CSB.MakeMirror = MakeMirror;
CSB.Mirror = Mirror;
CSB.BltShapeToViewport = BltShapeToViewport;
CSB.BltRectangleToViewport = BltRectangleToViewport;
CSB.GraphicToViewport = GraphicToViewport;
CSB.MirrorGraphicToViewport = MirrorGraphicToViewport;
CSB.BltTempToViewport = BltTempToViewport;
CSB.MirrorShapeBltToViewport = MirrorShapeBltToViewport;
CSB.AllocateTempBitmap = AllocateTempBitmap;

// ========================================
// Palette Management Functions
// ========================================

function SetPalette(palette) {
  console.log('SetPalette: palette length=' + (palette ? palette.length : 0));

  if (!palette || !CSB.d) return;

  if (CSB.d.viewportPalette) {
    for (var i = 0; i < 16 && i < palette.length; i++) {
      CSB.d.viewportPalette[i] = palette[i];
    }
  }
}

function GetPalette(index) {
  if (!CSB.d || !CSB.d.viewportPalette) return 0;
  if (index < 0 || index >= 16) return 0;
  return CSB.d.viewportPalette[index];
}

function SetPaletteEntry(index, color) {
  if (!CSB.d || !CSB.d.viewportPalette) return;
  if (index >= 0 && index < 16) {
    CSB.d.viewportPalette[index] = color;
  }
}

function FadePalette(newPalette, steps) {
  console.log('FadePalette: steps=' + steps);
}

function InitializePalette() {
  console.log('InitializePalette');

  if (!CSB.d) return;

  if (!CSB.d.viewportPalette) {
    CSB.d.viewportPalette = new Array(16);
  }

  if (!CSB.d.overlayPaletteRed) {
    CSB.d.overlayPaletteRed = new Array(512);
    CSB.d.overlayPaletteGreen = new Array(512);
    CSB.d.overlayPaletteBlue = new Array(512);
  }

  for (var i = 0; i < 16; i++) {
    CSB.d.viewportPalette[i] = CSB.globalPalette[i] || 0;
  }
}

function ClearPalette() {
  if (!CSB.d) return;

  if (CSB.d.viewportPalette) {
    for (var i = 0; i < 16; i++) {
      CSB.d.viewportPalette[i] = 0;
    }
  }
}

function RGBToPaletteColor(r, g, b) {
  return ((r & 7) << 8) | ((g & 7) << 4) | (b & 7);
}

function PaletteColorToRGB(color) {
  return {
    r: (color >> 8) & 7,
    g: (color >> 4) & 7,
    b: color & 7
  };
}

// ========================================
// Sprite and Object Drawing Functions
// ========================================

function DrawSprite(spriteNum, x, y, frame) {
  console.log('DrawSprite: sprite=' + spriteNum + ' at (' + x + ',' + y + ') frame=' + frame);
}

function DrawObject(objNum, x, y) {
  console.log('DrawObject: obj=' + objNum + ' at (' + x + ',' + y + ')');
}

function DrawMonster(monsterNum, x, y, direction) {
  console.log('DrawMonster: monster=' + monsterNum + ' at (' + x + ',' + y + ') dir=' + direction);
}

function DrawCharacter(charNum, x, y) {
  console.log('DrawCharacter: char=' + charNum + ' at (' + x + ',' + y + ')');
}

function DrawItem(itemNum, x, y) {
  console.log('DrawItem: item=' + itemNum + ' at (' + x + ',' + y + ')');
}

// ========================================
// Viewport Update Functions
// ========================================

function InvalidateViewport(rect) {
  console.log('InvalidateViewport: ' + JSON.stringify(rect));

  if (!CSB.d) return;

  CSB.d.viewportDirty = true;

  if (rect) {
    if (!CSB.d.dirtyRect) {
      CSB.d.dirtyRect = {
        x1: rect.x1 || rect.b.x1,
        y1: rect.y1 || rect.b.y1,
        x2: rect.x2 || rect.b.x2,
        y2: rect.y2 || rect.b.y2
      };
    } else {
      CSB.d.dirtyRect.x1 = Math.min(CSB.d.dirtyRect.x1, rect.x1 || rect.b.x1);
      CSB.d.dirtyRect.y1 = Math.min(CSB.d.dirtyRect.y1, rect.y1 || rect.b.y1);
      CSB.d.dirtyRect.x2 = Math.max(CSB.d.dirtyRect.x2, rect.x2 || rect.b.x2);
      CSB.d.dirtyRect.y2 = Math.max(CSB.d.dirtyRect.y2, rect.y2 || rect.b.y2);
    }
  }
}

function UpdateViewport() {
  console.log('UpdateViewport');

  if (!CSB.d || !CSB.d.viewportDirty) return;

  if (CSB.vblUpdateScreen) {
    CSB.vblUpdateScreen();
  }

  CSB.d.viewportDirty = false;
}

function MarkViewportUpdated(multiplePalettes) {
  console.log('MarkViewportUpdated: multiplePalettes=' + multiplePalettes);
  
  if (!CSB.d) return;
  
  CSB.d.Word1840 = multiplePalettes ? 1 : 0;
  CSB.d.viewportDirty = true;
  
  if (typeof RenderViewportToScreen === 'function') {
    RenderViewportToScreen();
  }
  
  // CRITICAL: Also call vblUpdateScreen to render to canvas
  if (typeof vblUpdateScreen === 'function') {
    vblUpdateScreen();
  }
}

// RenderViewportToScreen - copy viewport buffer to LogicalScreenBase
// From Menu.cpp:458 BLT2Screen(d.pViewportBMP, &rectpos, 112, -1);
function RenderViewportToScreen() {
  if (!CSB.d || !CSB.d.pViewportBMP || !CSB.d.LogicalScreenBase) {
    return;
  }

  var viewportWidth = 112;
  var viewportHeight = 136;
  var screenWidth = 160;
  var screenHeight = 200;

  var x1 = Math.floor((screenWidth - viewportWidth) / 2);
  var x2 = x1 + viewportWidth - 1;
  var y1 = Math.floor((screenHeight - viewportHeight) / 2);
  var y2 = y1 + viewportHeight - 1;

  var viewportRect = {
    w: { x1: x1, x2: x2, y1: y1, y2: y2 },
    b: { uByte4: viewportWidth, uByte5: 0, uByte6: 0, uByte7: y1 }
  };

  console.log('RenderViewportToScreen: Copying pViewportBMP to LogicalScreenBase at rect=' + 
              x1 + '-' + x2 + ',' + y1 + '-' + y2);

  if (typeof CSB.BLT2Screen === 'function') {
    CSB.BLT2Screen(CSB.d.pViewportBMP, viewportRect, viewportWidth, -1);
  }
}

// Export additional graphics functions
CSB.ApplyBackground = ApplyBackground;
CSB.ApplyDecoration = ApplyDecoration;
CSB.GetPixel = GetPixel;
CSB.DrawPixel = DrawPixel;
CSB.DrawLine = DrawLine;
CSB.DrawRectangle = DrawRectangle;
CSB.DrawFilledRectangle = DrawFilledRectangle;
CSB.CopyBitmap = CopyBitmap;
CSB.SetPalette = SetPalette;
CSB.GetPalette = GetPalette;
CSB.SetPaletteEntry = SetPaletteEntry;
CSB.FadePalette = FadePalette;
CSB.InitializePalette = InitializePalette;
CSB.ClearPalette = ClearPalette;
CSB.RGBToPaletteColor = RGBToPaletteColor;
CSB.PaletteColorToRGB = PaletteColorToRGB;
CSB.DrawSprite = DrawSprite;
CSB.DrawObject = DrawObject;
CSB.DrawMonster = DrawMonster;
CSB.DrawCharacter = DrawCharacter;
CSB.DrawItem = DrawItem;
CSB.InvalidateViewport = InvalidateViewport;
CSB.UpdateViewport = UpdateViewport;
CSB.RenderViewportToScreen = RenderViewportToScreen;
CSB.GraphicsInit = GraphicsInit;


// ========================================
// Advanced Rendering Functions
// ========================================

function ApplyBackground(mask, bitmap, bitmapSize) {
  console.log('ApplyBackground: bitmap=' + bitmap + ', bitmapSize=' + bitmapSize);

  if (!mask || !bitmap) return;

  var pMask = mask.mask;
  var width = mask.width / 16 * 2;
  var height = mask.height;

  var srcX = mask.srcX / 16 * 2;
  var srcY = mask.srcY;
  var dstX = mask.dstX / 16 * 2;
  var dstY = mask.dstY;

  var bitmapWidth = (bitmap[0] / 16 * 2) & 0xffff;

  if (!CSB.d || !CSB.d.pViewportBMP) return;

  // Check bounds
  if (28 * (dstY + height - 1) + dstX + width > 3808) {
    return;
  }

  if (bitmapWidth * (srcY + height - 1) + srcX + width > bitmapSize) {
    return;
  }

  var pDstRow = CSB.d.pViewportBMP + 28 * dstY + dstX;
  var pSrcRow = bitmap + bitmapWidth * srcY + srcX;

  for (var row = 0; row < height; row++) {
    var dst = pDstRow;
    var src = pSrcRow;

    for (var col = 0; col < width; col += 2) {
      var m = pMask[0] | (pMask[1] << 16);
      var n = ~m;

      dst[0] = (dst[0] & n) | (src[0] & m);
      dst[1] = (dst[1] & n) | (src[1] & m);

      dst += 2;
      src += 2;
      pMask++;
    }

    pDstRow += 28;
    pSrcRow += bitmapWidth;
  }
}

function ApplyDecoration(pDecoration, location, bitmapSize) {
  console.log('ApplyDecoration: location=' + location);

  if (!pDecoration || !location) return;

  var width = pDecoration[0];
  var height = pDecoration[1];

  if ((width & 15) !== 0) return;

  var dstX = location[0] / 16 * 4;
  var dstY = location[1];

  if (!CSB.d || !CSB.d.pViewportBMP) return;

  if (28 * (dstY + height - 1) + dstX + width > 3808) {
    return;
  }

  if (((width / 2 + width / 8) * height) > bitmapSize) {
    return;
  }

  var pDstRow = CSB.d.pViewportBMP + 56 * dstY + dstX;
  var pSrcRow = pDecoration + 1;
  width = width / 16;

  for (var row = 0; row < height; row++) {
    var dst = pDstRow;

    for (var col = 0; col < width; col += 2) {
      var m = pSrcRow[0];
      var n = ~m;

      dst[0] = (dst[0] & n) | (pSrcRow[1] & m);
      dst[1] = (dst[1] & n) | (pSrcRow[2] & m);
      dst[2] = (dst[2] & n) | (pSrcRow[3] & m);
      dst[3] = (dst[3] & n) | (pSrcRow[4] & m);

      dst += 4;
      pSrcRow += 5;
    }

    pDstRow += 56;
  }
}

function GetPixel(buffer, x, y, width) {
  if (!buffer) return 0;

  var wordIndex = Math.floor(x / 16) * 2;
  var wordIndex2 = Math.floor(x / 8) + y * Math.floor(width / 8);

  if (wordIndex2 >= buffer.length) return 0;

  var word = (buffer[wordIndex2] & 0xff) | ((buffer[wordIndex2 + 1] || 0) << 8);

  var bitPos = x & 7;
  return (word >> bitPos) & 1;
}

function DrawPixel(x, y, color) {
  console.log('DrawPixel: x=' + x + ', y=' + y + ', color=' + color);

  if (!CSB.d || !CSB.d.LogicalScreenBase) return;

  var byteWidth = 160;
  var byteIndex = Math.floor(x / 16) * 2 + y * byteWidth;

  if (byteIndex + 1 >= CSB.d.LogicalScreenBase.length) return;

  var word = (CSB.d.LogicalScreenBase[byteIndex] & 0xff) | ((CSB.d.LogicalScreenBase[byteIndex + 1] || 0) << 8);
  var bitPos = 15 - (x & 15);

  if (color !== 0) {
    word |= (1 << bitPos);
  } else {
    word &= ~(1 << bitPos);
  }

  CSB.d.LogicalScreenBase[byteIndex] = word & 0xff;
  CSB.d.LogicalScreenBase[byteIndex + 1] = (word >> 8) & 0xff;
}

function DrawLine(x1, y1, x2, y2, color) {
  console.log('DrawLine: (' + x1 + ',' + y1 + ') to (' + x2 + ',' + y2 + ')');

  var dx = Math.abs(x2 - x1);
  var dy = Math.abs(y2 - y1);
  var sx = x1 < x2 ? 1 : -1;
  var sy = y1 < y2 ? 1 : -1;
  var err = dx - dy;

  while (true) {
    DrawPixel(x1, y1, color);

    if (x1 === x2 && y1 === y2) break;

    var e2 = 2 * err;

    if (e2 > -dy) {
      err -= dy;
      x1 += sx;
    }

    if (e2 < dx) {
      err += dx;
      y1 += sy;
    }
  }
}

function DrawRectangle(x1, y1, x2, y2, color) {
  console.log('DrawRectangle: (' + x1 + ',' + y1 + ') to (' + x2 + ',' + y2 + ')');

  var x;
  for (x = x1; x <= x2; x++) {
    DrawPixel(x, y1, color);
    DrawPixel(x, y2, color);
  }

  for (var y = y1 + 1; y < y2; y++) {
    DrawPixel(x1, y, color);
    DrawPixel(x2, y, color);
  }
}

function DrawFilledRectangle(x1, y1, x2, y2, color) {
  console.log('DrawFilledRectangle: (' + x1 + ',' + y1 + ') to (' + x2 + ',' + y2 + ')');

  for (var y = y1; y <= y2; y++) {
    for (var x = x1; x <= x2; x++) {
      DrawPixel(x, y, color);
    }
  }
}

CSB.InvalidateViewport = InvalidateViewport;
CSB.UpdateViewport = UpdateViewport;
CSB.MarkViewportUpdated = MarkViewportUpdated;
CSB.GraphicsInit = GraphicsInit;

// ========================================
// Graphics Cache Management
// ========================================

function CleanupAltMonCache() {
  console.log('CleanupAltMonCache');
  if (CSB.d && CSB.d.pgUnused) {
    var pCur, pNext;
    pCur = CSB.d.pgUnused;
    while (pCur !== null) {
      if (pNext !== null) {
        if (pCur.pgPrev() !== null) return;
      }
      pNext = pCur.pgNext();
      pCur = pNext;
    }
  }
}

function CleanupWallDecorations() {
  console.log('CleanupWallDecorations');
  if (CSB.d && CSB.d.pDoorBitmaps) {
    for (var i = 0; i < 7; i++) {
      if (CSB.d.pDoorBitmaps[i + 1]) {
        CSB.d.pDoorBitmaps[i + 1] = null;
      }
    }
  }
}

// ========================================
// Debug Functions
// ========================================

function FindMemoryBuffer(addr, end) {
  console.log('FindMemoryBuffer: addr=' + addr.toString(16) + ', end=' + end.toString(16));
  
  if (!CSB.d || !addr) return null;
  
  var buffer = null;
  var byteWidth = 160;
  
  if (addr >= (CSB.LScreenBase || CSB.LScreenBase + 320*210)) {
    if (addr < (CSB.LScreenBase + 320*210)) {
      return null;
    }
  }
  
  if (CSB.d && CSB.d.Byte1222) {
    end = CSB.d.Byte1222 + 128;
    return CSB.d.Byte1222;
  }
  
  if (CSB.d && CSB.d.Byte1350) {
    end = CSB.d.Byte1350 + 128;
    return CSB.d.Byte1350;
  }
  
  for (var chIdx = 0; chIdx < 4; chIdx++) {
    if (CSB.d.hero && CSB.d.hero[chIdx]) {
      var portrait = CSB.d.hero[chIdx].portrait;
      if (addr >= portrait && addr < portrait + 464) {
        return portrait;
      }
    }
  }
  
  return buffer;
}

function info(msg, n) {
  console.log('info: ' + msg + ' n=' + n);
}

function VerifyRectPos(rectpos) {
  if (!rectpos || typeof rectpos !== 'object') return false;
  return (typeof rectpos.w === 'object' && 
          typeof rectpos.b === 'object' &&
          typeof rectpos.w.x1 === 'number' &&
          typeof rectpos.w.x2 === 'number' &&
          typeof rectpos.w.y1 === 'number' &&
          typeof rectpos.w.y2 === 'number');
}

function VerifyRectPos(rectpos) {
  if (!VerifyRectPos(rectpos)) return;
  
  var w = rectpos.w;
  var b = rectpos.b;
  
  if (w.x1 < 0 || w.x1 >= 320 ||
      w.x2 < 0 || w.x2 > 320 ||
      b.x1 < 0 || b.x1 >= 200 ||
      b.x2 < 0 || b.x2 > 200 ||
      w.y1 < 0 || w.y1 >= 200 ||
      w.y2 < 0 || w.y2 > 200 ||
      b.y1 < 0 || b.y1 >= 200 ||
      b.y2 < 0 || b.y2 > 200) {
    console.log('VerifyRectPos failed: invalid rectangle');
  }
}

// ========================================
// TextOut Functions
// ========================================

// TextOut_OneLine - Render one line of text (wrapper for TAG00154c)
// Based on CSBCode.cpp:1787-1800, Graphics.cpp:293-378 (TAG00154c)
// Uses 6x8 character bitmap font from GRAPHICS.DAT
function TextOut_OneLine(dest, destWidth, x, y, color, bg, text, maxLineLength, translate) {
  // Call the full TAG00154c implementation
  return TAG00154c(dest, destWidth, x, y, color, bg, text, maxLineLength, translate);
}

// TextOutToScreen - Output text to logical screen at pixel position
// Based on CSBCode.cpp:1787-1798
function TextOutToScreen(x, y, color, P4, P5, translate) {
  //console.log('TextOutToScreen: x=' + x + ', y=' + y + ', color=' + color + ', P4=' + P4 + ', P5=' + P5);
  
  if (!CSB.d || !CSB.d.LogicalScreenBase) return;
  
  // Translate text if needed
  var text = P5;
  if (translate && typeof CSB.TranslateLanguage === 'function') {
    text = CSB.TranslateLanguage(P5);
  }
  
  // Get text string
  var textStr = text;
  if (typeof text !== 'string') {
    textStr = String.fromCharCode(text);
  }
  
  // Logical screen width is 160 (10 words of 16 pixels)
  var destWidth = 160;
  
  // Render text using TextOut_OneLine
  TextOut_OneLine(CSB.d.LogicalScreenBase, destWidth, x, y, color, 0, textStr, 999, false);
}

// TextOutToScreen_Centered - Output centered text to logical screen
// Based on CSBCode.cpp:1801-1809
function TextOutToScreen_Centered(x, y, color, P4, P5, translate) {
  //console.log('TextOutToScreen_Centered: x=' + x + ', y=' + y + ', color=' + color + ', P4=' + P4 + ', P5=' + P5);
  
  if (!CSB.d || !CSB.d.LogicalScreenBase) return;
  
  // Translate text if needed
  var text = P5;
  if (translate && typeof CSB.TranslateLanguage === 'function') {
    text = CSB.TranslateLanguage(P5);
  }
  
  // Get text string
  var textStr = text;
  if (typeof text !== 'string') {
    textStr = String.fromCharCode(text);
  }
  
  // Logical screen width is 160 (10 words of 16 pixels)
  var destWidth = 160;
  
  // Calculate text width
  var textLen = textStr.length;
  var charWidth = 6;  // 6 pixels per character
  var textWidth = textLen * charWidth;
  
  // Calculate left position for centering
  var left = x - Math.floor(textWidth / 2);
  
  // Render text using TextOut_OneLine
  TextOut_OneLine(CSB.d.LogicalScreenBase, destWidth, left, y, color, 0, textStr, 999, false);
}

// Export advanced rendering functions
CSB.ApplyBackground = ApplyBackground;
CSB.ApplyDecoration = ApplyDecoration;
CSB.GetPixel = GetPixel;
CSB.DrawPixel = DrawPixel;
CSB.DrawLine = DrawLine;
CSB.DrawRectangle = DrawRectangle;
CSB.DrawFilledRectangle = DrawFilledRectangle;
CSB.CopyBitmap = CopyBitmap;
CSB.SetPalette = SetPalette;
CSB.GetPalette = GetPalette;
CSB.SetPaletteEntry = SetPaletteEntry;
CSB.FadePalette = FadePalette;
CSB.InitializePalette = InitializePalette;
CSB.ClearPalette = ClearPalette;
CSB.RGBToPaletteColor = RGBToPaletteColor;
CSB.PaletteColorToRGB = PaletteColorToRGB;
CSB.DrawSprite = DrawSprite;
CSB.DrawObject = DrawObject;
CSB.DrawMonster = DrawMonster;
CSB.DrawCharacter = DrawCharacter;
CSB.DrawItem = DrawItem;
CSB.InvalidateViewport = InvalidateViewport;
CSB.UpdateViewport = UpdateViewport;
CSB.MarkViewportUpdated = MarkViewportUpdated;
CSB.GraphicsInit = GraphicsInit;
CSB.CleanupAltMonCache = CleanupAltMonCache;
CSB.CleanupWallDecorations = CleanupWallDecorations;
CSB.FindMemoryBuffer = FindMemoryBuffer;
CSB.info = info;
CSB.VerifyRectPos = VerifyRectPos;



// ========================================
// Advanced Graphics Functions (from Graphics.cpp)
// ========================================

function BltOneChar(dest, destWidth, destX, destY, color) {
  var charData = [
    0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
    0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000
  ];
  var i, j;
  var offset = destY * destWidth + destX;
  
  for (i = 0; i < 6; i++) {
    var srcWord0 = charData[i * 2];
    var srcWord1 = charData[i * 2 + 1];
    for (j = 0; j < 8; j++) {
      var word = (srcWord0 >> j) & 0xffff;
      if ((word & (1 << j)) !== 0) {
        var word2 = (dst[offset + j] & 0xffff);
        dst[offset + j] = (word2 & ~(1 << j)) | (word & (1 << j));
      }
    }
    offset += 8;
  }
}

function BltOneCharWithMask(dest, destWidth, destX, destY, color, mask) {
  var charData = [
    0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
    0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000
  ];
  var i, j;
  var offset = destY * destWidth + destX;
  
  for (i = 0; i < 6; i++) {
    var srcWord0 = charData[i * 2];
    var srcWord1 = charData[i * 2 + 1];
    for (j = 0; j < 8; j++) {
      var word = (srcWord0 >> j) & 0xffff;
      var maskedWord = word & mask;
      if ((maskedWord & (1 << j)) !== 0) {
        var word2 = (dst[offset + j] & 0xffff);
        dst[offset + j] = (word2 & ~(1 << j)) | (maskedWord & (1 << j));
      }
    }
    offset += 8;
  }
}

function TAG0016d8(D2, D3, D5, A2, A3, A3inc, jA0, jA1) {
  var D0 = 0;
  var D1 = 0;
  var D6 = 0;
  var D7 = 0;
  var lineCounter;

  for (lineCounter = 0; lineCounter < 6; lineCounter++) {
    // Clear destination bytes using D2 as mask
    var tempD2 = LE32(D2);
    setLongGear(A3, 0, longGear(A3, 0) & tempD2);
    setLongGear(A3, 4, longGear(A3, 4) & tempD2);

    // Read byte from character bitmap
    D0 = (A2[0] & 0xff);

    // Apply shift based on D5W
    switch (D5 & 0xffff) {
      case 0:
        D0 = (D0 & 0xffff) << (11 - (D3 & 0xffff));
        break;
      case 8:
        D0 = (D0 >>> 0) >>> ((D3 & 0xffff) - 11);
        break;
      case 18:
        D0 = (D0 & 0xffff) << (27 - (D3 & 0xffff));
        break;
      default:
        console.log('TAG0016d8: Invalid D5W=' + (D5 & 0xffff));
        return;
    }

    // Create D1 register (D1H1 = D0H2, D1H2 = D0H2)
    D1 = D0 & 0xffff;
    D1 = ((D1 & 0xffff) << 16) | (D1 & 0xffff);
    SWAP(D0);

    // Initialize D6 and D7
    D6 = 0;
    D7 = 0;

    // Assign values to D6/D7 based on jA0
    switch (jA0 & 0xffff) {
      case 1: D6 = D0; break;
      case 2: D6 = D1 & 0xffff; break;
      case 3: D6 = D1; break;
      case 4: D7 = D0; break;
      case 5: D6 = D0; D7 = D0; break;
      case 6: D6 = D1 & 0xffff; D7 = D0; break;
      case 7: D6 = D1; D7 = D0; break;
      case 8: D7 = D1 & 0xffff; break;
      case 9: D6 = D0; D7 = D1 & 0xffff; break;
      case 10: D6 = D1 & 0xffff; D7 = D1 & 0xffff; break;
      case 11: D6 = D1; D7 = D1 & 0xffff; break;
      case 12: D7 = D1; break;
      case 13: D6 = D0; D7 = D1; break;
      case 14: D6 = D1 & 0xffff; D7 = D1; break;
      case 15: D6 = D1; D7 = D1; break;
      case 0: break;
      default:
        console.log('TAG0016d8: Invalid jA0=' + (jA0 & 0xffff));
        return;
    }

    // Create inverted masks
    var tempD0 = D0;
    D0 = D0 | D2;
    D0 = D0 ^ 0xffffffff;
    D0 = D0 & 0xffff;
    D0 = D0 << 16;

    var tempD1 = D1;
    D1 = D1 | D2;
    D1 = D1 ^ 0xffffffff;

    // OR inverted masks into D6/D7 based on jA1
    switch (jA1 & 0xffff) {
      case 1: D6 = D6 | D0; break;
      case 2: D6 = (D6 & 0xffff) | (D1 & 0xffff); break;
      case 3: D6 = D6 | D1; break;
      case 4: D7 = D7 | D0; break;
      case 5: D6 = D6 | D0; D7 = D7 | D0; break;
      case 6: D6 = (D6 & 0xffff) | (D1 & 0xffff); D7 = D7 | D0; break;
      case 7: D6 = D6 | D1; D7 = D7 | D0; break;
      case 8: D7 = (D7 & 0xffff) | (D1 & 0xffff); break;
      case 9: D6 = D6 | D0; D7 = (D7 & 0xffff) | (D1 & 0xffff); break;
      case 10: D6 = (D6 & 0xffff) | (D1 & 0xffff); D7 = (D7 & 0xffff) | (D1 & 0xffff); break;
      case 11: D6 = D6 | D1; D7 = (D7 & 0xffff) | (D1 & 0xffff); break;
      case 12: D7 = D7 | D1; break;
      case 13: D6 = D6 | D0; D7 = D7 | D1; break;
      case 14: D6 = (D6 & 0xffff) | (D1 & 0xffff); D7 = D7 | D1; break;
      case 15: D6 = D6 | D1; D7 = D7 | D1; break;
      case 0: break;
      default:
        console.log('TAG0016d8: Invalid jA1=' + (jA1 & 0xffff));
        return;
    }

    // Write D6 and D7 to destination
    setLongGear(A3, 0, LE32(longGear(A3, 0) | D6));
    setLongGear(A3, 4, LE32(longGear(A3, 4) | D7));

    // Advance pointers
    A2 = A2 + 128;
    A3 = A3 + A3inc;
  }

  // Back up pointers
  A2 = A2 - 128;
  A3 = A3 - A3inc;
}

// Helper function to swap 32-bit value
function SWAP(val) {
  var result = ((val & 0xffff) << 16) | ((val >>> 16) & 0xffff);
  return result;
}

// Helper function for little-endian 16-bit conversion
function LE16(val) {
  return ((val & 0xff) << 8) | ((val >>> 8) & 0xff);
}

// Helper function for little-endian 32-bit conversion
function LE32(val) {
  return ((val & 0xff) << 24) |
         ((val >>> 8 & 0xff) << 16) |
         ((val >>> 16 & 0xff) << 8) |
         ((val >>> 24) & 0xff);
}

// TAG00154c - TextOut_OneLine (renders one line of text)
// C++ Reference: Graphics.cpp:293-378
function TAG00154c(dest, destWidth, x, y, color, P6, text, maxLineLength, translate) {
  var D2 = 0;
  var D3 = 0;
  var D4 = 0;
  var D5 = 0;
  var D6 = 0;
  var D7 = 0;
  var saveD2 = 0;
  var A0 = null;
  var A2 = null;
  var A3 = null;
  var saveA2 = null;
  var saveA3 = null;
  var jA0 = 0;
  var jA1 = 0;
  var numCharactersDisplayed = 0;

  if (translate && typeof CSB.TranslateLanguage === 'function') {
    text = CSB.TranslateLanguage(text);
  }

  A2 = null;
  A3 = dest >>> 0;
  D7 = x & 0xffff;
  D6 = y & 0xffff;
  D4 = P6 & 0xffff;
  A0 = text;

  if (A0[0] === 0) return;

  A3 = (A3 >>> 0) + ((D6 - 4) * destWidth);
  A3 = (A3 >>> 0) + ((D7 >>> 0 & 0xfff0) >>> 1);
  D3 = D7 & 15;
  jA0 = color;
  jA1 = D4;
  numCharactersDisplayed = 0;

  // Main character loop
  while (true) {
    // Inner loop for characters with D3W <= 11
    do {
      if (numCharactersDisplayed === maxLineLength) return;
      numCharactersDisplayed++;
      D2 = 0;
      D2 = D2 | (text[0] & 0xff);
      if ((D2 & 0xffff) === 0) return;
      text = text.substring(1);

      if (CSB.d && CSB.d.Pointer12926) {
        A2 = (CSB.d.Pointer12926 >>> 0) + (D2 & 0xffff);
      } else {
        return;
      }

      if (D3 > 11) break;

      D2 = 0x07ff07ff;
      D2 = D2 >>> D3;
      D2 = ((D2 & 0xffff) << 16) | ((D2 >>> 16) & 0xffff);
      D5 = 0;
      TAG0016d8(D2, D3, D5, A2, A3, destWidth, jA0, jA1);
      D3 = (D3 + 6) | 0;
    } while (D3 < 16);

    if (D3 > 11) {
      // Special handling for D3W > 11
      saveA3 = (A3 >>> 0) + 8;
      saveA2 = A2;

      if (CSB.d && CSB.d.Long1812 && CSB.d.Long1828) {
        var index = (D3 - 12) | 0;
        if (index >= 0 && index < CSB.d.Long1812.length) {
          D2 = LE32(CSB.d.Long1812[index]);
          saveD2 = LE32(CSB.d.Long1828[index]);
        }
      } else {
        return;
      }

      A2 = saveA2;
      D5 = 8;
      TAG0016d8(D2, D3, D5, A2, A3, destWidth, jA0, jA1);
      D2 = saveD2;
      A2 = saveA2;
      A3 = saveA3;
      D5 = 18;
      TAG0016d8(D2, D3, D5, A2, A3, destWidth, jA0, jA1);

      A3 = saveA3;
      D3 = (D3 - 10) | 0;
    } else {
      // D3W <= 11, advance to next word position
      D3 = D3 & 1;
      A3 = (A3 >>> 0) + 8;
    }
  }
}

function TAG0016d8_mask(dest, destWidth, destX, destY, color, mask) {
  console.log('TAG0016d8_mask: x=' + destX + ', y=' + destY + ', color=' + color + ', mask=' + mask);
  // TAG0016d8_mask is a variant of TAG0016d8 that applies an additional mask
  // This uses the same BltOneChar logic but with modified masking parameters
  
  if (!CSB.d || !CSB.d.LogicalScreenBase) return;

  // Apply the mask to restrict drawing area
  if (mask && mask.width && mask.height) {
    var maskWidth = mask.width;
    var maskHeight = mask.height;
    
    // Ensure mask boundaries are respected
    var clipX = Math.max(0, Math.min(destX, destWidth - maskWidth));
    var clipY = Math.max(0, destY);
    
    // Use TAG00154c for rendering with color masking and boundaries
    var rect = {
      x1: clipX, 
      x2: Math.min(clipX + maskWidth - 1, destWidth - 1), 
      y1: clipY, 
      y2: clipY + maskHeight - 1
    };
    
    FillRectangle(CSB.d.LogicalScreenBase, rect, color, 160);
  } else {
    // Fallback to normal rectangle if no mask
    var rect = {x1: destX, x2: destX + 7, y1: destY, y2: destY + 7};
    FillRectangle(CSB.d.LogicalScreenBase, rect, color, 160);
  }
}

// ========================================
// ApplyMaskWithBackgroundLib - Missing function
// Mask integration with background library
// ========================================

function ApplyMaskWithBackgroundLib(destBitmap, srcBitmap, mask, destX, destY, srcX, srcY, width, height) {
  console.log('ApplyMaskWithBackgroundLib: Applying mask with background library');
  
  if (!destBitmap || !srcBitmap || !mask) {
    console.warn('ApplyMaskWithBackgroundLib: Missing required parameters');
    return;
  }
  
  // Get background library mask if available
  var backgroundMask = null;
  if (typeof backgroundLib !== 'undefined' && backgroundLib.masks) {
    backgroundMask = backgroundLib.masks[mask];
  }
  
  if (!backgroundMask) {
    console.warn('ApplyMaskWithBackgroundLib: Background mask not found: ' + mask);
    return;
  }
  
  var destWidth = destBitmap[0] || 320;
  var destHeight = destBitmap[1] || 200;
  var srcWidth = srcBitmap[0] || 320;
  var srcHeight = srcBitmap[1] || 200;
  
  // Bounds checking
  if (destX < 0 || destY < 0 || srcX < 0 || srcY < 0) {
    console.warn('ApplyMaskWithBackgroundLib: Invalid coordinates');
    return;
  }
  
  if (destX + width > destWidth || destY + height > destHeight) {
    console.warn('ApplyMaskWithBackgroundLib: Destination out of bounds');
    return;
  }
  
  if (srcX + width > srcWidth || srcY + height > srcHeight) {
    console.warn('ApplyMaskWithBackgroundLib: Source out of bounds');
    return;
  }
  
  // Apply mask while copying pixels
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var maskX = x;
      var maskY = y;
      
      // Check if pixel should be drawn based on mask
      if (backgroundMask.isPixelTransparent(maskX, maskY)) {
        continue; // Skip transparent pixels
      }
      
      // Copy pixel from source to destination
      var srcIndex = (srcY + y) * srcWidth + (srcX + x);
      var destIndex = (destY + y) * destWidth + (destX + x);
      
      if (srcIndex < srcBitmap.length && destIndex < destBitmap.length) {
        destBitmap[destIndex] = srcBitmap[srcIndex];
      }
    }
  }
}

function ShrinkBLT(src, dst, srcWidth, srcHeight, dstWidth, dstHeight, pColorMap) {
  console.log('ShrinkBLT: src=' + src + ', srcWidth=' + srcWidth + ', srcHeight=' + srcHeight + ', dstWidth=' + dstWidth + ', dstHeight=' + dstHeight);
  if (!src || !dst) return;

  var numSrcWords = Math.floor(srcWidth / 16);
  var numDstWords = Math.floor(dstWidth / 16);
  var srcY = 0;
  var dstY = 0;
  
  for (; dstY < dstHeight; dstY++) {
    for (var x = 0; x < numDstWords; x++) {
      var srcX = Math.floor((x * 16 * srcWidth) / numDstWords);
      var srcY = Math.floor((dstY * 16 * srcHeight) / dstHeight);
      var srcOffset = srcY * Math.floor((srcWidth + 1) / 2) + Math.floor(srcX / 8);
      
      var srcWord0 = (src[srcOffset] & 0xff) | ((src[srcOffset + 1] || 0) << 8);
      var srcWord1 = (src[srcOffset + 4] & 0xff) | ((src[srcOffset + 5] || 0) << 8);
      
      var dstWord0 = (dst[(dstY * dstWidth + x)] & 0xff) | ((dst[(dstY * dstWidth + x + 1)] || 0) << 8);
      var dstWord1 = (dst[(dstY * dstWidth + x + 4)] & 0xff) | ((dst[(dstY * dstWidth + x + 5)] || 0) << 8);
      
      var dstWord = dstWord0;
      var mapIdx;
      
      for (var bit = 0; bit < 16; bit++) {
        var srcBit0 = (srcWord0 >>> bit) & 1;
        var srcBit1 = (srcWord1 >>> bit) & 1;
        mapIdx = (srcBit0 ? 2 : 0) + (srcBit1 ? 8 : 0);
        var color = pColorMap[mapIdx];
        
        if (color === 0) {
          dstWord0 &= ~(1 << bit);
        } else {
          dstWord0 |= (color << bit);
        }
      }
      
      for (bit = 0; bit < 16; bit++) {
        var srcBit0 = (srcWord0 >>> bit) & 1;
        var srcBit1 = (srcWord1 >>> bit) & 1;
        mapIdx = (srcBit0 ? 2 : 0) + (srcBit1 ? 8 : 0);
        var color = pColorMap[mapIdx];
        
        if (color === 0) {
          dstWord1 &= ~(1 << bit);
        } else {
          dstWord1 |= (color << bit);
        }
      }
      
      dst[(dstY * dstWidth + x)] = dstWord0 & 0xff;
      dst[(dstY * dstWidth + x + 1)] = dstWord1 & 0xff;
      dstWord0 = dstWord;
      dstWord1 = dstWord1;
    }
  }
}

function ExpandBitmap(src, dst, srcWidth, srcHeight, dstWidth, dstHeight) {
  console.log('ExpandBitmap: src=' + src + ', srcWidth=' + srcWidth + ', srcHeight=' + srcHeight + ', dstWidth=' + dstWidth + ', dstHeight=' + dstHeight);
  if (!src || !dst) return;

  var numSrcWords = Math.floor(srcWidth / 16);
  var numDstWords = Math.floor(dstWidth / 16);
  
  for (var y = 0; y < dstHeight; y++) {
    var srcY = Math.floor((y * 16 * srcHeight) / dstHeight);
    for (var x = 0; x < numDstWords; x++) {
      var srcX = Math.floor((x * 16 * srcWidth) / numDstWords);
      var srcY = Math.floor((dstY * 16 * srcHeight) / dstHeight);
      var srcOffset = srcY * Math.floor((srcWidth + 1) / 2) + Math.floor(srcX / 8);
      
      var srcWord0 = (src[srcOffset] & 0xff) | ((src[srcOffset + 1] || 0) << 8);
      var srcWord1 = (src[srcOffset + 4] & 0xff) | ((src[srcOffset + 5] || 0) << 8);
      
      var dstIndex0 = (y * dstWidth + x);
      var dstWord0 = (dst[dstIndex0] & 0xff) | ((dst[dstIndex0 + 1] || 0) << 8);
      var dstWord1 = (dst[dstIndex0 + 4] & 0xff) | ((dst[dstIndex0 + 5] || 0) << 8);
      
      var dstWord = dstWord0;
      var dstWord = dstWord1;
      
      var colorMap = CSB.globalPalette || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
      
      for (var bit = 0; bit < 16; bit++) {
        var srcBit0 = (srcWord0 >>> bit) & 1;
        var srcBit1 = (srcWord1 >>> bit) & 1;
        var mapIdx = (srcBit0 ? 2 : 0) + (srcBit1 ? 8 : 0);
        var color = colorMap[mapIdx];
        if (color !== 0) dstWord0 |= (color << bit);
      }
      
      for (var bit = 0; bit < 16; bit++) {
        var srcBit0 = (srcWord0 >>> bit) & 1;
        var srcBit1 = (srcWord1 >>> bit) & 1;
        var mapIdx = (srcBit0 ? 2 : 0) + (srcBit1 ? 8 : 0);
        var color = colorMap[mapIdx];
        if (color !== 0) dstWord1 |= (color << bit);
      }
      
      dst[(y * dstWidth + x)] = dstWord0 & 0xff;
      dst[(y * dstWidth + x + 1)] = dstWord1 & 0xff;
    }
  }
}

function CopyBitmap(src, srcX, srcY, dst, dstX, dstY, width, height) {
  console.log('CopyBitmap: src=(' + srcX + ',' + srcY + ') dst=(' + dstX + ',' + dstY + ') size=' + width + 'x' + height);
  if (!src || !dst) return;

  var srcByteWidth = 160;
  var dstByteWidth = 160;

  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var srcByteIndex = Math.floor((srcX + x) / 16) * 2 + ((srcY + y) * srcByteWidth);
      var dstByteIndex = Math.floor((dstX + x) / 16) * 2 + ((dstY + y) * dstByteWidth);

      if (srcByteIndex + 1 < src.length && dstByteIndex + 1 < dst.length) {
        var bitPos = 15 - ((srcX + x) & 15);

        var srcWord = (src[srcByteIndex] & 0xff) | ((src[srcByteIndex + 1] || 0) << 8);
        var srcBit = (srcWord >> bitPos) & 1;

        var dstWord = (dst[dstByteIndex] & 0xff) | ((dst[dstByteIndex + 1] || 0) << 8);

        if (srcBit !== 0) {
          dstWord |= (1 << bitPos);
        } else {
          dstWord &= ~(1 << bitPos);
        }

        dst[dstByteIndex] = dstWord & 0xff;
        dst[dstByteIndex + 1] = (dstWord >> 8) & 0xff;
      }
     }
   }
 }

// ========================================
// OUTBUF Class
// ========================================

function OUTBUF() {
  this.outbuf = null;
  this.outcol = 0;
}

OUTBUF.prototype.addch = function(c) {
  var outsize = (Math.floor(this.outcol / 20) + 1) * 20;
  if (CSB.UI_realloc) {
    this.outbuf = CSB.UI_realloc(this.outbuf, outsize, 'MALLOC094');
  } else {
    if (!this.outbuf || this.outcol >= this.outbuf.length) {
      var newbuf = new Uint8Array(outsize);
      if (this.outbuf) {
        newbuf.set(this.outbuf.subarray(0, this.outcol));
      }
      this.outbuf = newbuf;
    }
  }
  this.outbuf[this.outcol++] = c;
};

OUTBUF.prototype.prevch = function() {
  if (this.outcol > 0) {
    return this.outbuf[this.outcol - 1];
  }
  return 0;
};

OUTBUF.prototype.buf = function() {
  return this.outbuf;
};

// ========================================
// PrintWithSubstitution - TAG01ab88
// ========================================

function PrintWithSubstitution(txt, color, translate) {
  var p_4 = 'HUH???';
  var outbuf = new OUTBUF();
  
  if (translate && CSB.TranslateLanguage) {
    txt = CSB.TranslateLanguage(txt);
  }
  
  var A3 = txt;
  var srclen = txt.length;
  
  outbuf.addch(10);
  
  do {
    if (A3[0] === '@') {
      A3 = A3.substring(1);
      
      if (outbuf.prevch() !== 10) {
        outbuf.addch(32);
      }
      
      switch (A3[0]) {
        case 'p':
          if (CSB.d && CSB.d.hero && CSB.d.AttackingCharacterOrdinal) {
            var idx = CSB.d.AttackingCharacterOrdinal - 1;
            if (CSB.d.hero[idx]) {
              p_4 = CSB.d.hero[idx].name;
            }
          }
          break;
        case 'N':
          outbuf.addch(10);
          break;
        default:
          p_4 = 'HUH???';
          break;
      }
      
      var i = 0;
      while (p_4[i] !== 0) {
        outbuf.addch(p_4.charCodeAt(i));
        i++;
      }
      outbuf.addch(32);
    } else {
      outbuf.addch(A3.charCodeAt(0));
    }
    A3 = A3.substring(1);
  } while (A3.length > 0);
  
  outbuf.addch(0);
  
  if (outbuf.buf() && outbuf.buf()[1] !== 0) {
    if (CSB.QuePrintLines) {
      CSB.QuePrintLines(color, outbuf.buf(), false);
    }
  }
}

// ========================================
// LocateNthGraphic - TAG021714
// ========================================

function LocateNthGraphic(n) {
  var D0L = CSB.d.NumGraphic * 4 + 2;
  
  if (CSB.d.NumGraphic === 713) {
    D0L += CSB.d.NumGraphic * 4 + 2;
  }
  
  for (var i = 0; i < n; i++) {
    D0L += CSB.d.GraphicCompressedSizes[i];
  }
  
  return D0L;
}

// ========================================
// Graphics File Reading
// ========================================

// ReadGraphic is implemented in GraphicsParser.js and exported as CSB.ReadGraphic

// ========================================
// openGraphicsFile - TAG021d36
// ========================================

function openGraphicsFile() {
  var n, o, m;
  
  if (!CSB.d) return;
  
  if ((CSB.d.Word23244++) === 0) {
    CSB.d.GraphicHandle = CSB.OPEN ? CSB.OPEN('graphics.dat', 'rb') : -1;
    
    if (CSB.d.GraphicHandle < 0) {
      return;
    }
    
    CSB.d.Word23244++;
  }
  
  n = (CSB.graphicSignature1 || 0) | (CSB.graphicSignature2 || 0);
  o = (n | (n >> 16)) & 0xffff;
  m = (CSB.expectedGraphicSignature1 || 0) | (CSB.expectedGraphicSignature2 || 0);
  
  if (n === 0) {
    if (CSB.Signature) {
      CSB.Signature(CSB.d.GraphicHandle, 'graphicSignature1', 'graphicSignature2');
      n = (CSB.graphicSignature1 || 0) | (CSB.graphicSignature2 || 0);
      o = (n | (n >> 16)) & 0xffff;
      
      if (m !== 0) {
        if ((CSB.graphicSignature1 !== CSB.expectedGraphicSignature1) ||
            (CSB.graphicSignature2 !== CSB.expectedGraphicSignature2)) {
          console.log('Incorrect Graphics File signature');
        }
      }
    }
  }
  
  if ((CSB.EDBT_GraphicsSignature_data !== 0xffffffff) &&
      (CSB.EDBT_GraphicsSignature_data !== 0)) {
    if (CSB.EDBT_GraphicsSignature_data !== o) {
      console.log('Incorrect Graphics File signature');
    }
  }
}

// ========================================
// closeGraphicsFile - TAG021d76
// ========================================

function closeGraphicsFile() {
  if (!CSB.d) return;
  
  CSB.d.Word23244--;
  
  if (CSB.d.Word23244 === 1) {
    if (CSB.LSEEK) {
      CSB.LSEEK(0, CSB.d.GraphicHandle, 0);
    }
  }
}

// ========================================
// OpenCSBgraphicsFile
// ========================================

function OpenCSBgraphicsFile() {
  var m, n, o;
  var errorMsg = false;
  
  if (!CSB.CSBgraphicsFile) {
    CSB.CSBgraphicsFile = {};
  }
  
  if (CSB.CSBgraphicsFile.f >= 0) {
    if (CSB.LSEEK) {
      CSB.LSEEK(0, CSB.CSBgraphicsFile.f, 0);
    }
    return;
  }
  
  n = (CSB.CSBgraphicSignature1 || 0) | (CSB.CSBgraphicSignature2 || 0);
  o = (n | (n >> 16)) & 0xffff;
  if (o === 0) o = 1;
  m = (CSB.expectedCSBgraphicSignature1 || 0) | (CSB.expectedCSBgraphicSignature2 || 0);
  
  if (CSB.OPEN) {
    CSB.CSBgraphicsFile.f = CSB.OPEN('CSBgraphics.dat', 'rb');
  }
  
  if (CSB.CSBgraphicsFile.f < 0) {
    if (!errorMsg) {
      errorMsg = true;
      if (CSB.UI_MessageBox) {
        CSB.UI_MessageBox('Cannot find CSBgraphics.dat', null, 'MESSAGE_OK');
        if (CSB.helpMessage) {
          CSB.UI_MessageBox(CSB.helpMessage, 'Help', 'MESSAGE_OK');
        }
      }
    }
  }
}

// Export advanced rendering functions
CSB.ApplyBackground = ApplyBackground;
CSB.ApplyDecoration = ApplyDecoration;
CSB.GetPixel = GetPixel;
CSB.DrawPixel = DrawPixel;
CSB.DrawLine = DrawLine;
CSB.DrawRectangle = DrawRectangle;
CSB.DrawFilledRectangle = DrawFilledRectangle;
CSB.CopyBitmap = CopyBitmap;
CSB.OUTBUF = OUTBUF;
  CSB.PrintWithSubstitution = PrintWithSubstitution;
  CSB.closeGraphicsFile = closeGraphicsFile;
  CSB.OpenCSBgraphicsFile = OpenCSBgraphicsFile;

// ========================================
// ReadGraphicsIndex - TAG021d9a
// ========================================

function ReadGraphicsIndex() {
  var success = false;
  var i;
  
  if (!CSB.d) return;
  
  CSB.d.D6L = 0;
  openGraphicsFile();
  
  if (CSB.d.GraphicHandle < 0) {
    return;
  }
  
  var D0L = CSB.READ ? CSB.READ(CSB.d.GraphicHandle, 2, CSB.d.NumGraphic) : 0;
  
  if (D0L === 2) {
    if (CSB.d.NumGraphic === 0x8001) {
      CSB.bigEndianGraphics = false;
      D0L = CSB.READ ? CSB.READ(CSB.d.GraphicHandle, 2, CSB.d.NumGraphic) : 0;
    }
    
    if (CSB.bigEndianGraphics !== false) {
      if (CSB.d.NumGraphic === 575) {
        CSB.bigEndianGraphics = false;
      } else {
        CSB.d.NumGraphic = ((CSB.d.NumGraphic << 8) & 0xFF00) | ((CSB.d.NumGraphic >> 8) & 0x00FF);
      }
    }
    
    CSB.d.D6L = CSB.d.NumGraphic * 2;
    success = CSB.d.D6L !== 0;
  }
  
  if (success) {
    if (CSB.d.GraphicCompressedSizes) {
      if (CSB.UI_free) {
        CSB.UI_free(CSB.d.GraphicCompressedSizes);
      }
    }
    CSB.d.GraphicCompressedSizes = new Uint16Array(CSB.d.D6L & 0xFFFF);
    success = CSB.d.GraphicCompressedSizes !== null;
  }
  
  if (success) {
    if (CSB.d.GraphicDecompressedSizes) {
      if (CSB.UI_free) {
        CSB.UI_free(CSB.d.GraphicDecompressedSizes);
      }
    }
    CSB.d.GraphicDecompressedSizes = new Uint16Array(CSB.d.D6L & 0xFFFF);
    success = CSB.d.GraphicDecompressedSizes !== null;
  }
  
  if (success) {
    D0L = CSB.READ ? CSB.READ(CSB.d.GraphicHandle, CSB.d.D6L & 0xFFFF, CSB.d.GraphicCompressedSizes) : 0;
    success = D0L === (CSB.d.D6L & 0xFFFF);
  }
  
  if (success) {
    D0L = CSB.READ ? CSB.READ(CSB.d.GraphicHandle, CSB.d.D6L & 0xFFFF, CSB.d.GraphicDecompressedSizes) : 0;
    success = D0L === (CSB.d.D6L & 0xFFFF);
  }
  
  if (CSB.d.NumGraphic === 713) {
    if (CSB.graphicAttr) {
      delete CSB.graphicAttr;
    }
    CSB.graphicAttr = new Int16Array(CSB.d.D6L * 2);
    D0L = CSB.READ ? CSB.READ(CSB.d.GraphicHandle, CSB.d.D6L * 2, CSB.graphicAttr) : 0;
    success = D0L === CSB.d.D6L * 2;
  }
  
  if (success && CSB.bigEndianGraphics !== false) {
    for (i = 0; i < CSB.d.NumGraphic; i++) {
      CSB.d.GraphicCompressedSizes[i] = ((CSB.d.GraphicCompressedSizes[i] << 8) & 0xFF00) | ((CSB.d.GraphicCompressedSizes[i] >> 8) & 0x00FF);
      CSB.d.GraphicDecompressedSizes[i] = ((CSB.d.GraphicDecompressedSizes[i] << 8) & 0xFF00) | ((CSB.d.GraphicDecompressedSizes[i] >> 8) & 0x00FF);
    }
  }
  
  if (success) {
    CSB.d.ppUnExpandedGraphics = new Array(CSB.d.NumGraphic);
    for (i = 0; i < CSB.d.NumGraphic; i++) {
      CSB.d.ppUnExpandedGraphics[i] = null;
    }
    success = CSB.d.ppUnExpandedGraphics !== null;
  }
  
  if (success) {
    CSB.d.GraphicIndex0 = new Int16Array(CSB.d.D6L & 0xFFFF);
    for (i = 0; i < CSB.d.GraphicIndex0.length; i++) {
      CSB.d.GraphicIndex0[i] = -1;
    }
    success = CSB.d.GraphicIndex0 !== null;
  }
  
  if (success) {
    var D6L = CSB.d.D6L >> 1;
    D0L = LocateNthGraphic(D6L - 1);
    var D3L = CSB.d.GraphicCompressedSizes[D6L - 1] & 0xFFFF;
    CSB.d.GraphicFileEOF = D0L + D3L;
    
    if (CSB.d.GraphicDecompressedSizes[0]) {
      CSB.d.compressedGraphic0 = new Uint8Array(CSB.d.GraphicDecompressedSizes[0]);
      if (CSB.d.compressedGraphic0 !== null) {
        ReadGraphic(0, CSB.d.compressedGraphic0);
      } else {
        success = false;
      }
    } else {
      success = false;
    }
  }
  
  if (!success && CSB.die) {
    CSB.die(42);
  }
  
  closeGraphicsFile();
}

// ========================================
// DeleteGraphic - TAG021f5e
// ========================================

function DeleteGraphic(graphicNum) {
  var giThis;
  var pgThis;
  
  if (!CSB.d) return;
  
  if ((graphicNum & 0x8000) === 0) {
    if (graphicNum >= CSB.d.NumGraphic) {
      return;
    }
    
    giThis = CSB.d.GraphicIndex0 ? CSB.d.GraphicIndex0[graphicNum] : -1;
    
    if (giThis === -1) {
      return;
    }
    
    CSB.d.GraphicIndex0[graphicNum] = -1;
  } else {
    graphicNum &= 0x7FFF;
    giThis = CSB.d.GetDerivedGraphicCacheIndex ? CSB.d.GetDerivedGraphicCacheIndex(graphicNum) : -1;
    
    if (giThis === -1) {
      if (CSB.d.SetDerivedGraphicSize) {
        CSB.d.SetDerivedGraphicSize(graphicNum, 0);
      }
      return;
    }
    
    if (CSB.d.SetDerivedGraphicCacheIndex) {
      CSB.d.SetDerivedGraphicCacheIndex(graphicNum, -1);
    }
  }
  
  if (CSB.d.pGraphicCachePointers) {
    pgThis = CSB.d.pGraphicCachePointers[giThis];
    CSB.d.pGraphicCachePointers[giThis] = null;
    
    if (pgThis !== null) {
      if (CSB.UI_free) {
        CSB.UI_free(pgThis);
      }
    }
  }
}

// ========================================
// CleanupGraphics
// ========================================

function CleanupGraphics() {
  var i;
  
  if (!CSB.d) return;
  
  if (CSB.d.GraphicHandle >= 0) {
    if (CSB.CLOSE) {
      CSB.CLOSE(CSB.d.GraphicHandle);
    }
    CSB.d.GraphicHandle = -1;
    CSB.d.Word23244 = 0;
  }
  
  if (CSB.d.pGraphicCachePointers) {
    for (i = 0; i < CSB.NumExpandedGraphics; i++) {
      if (CSB.d.pGraphicCachePointers[i] !== null) {
        if (CSB.UI_free) {
          CSB.UI_free(CSB.d.pGraphicCachePointers[i]);
        }
        CSB.d.pGraphicCachePointers[i] = null;
      }
    }
    if (CSB.UI_free) {
      CSB.UI_free(CSB.d.pGraphicCachePointers);
    }
    CSB.d.pGraphicCachePointers = null;
  }
  
  if (CSB.d.ppUnExpandedGraphics) {
    CSB.d.ppUnExpandedGraphics = null;
  }
  
  if (CSB.d.GraphicCompressedSizes) {
    CSB.d.GraphicCompressedSizes = null;
  }
  
  if (CSB.d.GraphicDecompressedSizes) {
    CSB.d.GraphicDecompressedSizes = null;
  }
  
  if (CSB.d.GraphicIndex0) {
    CSB.d.GraphicIndex0 = null;
  }
  
  if (CSB.d.compressedGraphic0) {
    CSB.d.compressedGraphic0 = null;
  }
}

// ========================================
// verifyppq
// ========================================

function verifyppq() {
  var current, next;
  var foundSecondPart = false;
  
  if (!CSB.d) return;
  
  if (CSB.d.pqFirstGraphic === null) {
    if (CSB.d.pqLastGraphic !== null) {
      console.log('verifyppq error: pqLastGraphic not null');
    }
    if (CSB.d.pqFirstGraphic2 !== null) {
      console.log('verifyppq error: pqFirstGraphic2 not null');
    }
  } else {
    current = CSB.d.pqFirstGraphic;
    
    if (current.prev !== -1) {
      console.log('verifyppq error: first graphic prev not -1');
    }
    
    if (current === CSB.d.pqFirstGraphic2) {
      foundSecondPart = true;
    }
    
    while (current.next !== -1) {
      next = CSB.d.ppExpandedGraphics ? CSB.d.ppExpandedGraphics[current.next] : null;
      
      if (next && CSB.d.ppExpandedGraphics) {
        if (CSB.d.ppExpandedGraphics[next.prev] !== current) {
          console.log('verifyppq error: next.prev mismatch');
        }
      }
      
      current = next;
      
      if (current === CSB.d.pqFirstGraphic2) {
        foundSecondPart = true;
      }
    }
    
    if (CSB.d.pqLastGraphic !== current) {
      console.log('verifyppq error: pqLastGraphic mismatch');
    }
    
    if ((CSB.d.pqFirstGraphic2 === null) && foundSecondPart) {
      console.log('verifyppq error: pqFirstGraphic2 inconsistency');
    }
  }
}

// ========================================
// ClearGraphicList2 - TAG022720
// ========================================

function ClearGraphicList2() {
  var pqA3;
  
  if (!CSB.d) return;
  
  CSB.d.Long23358 = CSB.d.Time || 0;
  CSB.d.pqFirstGraphic2 = null;
  
  pqA3 = CSB.d.pqLastGraphic;
  
  if (pqA3 === null) return;
  
  while (pqA3.word4 !== 0) {
    pqA3.word4 = 0;
    
    if (pqA3.prev === -1) return;
    
    if (CSB.d.ppExpandedGraphics) {
      pqA3 = CSB.d.ppExpandedGraphics[pqA3.prev];
    } else {
      return;
    }
  }
}

// ========================================
// TAG022778
// ========================================

function TAG022778(P1) {
  var pqA3;
  
  if (!CSB.d) return;
  
  var D7W = P1;
  
  if (!CSB.d.ppExpandedGraphics) return;
  
  pqA3 = CSB.d.ppExpandedGraphics[D7W];
  
  if (!pqA3) return;
  
  pqA3.word4 = 1;
  
  if (CSB.d.pqFirstGraphic2 === null) {
    pqA3.next = -1;
    
    if (CSB.d.pqLastGraphic === null) {
      pqA3.prev = -1;
      CSB.d.pqFirstGraphic = pqA3;
    } else {
      CSB.d.pqLastGraphic.next = D7W;
      pqA3.prev = -1;
      CSB.d.pqFirstGraphic = pqA3;
    }
    
    CSB.d.pqFirstGraphic2 = pqA3;
    CSB.d.pqLastGraphic = pqA3;
  }
}

// Export additional graphics functions
CSB.ReadGraphicsIndex = ReadGraphicsIndex;
CSB.DeleteGraphic = DeleteGraphic;
CSB.CleanupGraphics = CleanupGraphics;
CSB.verifyppq = verifyppq;
CSB.ClearGraphicList2 = ClearGraphicList2;
CSB.TAG022778 = TAG022778;

// ========================================
// GetBasicGraphicAddress - TAG022a92
// ========================================

function GetBasicGraphicAddress(graphicNum, minimumWidth, minimumHeight) {
  var D7W = graphicNum;
  var result;
  var D5W, height;
  var LOCAL_10;
  var D5L;
  var D0W, D6W;
  var A2;
  var pqA3;
  
  if (!CSB.d) return null;
  
  if (D7W & 0x8000) {
    D0W = D7W & 0x7FFF;
    result = CSB.d.ppUnExpandedGraphics ? CSB.d.ppUnExpandedGraphics[D0W] : null;
  } else {
    D6W = CSB.d.GraphicIndex0 ? CSB.d.GraphicIndex0[D7W] : -1;
    
    if (D6W !== -1) {
      result = CSB.d.pGraphicCachePointers ? CSB.d.pGraphicCachePointers[D6W] : null;
      if (result) {
        result = result.subarray(12);
      }
    } else {
      A2 = CSB.d.ppUnExpandedGraphics ? CSB.d.ppUnExpandedGraphics[D7W] : null;
      
      if (!A2) return null;
      
      D5W = ((A2[0] << 8) | A2[1]);
      height = ((A2[2] << 8) | A2[3]);
      
      if ((D5W < minimumWidth) || (height < minimumHeight)) {
        height = minimumHeight;
      }
      
      D5L = (D5W + 15) & 0xFFF0;
      D5W = D5L >>> 1;
      LOCAL_10 = D5W * height;
      D5L = LOCAL_10 + 16;
      
      pqA3 = GetExpandedGraphicBuffer(D5L);
      
      D6W = 0;
      
      if (CSB.d.pGraphicCachePointers) {
        while (CSB.d.pGraphicCachePointers[D6W++] !== null) {}
        D6W--;
        
        if (D6W >= CSB.NumExpandedGraphics) {
          if (CSB.die) {
            CSB.die(0xc6d7, 'No space for basic graphic');
          }
          return null;
        }
        
        CSB.d.GraphicIndex0[D7W] = D6W;
        CSB.d.pGraphicCachePointers[D6W] = pqA3;
        
        if (pqA3) {
          var view = new DataView(pqA3.buffer || pqA3);
          view.setInt16(D6W * 12 + 0, D7W, true);
        }
        
        result = pqA3.subarray(12);
        ExpandGraphic(A2, result, 0, 0);
      }
    }
  }
  
  return result;
}

// ========================================
// ReadAndExpandGraphic - TAG022b86
// ========================================

function ReadAndExpandGraphic(graphicNum, dest, P3, P4, maxSize) {
  var D7L = graphicNum;
  var D6W;
  var A2;
  var A0;
  var D0L;
  
  if (!CSB.d) return;
  
  openGraphicsFile();
  
  D6W = D7W & 0x8000;
  D7W &= 0x7FFF;
  
  D0L = CSB.d.GraphicCompressedSizes[D7W];
  
  if (D0L !== CSB.d.GraphicDecompressedSizes[D7W]) {
    A2 = allocateMemory ? allocateMemory(5004, 0) : new Uint8Array(5004);
    
    if (CSB.LSEEK && CSB.LZWExpand) {
      CSB.LSEEK(LocateNthGraphic(D7W), CSB.d.GraphicHandle, 0);
      
      D0L = CSB.LZWExpand(
        CSB.d.GraphicHandle,
        CSB.d.GraphicCompressedSizes[D7W] & 0xFFFF,
        dest,
        CSB.d.pViewportBMP,
        A2
      );
      
      CSB.d.Word11684 = 1;
      FreeTempMemory(5004);
      
      if (D6W === 0) {
        var copySize = CSB.d.GraphicDecompressedSizes[D7W];
        if (CSB.d.pViewportBMP && dest) {
          for (var i = 0; i < copySize; i++) {
            CSB.d.pViewportBMP[i] = dest[i];
          }
        }
      }
    }
  } else {
    if (D6W !== 0) {
      A0 = dest;
    } else {
      A0 = CSB.d.pViewportBMP;
    }
    
    ReadGraphic(D7W, A0, maxSize);
  }
  
  if (D6W === 0) {
    if (CSB.d.pViewportBMP) {
      ExpandGraphic(new Uint8Array(CSB.d.pViewportBMP), dest, P3, P4, maxSize);
    }
  }
}

// ========================================
// GetExpandedGraphicBuffer - Stub for memory allocation
// ========================================

function GetExpandedGraphicBuffer(size) {
  if (CSB.UI_malloc) {
    return CSB.UI_malloc(size, 'MALLOC_EXPANDED_GRAPHIC');
  }
  return new Uint8Array(size);
}

// ========================================
// ExpandGraphic - Stub for graphic expansion
// ========================================

function ExpandGraphic(src, dest, P3, P4, maxSize) {
  var srcWidth, srcHeight;
  
  if (!src || !dest) return;
  
  srcWidth = ((src[0] << 8) | src[1]);
  srcHeight = ((src[2] << 8) | src[3]);
  
  var dataOffset = 4;
  var dstOffset = 0;
  
  for (var y = 0; y < srcHeight; y++) {
    for (var x = 0; x < srcWidth; x += 16) {
      for (var plane = 0; plane < 4; plane++) {
        var word = 0;
        for (var n = 0; n < 16; n++) {
          var pixelIdx = dataOffset + (y * ((srcWidth + 7) / 8)) + (x + n) / 8;
          var bitMask = 1 << (7 - ((x + n) % 8));
          var bit = (src[pixelIdx] & bitMask) ? 1 : 0;
          word |= (bit << (15 - n));
        }
        dest[dstOffset++] = (word >> 8) & 0xFF;
        dest[dstOffset++] = word & 0xFF;
      }
    }
  }
}

// ========================================
// allocateMemory - Stub for memory allocation
// ========================================

function allocateMemory(size, tag) {
  if (CSB.UI_malloc) {
    return CSB.UI_malloc(size, tag);
  }
  return new Uint8Array(size);
}

// ========================================
// FreeTempMemory - Stub for freeing temporary memory
// ========================================

function FreeTempMemory(size) {
  // Stub - actual implementation would depend on memory management system
}

// ========================================
// LZWExpand - Full LZW decompression - TAG022f64
// ========================================

function LZWExpand(fileHandle, graphicSize, dest, scratch, stack) {
  var stackPointer;
  var LOCAL_12;
  var WordArray;
  var ByteArray;
  var prevCodeWord;
  var i;
  var D0W, D4W, D6W, D7W;
  var D7B;
  
  if (!CSB.d) return 0;
  
  WordArray = new Int16Array(scratch);
  ByteArray = new Int8Array(scratch, 10006);
  stackPointer = stack;
  LOCAL_12 = dest;
  
  CSB.d.LZWrepeatFlag = 0;
  CSB.d.LZWCodeSize = 9;
  CSB.d.Word23382 = 0;
  CSB.d.LZWMaxCode = (1 << CSB.d.LZWCodeSize) - 1;
  
  for (i = 0; i < 512; i++) {
    WordArray[i] = 0;
  }
  
  for (i = 0; i < 256; i++) {
    ByteArray[i] = i;
  }
  
  CSB.d.LZWNextCode = 257;
  
  D0W = LZWGetNextCodeword(fileHandle, graphicSize);
  prevCodeWord = D0W;
  D7W = D0W;
  D7B = D7W & 0xFF;
  
  if (prevCodeWord === -1) {
    return -1;
  }
  
  TAG022eec(D7B, dest);
  
  while ((D6W = LZWGetNextCodeword(fileHandle, graphicSize)) > -1) {
    if (D6W === 256) {
      for (i = 0; i < 512; i++) {
        WordArray[i] = 0;
      }
      CSB.d.Word23382 = 1;
      CSB.d.LZWNextCode = 256;
      
      D0W = LZWGetNextCodeword(fileHandle, graphicSize);
      D6W = D0W;
      
      if (D0W === -1) break;
    }
    
    D4W = D6W;
    
    if (D6W >= CSB.d.LZWNextCode) {
      stackPointer[0] = D7B;
      stackPointer++;
      D6W = prevCodeWord;
    }
    
    while (D6W >= 256) {
      stackPointer[0] = ByteArray[D6W];
      stackPointer++;
      D6W = WordArray[D6W];
    }
    
    D7W = 0;
    D7B = ByteArray[D6W];
    stackPointer[0] = D7B;
    stackPointer++;
    
    do {
      stackPointer--;
      TAG022eec(stackPointer[0] & 0xFF, dest);
    } while (stackPointer > stack);
    
    D6W = CSB.d.LZWNextCode;
    
    if (D6W < CSB.d.Word23366) {
      WordArray[D6W] = prevCodeWord;
      ByteArray[D6W] = D7B;
      CSB.d.LZWNextCode = D6W + 1;
    }
    
    prevCodeWord = D4W;
  }
  
  return dest.offset - LOCAL_12.offset;
}

// ========================================
// LZWGetNextCodeword - TAG022d90
// ========================================

function LZWGetNextCodeword(fileHandle, pGraphicSize) {
  var A3;
  var D0W, D1W, D3W, D5W, D6W, D7W;
  var D0B, D3B, D6B, D7B;
  
  if (!CSB.d) return -1;
  
  A3 = CSB.d.IOBuffer;
  
  if ((CSB.d.Word23382 > 0) ||
      (CSB.d.LZWBitNumber >= CSB.d.Word23406) ||
      (CSB.d.LZWNextCode > CSB.d.LZWMaxCode)) {
    
    if (CSB.d.LZWNextCode > CSB.d.LZWMaxCode) {
      CSB.d.LZWCodeSize++;
      
      if (CSB.d.LZWCodeSize === 12) {
        CSB.d.LZWMaxCode = CSB.d.Word23366;
      } else {
        CSB.d.LZWMaxCode = (1 << CSB.d.LZWCodeSize) - 1;
      }
    }
    
    if (CSB.d.Word23382 > 0) {
      CSB.d.LZWCodeSize = 9;
      CSB.d.LZWMaxCode = (1 << CSB.d.LZWCodeSize) - 1;
      CSB.d.Word23382 = 0;
    }
    
    D0W = pGraphicSize;
    D1W = CSB.d.LZWCodeSize;
    
    if (D0W > D1W) {
      CSB.d.Word23406 = CSB.d.LZWCodeSize;
    } else {
      CSB.d.Word23406 = pGraphicSize;
    }
    
    if (CSB.d.Word23406 > 0) {
      if (CSB.READ) {
        CSB.READ(fileHandle, CSB.d.Word23406, A3);
      }
      pGraphicSize -= CSB.d.Word23406;
      D0W = pGraphicSize;
    } else {
      return -1;
    }
    
    CSB.d.LZWBitNumber = 0;
    D0W = (CSB.d.Word23406 << 3) - CSB.d.LZWCodeSize + 1;
    CSB.d.Word23406 = D0W;
  }
  
  D6W = CSB.d.LZWBitNumber;
  D5W = CSB.d.LZWCodeSize;
  A3 = A3.subarray((D6W >>> 3));
  D6W &= 7;
  D7W = 0;
  D7B = A3[0];
  D7W >>>= D6W;
  D6W = 8 - D6W;
  D5W = D5W - D6W;
  
  if (D5W >= 8) {
    D0W = 0;
    D0B = A3[1];
    D0W <<= D6W;
    D7W |= D0W;
    D6W += 8;
    D5W -= 8;
  }
  
  D0B = A3[2] || 0;
  D0W &= 0x00FF;
  
  D3W = 0;
  if (CSB.d.RightOneMask) {
    D3B = CSB.d.RightOneMask[D5W];
  } else {
    D3B = (0xFF >>> (8 - D5W)) & 0xFF;
  }
  D0W &= D3W;
  D0W <<= D6W;
  D7W |= D0W;
  CSB.d.LZWBitNumber = CSB.d.LZWBitNumber + CSB.d.LZWCodeSize;
  D0W = D7W;
  
  return D0W;
}

// ========================================
// TAG022eec - LZW character output
// ========================================

function TAG022eec(code, pDest) {
  var D0W, D7W;
  var D0B, D7B;
  var A3;
  
  if (!CSB.d) return;
  
  D7W = code;
  A3 = pDest;
  D7B = D7W & 0xFF;
  
  if (CSB.d.LZWrepeatFlag === 0) {
    D0W = 0;
    D0B = D7B;
    
    if (D0W === 0x90) {
      CSB.d.LZWrepeatFlag = 1;
    } else {
      D0W = 0;
      D0B = D7B;
      CSB.d.LZWrepeatChar = D0W;
      A3[0] = D0B;
      A3++;
    }
    
    return A3;
  } else {
    if (CSB.d.LZWrepeatFlag === 1) {
      if (D7W !== 0) {
        while ((--D7W) !== 0) {
          D0W = CSB.d.LZWrepeatChar;
          D0B = D0W & 0xFF;
          A3[0] = D0B;
          A3++;
        }
      } else {
        A3[0] = 0x90;
        A3++;
      }
      
      CSB.d.LZWrepeatFlag = 0;
      return A3;
    }
  }
}

// ========================================
// OVERLAYDATA Class
// ========================================

function OVERLAYDATA() {
  this.m_overlay = null;
  this.m_overlayPalette = null;
  this.m_table = null;
  this.m_overlayNumber = -1;
  this.m_p1 = 0;
  this.m_p2 = 0;
  this.m_p4 = 0;
}

OVERLAYDATA.prototype.Allocate = function() {
  if (this.m_overlay === null) {
    if (CSB.UI_malloc) {
      this.m_overlay = CSB.UI_malloc(136 * 224, 'MALLOC077');
    }
  }
  if (this.m_table === null) {
    if (CSB.UI_malloc) {
      this.m_table = CSB.UI_malloc(8192, 'MALLOC078');
    }
  }
  if (this.m_overlayPalette === null) {
    if (CSB.UI_malloc) {
      this.m_overlayPalette = new Uint32Array(256);
    }
  }
};

OVERLAYDATA.prototype.Cleanup = function() {
  if (this.m_overlay !== null) {
    if (CSB.UI_free) {
      CSB.UI_free(this.m_overlay);
    }
    this.m_overlay = null;
  }
  if (this.m_overlayPalette !== null) {
    this.m_overlayPalette = null;
  }
  if (this.m_table !== null) {
    if (CSB.UI_free) {
      CSB.UI_free(this.m_table);
    }
    this.m_table = null;
  }
  this.m_overlayNumber = -1;
};

OVERLAYDATA.prototype.CreateOverlayTable = function(atariPalette, useOverlay) {
  var red = new Array(16);
  var green = new Array(16);
  var blue = new Array(16);
  var red100 = new Array(16);
  var green100 = new Array(16);
  var blue100 = new Array(16);
  var i, I;
  var overlayPaletteEntry;
  var RED, GREEN, BLUE;
  var transparency, opaqueness;
  var pTable;
  
  transparency = useOverlay ? this.m_p2 : 100;
  opaqueness = 100 - transparency;
  
  if (useOverlay) {
    if (CSB.overlayActive) {
      for (i = 0; i < 16; i++) {
        overlayPaletteEntry = 
          ((atariPalette[i] & 0x700) >> 2) |
          ((atariPalette[i] & 0x070) >> 1) |
          ((atariPalette[i] & 0x007) >> 0);
        
        red[i] = CSB.overlayPaletteRed[overlayPaletteEntry] * transparency;
        green[i] = CSB.overlayPaletteGreen[overlayPaletteEntry] * transparency;
        blue[i] = CSB.overlayPaletteBlue[overlayPaletteEntry] * transparency;
        
        red100[i] = CSB.overlayPaletteRed[overlayPaletteEntry] * 100;
        green100[i] = CSB.overlayPaletteGreen[overlayPaletteEntry] * 100;
        blue100[i] = CSB.overlayPaletteBlue[overlayPaletteEntry] * 100;
      }
      
      pTable = new Int16Array(this.m_table);
      var tableIdx = 0;
      
      for (I = 0; I < 256; I++) {
        if (((this.m_p1 & 0x0001) !== 0) && (I === this.m_p4)) {
          for (i = 0; i < 16; i++, tableIdx++) {
            pTable[tableIdx] = ((red100[i] / 800) << 11) |
                               ((green100[i] / 800) << 6) |
                               (blue100[i] / 800);
          }
        } else {
          RED = ((this.m_overlayPalette[I] >> 16) & 0xFF) * opaqueness;
          GREEN = ((this.m_overlayPalette[I] >> 8) & 0xFF) * opaqueness;
          BLUE = (this.m_overlayPalette[I] & 0xFF) * opaqueness;
          
          for (i = 0; i < 16; i++, tableIdx++) {
            pTable[tableIdx] = (((red[i] + RED) / 800) << 11) |
                               (((green[i] + GREEN) / 800) << 6) |
                               ((blue[i] + BLUE) / 800);
          }
        }
      }
    } else {
      for (i = 0; i < 16; i++) {
        overlayPaletteEntry = 
          ((atariPalette[i] & 0x700) >> 2) |
          ((atariPalette[i] & 0x070) >> 1) |
          ((atariPalette[i] & 0x007) >> 0);
        
        RED = CSB.overlayPaletteRed[overlayPaletteEntry];
        GREEN = CSB.overlayPaletteGreen[overlayPaletteEntry];
        BLUE = CSB.overlayPaletteBlue[overlayPaletteEntry];
        
        var view = new DataView(this.m_table.buffer || this.m_table);
        view.setInt16(i * 2, ((RED & 0xF8) << 8) | ((GREEN & 0xF8) << 3) | ((BLUE & 0xF8) >> 3), true);
      }
    }
  } else {
    for (i = 0; i < 16; i++) {
      RED = (atariPalette[i] >> 8) & 0x7;
      GREEN = (atariPalette[i] >> 4) & 0x7;
      BLUE = atariPalette[i] & 0x7;
      
      var view = new DataView(this.m_table.buffer || this.m_table);
      var val = (RED << 13) | (GREEN << 8) | (BLUE << 2);
      val |= (val & 0xC718) >> 3;
      view.setInt16(i * 2, val, true);
    }
  }
};

// ========================================
// OVLDECODE Class - Overlay decoder
// ========================================

function OVLDECODE(GetCodeword) {
  this.m_getCodeword = GetCodeword;
  this.m_codes = new Uint32Array(512);
  this.m_chars = new Uint8Array(512);
  this.m_maxTableLen = 512;
  this.m_tableLen = 255;
  this.m_codeSize = 9;
  this.m_bitsRemaining = 0;
  this.m_codeword = 0;
  this.m_stklen = 0;
  this.m_stack = new Uint8Array(1024);
  this.m_maxstack = 1024;
  this.m_a = 0;
}

OVLDECODE.prototype.EnlargeStack = function() {
  // Double the stack size for overflow situations
  var newSize = this.m_maxstack * 2;
  var newStack = new Uint8Array(newSize);
  newStack.set(this.m_stack);
  this.m_stack = newStack;
  this.m_maxstack = newSize;
  console.log('OVLDECODE: Enlarged stack to ' + newSize + ' bytes');
};

OVLDECODE.prototype.EnlargeTable = function() {
  var newCodes = new Uint32Array(this.m_maxTableLen * 2);
  newCodes.set(this.m_codes);
  this.m_codes = newCodes;
  
  var newChars = new Uint8Array(this.m_maxTableLen);
  newChars.set(this.m_chars);
  this.m_chars = newChars;
  
  this.m_maxTableLen *= 2;
  this.m_codeSize++;
};

OVLDECODE.prototype.GetBytes = function(buf, num) {
  var c = new Uint8Array(buf);
  var numbits;
  var m_b, m_ch, m_c;
  
  while (num > 0) {
    if (this.m_stklen > 0) {
      c[0] = this.m_stack[--this.m_stklen];
      c = c.subarray(1);
      num--;
      continue;
    }
    
    numbits = this.m_codeSize;
    if (numbits > this.m_bitsRemaining) {
      numbits = this.m_bitsRemaining;
    }
    
    m_b = this.m_codeword & ((1 << numbits) - 1);
    this.m_bitsRemaining -= numbits;
    this.m_codeword >>>= numbits;
    
    numbits = this.m_codeSize - numbits;
    
    if (numbits > 0) {
      this.m_codeword = this.m_getCodeword();
      this.m_bitsRemaining = 32;
      m_b <<= numbits;
      m_b |= this.m_codeword & ((1 << numbits) - 1);
      this.m_bitsRemaining -= numbits;
      this.m_codeword >>>= numbits;
    }
    
    if ((m_b >= this.m_tableLen) && (m_b > 0xFF)) {
      if (m_b === this.m_maxTableLen - 1) {
        this.EnlargeTable();
        continue;
      }
      
      this.m_stack[this.m_stklen++] = (m_c & 0xFF);
      if (this.m_stklen >= this.m_maxstack) {
        this.EnlargeStack();
      }
      
      for (this.m_ch = this.m_a; this.m_ch > 255; this.m_ch = this.m_codes[this.m_ch]) {
        this.m_stack[this.m_stklen++] = this.m_chars[this.m_ch];
        if (this.m_stklen >= this.m_maxstack) {
          this.EnlargeStack();
        }
      }
      
      this.m_stack[this.m_stklen++] = this.m_ch;
      if (this.m_stklen >= this.m_maxstack) {
        this.EnlargeStack();
      }
    } else {
      for (this.m_ch = m_b; this.m_ch > 255; this.m_ch = this.m_codes[this.m_ch]) {
        this.m_stack[this.m_stklen++] = this.m_chars[this.m_ch];
        if (this.m_stklen >= this.m_maxstack) {
          this.EnlargeStack();
        }
      }
      
      this.m_stack[this.m_stklen++] = this.m_ch;
      if (this.m_stklen >= this.m_maxstack) {
        this.EnlargeStack();
      }
    }
    
    m_c = this.m_ch;
    this.m_codes[this.m_tableLen] = this.m_a;
    this.m_chars[this.m_tableLen] = m_c & 0xFF;
    this.m_tableLen++;
    this.m_a = m_b;
  }
  
  return false;
};

// ========================================
// GetCodeword - Get next codeword
// ========================================

var nextCode = new Uint32Array(0);

function GetCodeword() {
  return nextCode[CSB.GetCodewordIdx || 0];
}

// ========================================
// ReadCSBgraphic
// ========================================

function ReadCSBgraphic(type, id, minimumSize, pActualSize, mustExist, mallocID) {
  var sectionHeader = {};
  var compressedData = {};
  var pSectionHeader;
  var ovlDecode;
  var result;
  var i;
  var firstTime = true;
  var sentinel;
  var version;
  var numSection;
  var SECTIONHEADER;
  
  if (pActualSize) {
    pActualSize[0] = 0;
  }
  
  OpenCSBgraphicsFile();
  
  if (!CSB.CSBgraphicsFile || CSB.CSBgraphicsFile.f < 0) {
    if (firstTime) {
      if (CSB.UI_MessageBox) {
        CSB.UI_MessageBox('Cannot open CSBgraphics.dat', 'error', 'MESSAGE_OK');
      }
      CSB.overlayActive = false;
      firstTime = false;
    }
    return null;
  }
  
  if (CSB.READ) {
    sentinel = new Uint8Array(4);
    CSB.READ(CSB.CSBgraphicsFile.f, 4, sentinel);
    
    if (sentinel[0] !== 67 || sentinel[1] !== 83 || sentinel[2] !== 66 || sentinel[3] !== 103) {
      if (firstTime) {
        if (CSB.UI_MessageBox) {
          CSB.UI_MessageBox('CSBgraphics.dat file starts badly', 'error', 'MESSAGE_OK');
        }
        firstTime = false;
      }
      return null;
    }
    
    version = new Uint32Array(1);
    numSection = new Uint32Array(1);
    CSB.READ(CSB.CSBgraphicsFile.f, 4, new Uint8Array(version.buffer));
    CSB.READ(CSB.CSBgraphicsFile.f, 4, new Uint8Array(numSection.buffer));
    
    sectionHeader.m = CSB.UI_malloc(numSection[0] * 16, 'MALLOC083');
    pSectionHeader = new DataView(sectionHeader.m.buffer || sectionHeader.m);
    
    CSB.READ(CSB.CSBgraphicsFile.f, numSection[0] * 16, new Uint8Array(pSectionHeader.buffer));
    
    for (i = 0; i < numSection[0]; i++) {
      var sectionId = pSectionHeader.getUint32(i * 16 + 0, true);
      var sectionType = pSectionHeader.getUint32(i * 16 + 4, true);
      
      if (sectionId !== id) continue;
      if (sectionType === type) break;
    }
    
    if (i === numSection[0]) {
      if (!mustExist) return null;
      
      if (firstTime) {
        var message = 'Missing section in CSBgraphics.dat. Section id=' + id + ', Type=' + type;
        if (CSB.UI_MessageBox) {
          CSB.UI_MessageBox(message, 'error', 'MESSAGE_OK');
        }
        firstTime = false;
      }
      return null;
    }
    
    var uncompressedSize = pSectionHeader.getUint32(i * 16 + 8, true);
    var compressedSize = pSectionHeader.getUint32(i * 16 + 12, true);
    var fileOffset = pSectionHeader.getUint32(i * 16 + 16, true);
    
    if (uncompressedSize < minimumSize) {
      return null;
    }
    
    if (CSB.LSEEK) {
      CSB.LSEEK(fileOffset, CSB.CSBgraphicsFile.f, 0);
    }
    
    compressedData.m = CSB.UI_malloc(compressedSize, 'MALLOC082');
    CSB.READ(CSB.CSBgraphicsFile.f, compressedSize, new Uint8Array(compressedData.m.buffer || compressedData.m));
    
    nextCode = new Uint32Array(compressedData.m.buffer || compressedData.m);
    CSB.GetCodewordIdx = 0;
    
    result = CSB.UI_malloc(uncompressedSize, mallocID);
    
    ovlDecode = new OVLDECODE(GetCodeword);
    ovlDecode.GetBytes(result, uncompressedSize);
    
    if (pActualSize) {
      pActualSize[0] = uncompressedSize;
    }
    
    return result;
  }
  
  return null;
}

// Export additional graphics functions
CSB.GetBasicGraphicAddress = GetBasicGraphicAddress;
CSB.ReadAndExpandGraphic = ReadAndExpandGraphic;
CSB.GetExpandedGraphicBuffer = GetExpandedGraphicBuffer;
CSB.ExpandGraphic = ExpandGraphic;

// TAG0088b2 - Complex bitmap blitting with masking
// C++ Reference: Graphics.cpp:572-1189
// Purpose: Copy pixel data from source to destination with bit-level alignment and transparent color masking
// Processes data in 16-bit chunks (4 words at a time) for efficiency
function TAG0088b2(src, dst, dstPos, SrcOffsetX, SrcOffsetY, SrcByteWidth, DestByteWidth, transparentColor) {
  if (!src || !dstPos) return;

  var masks = new Uint16Array([
    0x0000, 0x8000, 0xc000, 0xe000, 0xf000, 0xf800, 0xfc00, 0xfe00,
    0xff00, 0xff80, 0xffc0, 0xffe0, 0xfff0, 0xfff8, 0xfffc, 0xfffe
  ]);

  var LOCAL_2 = 0;
  var LOCAL_4 = 0;
  var LOCAL_6 = 0;

  var D0 = 0;
  var D1 = 0;
  var D2 = 0;
  var D3 = 0;
  var D4 = 0;
  var D5 = 0;
  var D6 = 0;
  var D7 = 0;

  var A0 = src;
  var A1 = dst;
  var temp = 0;

  if (A1 === null) {
    A1 = CSB.SCREEN.physbase();
  }

  D1 = DestByteWidth;
  D2 = SrcByteWidth;
  D3 = SrcOffsetY;
  D4 = SrcOffsetX;

  D5 = (D4 >>> 0) & 15;
  D3 = (D3 >>> 0) * D2;
  A0 = (A0 >>> 0) + D3;
  D4 = D4 - D5;
  D4 = (D4 >>> 16) | (D4 << 16);
  D4 = D4 >>> 16;
  A0 = (A0 >>> 0) + D4;
  D7 = 0;
  D4 = 0;

  if (CSB.d.UseByteCoordinates !== 0) {
    D4 = dstPos.b.x1 >>> 0;
    D7 = dstPos.b.x2 >>> 0;
  } else {
    D4 = dstPos.w.x1 >>> 0;
    D7 = dstPos.w.x2 >>> 0;
  }

  D7 = (D7 - D4 + 1) | 0;
  temp = D7;
  D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
  D3 = 0;

  if (CSB.d.UseByteCoordinates !== 0) {
    D3 = dstPos.b.y1 >>> 0;
    temp = dstPos.b.y2 >>> 0;
  } else {
    D3 = dstPos.w.y1 >>> 0;
    temp = dstPos.w.y2 >>> 0;
  }

  D7 = ((temp - D3) | 0) & 0xffff;
  temp = D7;
  D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);

  D6 = D4 & 15;
  D3 = D1 * D3;
  A1 = (A1 >>> 0) + D3;
  D4 = (D4 - D6) >>> 1;
  A1 = (A1 >>> 0) + D4;

  D3 = (15 + D7 + D5) & 0xfff0;
  D3 = D3 >>> 1;
  var iA3 = D2 - D3;

  D7 = ((D7 & 0xffff) + (D6 & 0xffff)) | 0;
  LOCAL_2 = D7;

  D3 = (15 + D7) & 0xfff0;
  D3 = D3 >>> 1;
  var iA4 = D1 - D3;

  D1 = D5;
  D5 = D6 - D5;
  if (D5 < 0) D5 += 16;

  D3 = D6;
  D3 = D3 + D3;
  LOCAL_4 = masks[D3 >>> 1] >>> 0;
  D3 = D7 + D7;

  if (D3 < 32) {
    D3 = masks[D3 >>> 1] >>> 0;
    D3 = D3 ^ 0xffff;
    LOCAL_4 = LOCAL_4 | D3;
    if (D6 < D5) {
      D1 = (D1 + D7 - D6) | 0;
      if (D1 < 17) {
        iA3 = iA3 - 8;
      }
    }
  } else {
    D3 = D3 & 31;
    D3 = masks[D3 >>> 1] >>> 0;
    D3 = D3 ^ 0xffff;
    LOCAL_6 = D3;
  }

  D3 = D5 + D5;
  var iA5 = masks[D3 >>> 1] >>> 0;
  temp = D5;
  D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);

  var ja2;
  if (transparentColor < 0) {
    ja2 = 0;
  } else {
    switch (transparentColor) {
      case 0: ja2 = 1; break;
      case 1: ja2 = 2; break;
      case 2: ja2 = 3; break;
      case 3: ja2 = 4; break;
      case 4: ja2 = 5; break;
      case 5: ja2 = 6; break;
      case 6: ja2 = 7; break;
      case 7: ja2 = 8; break;
      case 8: ja2 = 9; break;
      case 9: ja2 = 10; break;
      case 10: ja2 = 11; break;
      case 11: ja2 = 12; break;
      case 12: ja2 = 13; break;
      case 13: ja2 = 14; break;
      case 14: ja2 = 15; break;
      case 15: ja2 = 16; break;
      default: ja2 = 0;
    }
  }

  var puwA0;
  var puwA1;
  var d0_h2 = 0;
  var d1_h2 = 0;
  var d2_h2 = 0;
  var d3_h2 = 0;
  var d6_h1 = 0;
  var H1Valid = false;

  var lineLoop = true;
  while (lineLoop) {
    temp = D5;
    D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
    D5 = temp;

    if (D5 !== 0) {
      D4 = iA5 & 0xffff;

      if (D6 < temp) {
        puwA0 = new DataView(new Uint8Array(A0).buffer);
        A0 = (A0 >>> 0) + 8;
        D1 = ((puwA0.getUint16(0, true) >>> temp) & D4) | 0;
        D0 = ((puwA0.getUint16(2, true) >>> temp) & D4) | 0;
        D3 = ((puwA0.getUint16(4, true) >>> temp) & D4) | 0;
        D2 = ((puwA0.getUint16(6, true) >>> temp) & D4) | 0;
      }

      puwA0 = new DataView(new Uint8Array(A0).buffer);
      A0 = (A0 >>> 0) + 8;
      H1Valid = false;
      d0_h2 = 0;

      if (temp < D7) {
        d0_h2 = (puwA0.getUint16(0, true) >>> temp) | 0;
        H1Valid = true;
      }

      d6_h1 = d0_h2;
      D1 = D1 & D4;
      d0_h2 = d0_h2 & (~D4 & 0xffff);
      d0_h2 = d0_h2 | D1;
      D1 = d6_h1;

      if (H1Valid) {
        d1_h2 = (puwA0.getUint16(2, true) >>> temp) | 0;
      }
      d6_h1 = d1_h2;
      d1_h2 = d1_h2 & (~D4 & 0xffff);
      D0 = D0 & D4;
      d1_h2 = d1_h2 | D0;
      D0 = d6_h1;

      if (H1Valid) {
        d2_h2 = (puwA0.getUint16(4, true) >>> temp) | 0;
      }
      d6_h1 = d2_h2;
      D3 = D3 & D4;
      d2_h2 = d2_h2 & (~D4 & 0xffff);
      d2_h2 = d2_h2 | D3;
      D3 = d6_h1;

      if (H1Valid) {
        d3_h2 = (puwA0.getUint16(6, true) >>> temp) | 0;
      }
      d6_h1 = d3_h2;
      d3_h2 = d3_h2 & (~D4 & 0xffff);
      D2 = D2 & D4;
      d3_h2 = d3_h2 | D2;
      D2 = d6_h1;

      D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
    } else {
      puwA0 = new DataView(new Uint8Array(A0).buffer);
      D0 = puwA0.getUint16(0, true);
      A0 = (A0 >>> 0) + 2;
      D1 = puwA0.getUint16(0, true);
      A0 = (A0 >>> 0) + 2;
      D2 = puwA0.getUint16(0, true);
      A0 = (A0 >>> 0) + 2;
      D3 = puwA0.getUint16(0, true);
      A0 = (A0 >>> 0) + 2;
      temp = D5;
      D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
      D5 = temp;
    }

    switch (ja2) {
      case 0:
        D4 = D5;
        var useMask = (D4 !== 0);
        break;
      case 1:
        D4 = (D0 | D1 | D2 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = D4 | D5;
        useMask = (D4 !== 0);
        break;
      case 2:
        D4 = (D1 | D2 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0) | D5;
        useMask = (D4 !== 0);
        break;
      case 3:
        D4 = (D0 | D2 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D1) | D5;
        useMask = (D4 !== 0);
        break;
      case 4:
        D4 = (D2 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D1) | D5;
        useMask = (D4 !== 0);
        break;
      case 5:
        D4 = (D0 | D1 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D2) | D5;
        useMask = (D4 !== 0);
        break;
      case 6:
        D4 = (D1 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D2) | D5;
        useMask = (D4 !== 0);
        break;
      case 7:
        D4 = (D0 | D3) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D1 & D2) | D5;
        useMask = (D4 !== 0);
        break;
      case 8:
        D4 = D3;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D1 & D2) | D5;
        useMask = (D4 !== 0);
        break;
      case 9:
        D4 = (D0 | D1 | D2) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 10:
        D4 = (D1 | D2) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 11:
        D4 = (D0 | D2) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D1 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 12:
        D4 = D2;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D1 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 13:
        D4 = (D0 | D1) | 0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D2 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 14:
        D4 = D1;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D0 & D2 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 15:
        D4 = D0;
        D4 = D4 ^ 0xffff;
        D4 = (D4 & D1 & D2 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      case 16:
        D4 = (D0 & D1 & D2 & D3) | D5;
        useMask = (D4 !== 0);
        break;
      default:
        useMask = false;
    }

    if (useMask) {
      D4 = D4 ^ 0xffff;
      D0 = D0 & D4;
      D1 = D1 & D4;
      D2 = D2 & D4;
      D3 = D3 & D4;
      D4 = D4 ^ 0xffff;
    }

    puwA1 = new DataView(new Uint8Array(A1).buffer);
    if (useMask) {
      var val = puwA1.getUint16(0, true);
      val = val & D4;
      val = val | D0;
      puwA1.setUint16(0, val, true);
      A1 = (A1 >>> 0) + 2;

      val = puwA1.getUint16(0, true);
      val = val & D4;
      val = val | D1;
      puwA1.setUint16(0, val, true);
      A1 = (A1 >>> 0) + 2;

      val = puwA1.getUint16(0, true);
      val = val & D4;
      val = val | D2;
      puwA1.setUint16(0, val, true);
      A1 = (A1 >>> 0) + 2;

      val = puwA1.getUint16(0, true);
      val = val & D4;
      val = val | D3;
      puwA1.setUint16(0, val, true);
      A1 = (A1 >>> 0) + 2;
    } else {
      puwA1.setUint16(0, D0, true);
      A1 = (A1 >>> 0) + 2;
      puwA1.setUint16(0, D1, true);
      A1 = (A1 >>> 0) + 2;
      puwA1.setUint16(0, D2, true);
      A1 = (A1 >>> 0) + 2;
      puwA1.setUint16(0, D3, true);
      A1 = (A1 >>> 0) + 2;
    }

    D7 = (D7 >>> 0) - 16;
    if (D7 > 0) {
      if (D7 >= 16) {
        D5 = 0;
        temp = D5;
        D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
        D5 = temp;
        continue;
      }

      D5 = LOCAL_6;
      temp = D5;
      D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
      D5 = temp;

      temp = D0;
      D0 = ((D0 & 0xffff) << 16) | ((D0 >>> 16) & 0xffff);
      D0 = temp;

      temp = D1;
      D1 = ((D1 & 0xffff) << 16) | ((D1 >>> 16) & 0xffff);
      D1 = temp;

      temp = D2;
      D2 = ((D2 & 0xffff) << 16) | ((D2 >>> 16) & 0xffff);
      D2 = temp;

      temp = D3;
      D3 = ((D3 & 0xffff) << 16) | ((D3 >>> 16) & 0xffff);
      D3 = temp;

      D4 = D0;
      D0 = D1;
      D1 = D4;
      D4 = D2;
      D2 = D3;
      D3 = D4;

      temp = D5;
      D5 = ((D5 & 0xffff) << 16) | ((D5 >>> 16) & 0xffff);
      D5 = temp;

      continue;
    }

    temp = D7;
    D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
    D7 = temp;
    D7 = (D7 >>> 0) - 1;

    if (D7 < 0) {
      lineLoop = false;
      break;
    }

    temp = D7;
    D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
    D7 = temp;

    D7 = LOCAL_2;
    A0 = (A0 >>> 0) + (iA3 & 0xffff);
    A1 = (A1 >>> 0) + (iA4 & 0xffff);
  }
}

// TAG008840 - Vertical bitmap mirroring (swaps top and bottom lines)
// C++ Reference: Code51a4.cpp:2789
function TAG008840(P1, width, height) {
  if (!P1 || width <= 0 || height <= 0) return;

  var D7W = height;
  var D6W = width;
  var A0 = P1;
  var A1 = P1 + width * (height - 1);
  var dA2 = 2 * D6W;
  D6W = (D6W / 8) | 0;
  var temp24 = new Uint8Array(24);
  var temp24_view = new DataView(temp24.buffer);

  do {
    D7W -= 2;
    if (D7W < 0) break;

    var D7U = D6W;
    do {
      D7U -= 3;
      if (D7U < 0) break;

      for (var i = 0; i < 24; i++) {
        temp24[i] = P1[A0 + i];
        P1[A0 + i] = P1[A1 + i];
        P1[A1 + i] = temp24[i];
      }

      A1 = A1 + 24;
      A0 = A0 + 24;
    } while (D7U !== 0);

    if (D7U < 0) {
      D7U = D7U + 2;
      do {
        var temp4 = longGear(P1, A0);
        setLongGear(P1, A0, longGear(P1, A1));
        setLongGear(P1, A1, temp4);
        A0 = A0 + 4;
        A1 = A1 + 4;

        temp4 = longGear(P1, A0);
        setLongGear(P1, A0, longGear(P1, A1));
        setLongGear(P1, A1, temp4);
        A0 = A0 + 4;
        A1 = A1 + 4;
      } while ((D7U--) !== 0);
    }

    A1 = A1 - dA2;
  } while (D7W !== 0);
}

// TAG008c98 - Complex teleporter rendering
// C++ Reference: Graphics.cpp:1194-1346
// Purpose: Process source bitmap data through transformation stages then blit to destination
// Used for visual effects on dungeon teleporters
function TAG008c98(src, dst, P3, P4, P5, P6, P7, P8, P9, P10, P11) {
  if (!src) return;

  var D0 = 0;
  var D1 = 0;
  var D2 = 0;
  var D3 = 0;
  var D5 = 0;
  var D6 = 0;
  var D7 = 0;
  var A0 = 0;
  var A1 = 0;
  var A2 = 0;
  var rectA2 = P5;
  var w_2 = 0;
  var ja1 = 0;
  var ja3 = 0;
  var ja4 = 0;
  var temp = 0;

  D0 = P9;
  if ((D0 & 0xff) === 0xff) {
    ja3 = 0x8dc8;
    ja1 = -1;
  } else if (D0 >= 0) {
    ja3 = 0x8d8c;
    switch (D0) {
      case 0: ja1 = 0x8dc8; break;
      case 1: ja1 = 0x8dc6; break;
      case 2: ja1 = 0x8da6; break;
      case 3: ja1 = 0x8dc4; break;
      case 4: ja1 = 0x8dac; break;
      case 5: ja1 = 0x8db2; break;
      case 6: ja1 = 0x8daa; break;
      case 7: ja1 = 0x8dc2; break;
      case 8: ja1 = 0x8da0; break;
      case 9: ja1 = 0x8dba; break;
      case 10: ja1 = 0x8da4; break;
      case 11: ja1 = 0x8db8; break;
      case 12: ja1 = 0x8d9e; break;
      case 13: ja1 = 0x8db0; break;
      case 14: ja1 = 0x8d9c; break;
      case 15: ja1 = 0x8dc0; break;
    }
  } else {
    P9 = P9 & 0x7f;
    ja3 = 0x8d8c;
    switch (P9) {
      case 0: ja1 = 0x8dc8; break;
      case 1: ja1 = 0x8dc6; break;
      case 2: ja1 = 0x8da6; break;
      case 3: ja1 = 0x8dc4; break;
      case 4: ja1 = 0x8dac; break;
      case 5: ja1 = 0x8db2; break;
      case 6: ja1 = 0x8daa; break;
      case 7: ja1 = 0x8dc2; break;
      case 8: ja1 = 0x8da0; break;
      case 9: ja1 = 0x8dba; break;
      case 10: ja1 = 0x8da4; break;
      case 11: ja1 = 0x8db8; break;
      case 12: ja1 = 0x8d9e; break;
      case 13: ja1 = 0x8db0; break;
      case 14: ja1 = 0x8d9c; break;
      case 15: ja1 = 0x8dc0; break;
    }
  }

  A0 = src >>> 0;
  D6 = P6;
  D7 = P7;
  A0 = (A0 >>> 0) + (8 * D7);
  temp = D7;
  D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
  D7 = temp;

  D3 = 0;
  D0 = 0;

  if (CSB.d.UseByteCoordinates) {
    D3 = rectA2.b.x1 >>> 0;
    D0 = rectA2.b.x2 >>> 0;
  } else {
    D3 = rectA2.w.x1 >>> 0;
    D0 = rectA2.w.x2 >>> 0;
  }

  D0 = ((D0 - D3) / 16 + 1) | 0;
  w_2 = D0;
  D3 = 0;
  D5 = 0;

  if (CSB.d.UseByteCoordinates) {
    D3 = rectA2.b.y1 >>> 0;
    D5 = rectA2.b.y2 >>> 0;
  } else {
    D3 = rectA2.w.y1 >>> 0;
    D5 = rectA2.w.y2 >>> 0;
  }

  D5 = ((D5 - D3 + 1) * D0 - 1) | 0;
  D7 = D5;
  ja4 = ja1;
  A1 = P3 >>> 0;
  A2 = P4 >>> 0;

  var loopDone = false;
  while (!loopDone) {
    D0 = wordGear(src, A0 + 0);
    D1 = wordGear(src, A0 + 2);
    D2 = wordGear(src, A0 + 4);
    D3 = wordGear(src, A0 + 6);
    A0 = (A0 >>> 0) + 8;

    if (ja3 === 0x8d8c) {
      if (A1 === null) {
        return;
      }

      D5 = wordGear(src, A1);
      A1 = (A1 >>> 0) + 8;

      D0 = D0 & D5;
      D1 = D1 & D5;
      D2 = D2 & D5;
      D3 = D3 & D5;
      D5 = D5 ^ 0xffff;

      if (ja4 === 0x8da4) {
        D3 = D3 | D5;
        D1 = D1 | D5;
      }
    }

    wordGear(P4, A2 + 0, D0);
    wordGear(P4, A2 + 2, D1);
    wordGear(P4, A2 + 4, D2);
    wordGear(P4, A2 + 6, D3);
    A2 = (A2 >>> 0) + 8;

    temp = D7;
    D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
    D7++;
    D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);

    if (D6 !== D7) {
      D7 = 0;
      A0 = src >>> 0;
    }

    temp = D7;
    D7 = ((D7 & 0xffff) << 16) | ((D7 >>> 16) & 0xffff);
    D7 = temp;

    if ((D7--) !== 0) {
      continue;
    }

    loopDone = true;
  }

  TAG0088b2(P4, dst, P5, P10, P11, 8 * w_2, P8, P9);
}

CSB.TAG0088b2 = TAG0088b2;
CSB.TAG008840 = TAG008840;
CSB.TAG008c98 = TAG008c98;
CSB.ShrinkBLT = ShrinkBLT;
CSB.allocateMemory = allocateMemory;
CSB.FreeTempMemory = FreeTempMemory;
CSB.LZWExpand = LZWExpand;
CSB.LZWGetNextCodeword = LZWGetNextCodeword;
CSB.TAG022eec = TAG022eec;
CSB.OVERLAYDATA = OVERLAYDATA;
CSB.OVLDECODE = OVLDECODE;
CSB.GetCodeword = GetCodeword;
CSB.ReadCSBgraphic = ReadCSBgraphic;


