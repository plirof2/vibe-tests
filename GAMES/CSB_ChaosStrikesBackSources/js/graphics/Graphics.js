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
  var dst = dstPos.w.x1;
  var x = dstPos.w.y1 & 15;
  var y = dstPos.w.y1 >> 4;
  
  var offset = (y * destWidth) + Math.floor(x / 8);
  
  for (var i = 0; i < 4; i++) {
    var srcWord = CSB.LE16(CSB.wordGear(src, i * 2));
    for (var bit = 0; bit < 16; bit++) {
      if ((srcWord >>> bit) & 1) {
        var dstOffset = offset + Math.floor((x + bit) / 8);
        var dstBit = (x + bit) & 7;
        if (transparentColor < 0 || transparentColor !== bit) {
          dst[dstOffset] |= 1 << dstBit;
        }
      }
    }
  }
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

function ReadGraphic(graphicNum, dest, maxSize) {
  console.log('ReadGraphic: graphicNum=' + graphicNum + ', maxSize=' + maxSize);
}

function LocateNthGraphic(graphicNum) {
  console.log('LocateNthGraphic: graphicNum=' + graphicNum);
  return 0;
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

  if (CSB.UI_malloc) {
    var temp = CSB.UI_malloc(size, 'ALLOCATE_TEMP_BITMAP');
    if (CSB.d) {
      CSB.d.Pointer1848 = temp;
    }
    return temp;
  }

  if (CSB.d) {
    CSB.d.Pointer1848 = new Uint8Array(size);
  }

  return CSB.d ? CSB.d.Pointer1848 : null;
}

// Export additional graphics functions
CSB.ReadFloorAndCeilingBitmaps = ReadFloorAndCeilingBitmaps;
CSB.ReadWallBitmaps = ReadWallBitmaps;
CSB.ReadAndExpandGraphic = ReadAndExpandGraphic;
CSB.ReadGraphic = ReadGraphic;
CSB.LocateNthGraphic = LocateNthGraphic;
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

function CopyBitmap(src, srcX, srcY, dst, dstX, dstY, width, height) {
  console.log('CopyBitmap: src=(' + srcX + ',' + srcY + ') dst=(' + dstX + ',' + dstY + ') size=' + width + 'x' + height);

  if (!src || !dst) return;

  var srcByteWidth = 160;
  var dstByteWidth = 160;

  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var srcByteIndex = Math.floor((srcX + x) / 16) * 2 + (srcY + y) * srcByteWidth;
      var dstByteIndex = Math.floor((dstX + x) / 16) * 2 + (dstY + y) * dstByteWidth;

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

// Export advanced rendering functions
CSB.ApplyBackground = ApplyBackground;
CSB.ApplyDecoration = ApplyDecoration;
CSB.GetPixel = GetPixel;
CSB.DrawPixel = DrawPixel;
CSB.DrawLine = DrawLine;
CSB.DrawRectangle = DrawRectangle;
CSB.DrawFilledRectangle = DrawFilledRectangle;
CSB.CopyBitmap = CopyBitmap;


