// Screen.cpp stub - Screen/display management
// Consolidates WinScreen, MacScreen, WinScreenCE2002 functionality

var CSB = CSB || {};

(function() {
  CSB.ScreenMode = {
    WINDOWED: 0,
    FULLSCREEN: 1,
    BORDERLESS: 2
  };

  // Screen resolution constants
  var SCREEN_WIDTH = 1920;
  var SCREEN_HEIGHT = 1080;
  var CHAR_WIDTH = 80;
  var CHAR_HEIGHT = 25;
  var TILE_WIDTH = 320;
  var TILE_HEIGHT = 200;

  // Palette arrays
  var globalPalette = [];
  var palette1 = [];
  var palette2 = [];
  var oldPalette1 = [];
  var oldPalette2 = [];

  // Screen state
  var currentMode = CSB.ScreenMode.WINDOWED;
  var isFullscreen = false;

  CSB.ScreenInit = function() {
    console.log('ScreenInit: Initializing screen at ' + SCREEN_WIDTH + 'x' + SCREEN_HEIGHT);
    if (CSB.d) {
      CSB.d.WindowX = 0;
      CSB.d.WindowY = 0;
    }
  };

  CSB.ScreenCleanup = function() {
    console.log('ScreenCleanup: Cleaning up screen');
  };

  CSB.ScreenGetWidth = function() {
    return SCREEN_WIDTH;
  };

  CSB.ScreenGetHeight = function() {
    return SCREEN_HEIGHT;
  };

  CSB.ScreenGetWidthInPixels = function() {
    return CSB.ScreenGetWidth();
  };

  CSB.ScreenGetHeightInPixels = function() {
    return CSB.ScreenGetHeight();
  };

  CSB.ScreenGetWidthInChars = function() {
    return CHAR_WIDTH;
  };

  CSB.ScreenGetHeightInChars = function() {
    return CHAR_HEIGHT;
  };

  CSB.ScreenSetMode = function(mode) {
    console.log('ScreenSetMode: Setting mode to ' + mode);
    currentMode = mode;
  };

  CSB.ScreenSetPalette = function(palette) {
    console.log('ScreenSetPalette: Setting palette');
    if (palette && palette.length === 16) {
      globalPalette = palette;
      palette1 = palette.slice(0);
      palette2 = palette.slice(0);
    }
  };

  CSB.ScreenSetFullscreen = function(fullscreen) {
    console.log('ScreenSetFullscreen: Setting fullscreen to ' + fullscreen);
    isFullscreen = fullscreen;
  };

  CSB.ScreenToggleFullscreen = function() {
    console.log('ScreenToggleFullscreen: Toggling fullscreen');
    isFullscreen = !isFullscreen;
  };

  CSB.ScreenIsFullscreen = function() {
    return isFullscreen;
  };

  CSB.ScreenSetCursorVisible = function(visible) {
    console.log('ScreenSetCursorVisible: Setting cursor visible to ' + visible);
  };

  CSB.ScreenSetCursorPosition = function(x, y) {
    console.log('ScreenSetCursorPosition: Setting cursor to ' + x + ', ' + y);
  };

  CSB.ScreenGetCursorPosition = function() {
    return { x: 0, y: 0 };
  };

  CSB.ScreenClear = function() {
    console.log('ScreenClear: Clearing screen');
    if (CSB.d && CSB.d.LogicalScreenBase) {
      CSB.d.LogicalScreenBase.fill(0);
    }
  };

  CSB.ScreenUpdate = function() {
    console.log('ScreenUpdate: Updating screen (flip buffers)');
  };

  CSB.ScreenInvalidate = function() {
    console.log('ScreenInvalidate: Marking screen as dirty');
  };

  CSB.ScreenSetWindowTitle = function(title) {
    console.log('ScreenSetWindowTitle: Setting title to "' + title + '"');
    if (typeof document !== 'undefined' && document.title) {
      document.title = title;
    }
  };

  CSB.ScreenShowMessageBox = function(title, message, buttons) {
    console.log('ScreenShowMessageBox: Showing message box: ' + title + ' - ' + message);
    if (typeof alert !== 'undefined') {
      alert(title + '\n\n' + message);
    }
    return 0;
  };

  CSB.ScreenCaptureToFile = function(filename) {
    console.log('ScreenCaptureToFile: Capturing screenshot to ' + filename);
  };

  CSB.ForceScreenDraw = function() {
    console.log('ForceScreenDraw: Forcing screen redraw');
  };

  CSB.HasPaletteChanged = function(palette, oldpalette) {
    if (!palette || !oldpalette) return false;
    if (palette.length !== 16 || oldpalette.length !== 16) return false;
    for (var i = 0; i < 16; i++) {
      if (palette[i] !== oldpalette[i]) {
        return true;
      }
    }
    return false;
  };

  // ========================================
  // Basic BLT (Block Transfer) Functions
  // ========================================

  CSB.BLT1 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      dst[dstIdx] = color;
      dst[dstIdx + 1] = color;
      dst[dstIdx + 640] = color;
      dst[dstIdx + 641] = color;
      dst += 2;
    }
  };

  CSB.BLT2 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      dst[dstIdx] = color;
      dst[dstIdx + 1] = color;
      dst[dstIdx + 2] = color;
      dst[dstIdx + 3] = color;
      dst[dstIdx + 640] = color;
      dst[dstIdx + 641] = color;
      dst[dstIdx + 642] = color;
      dst[dstIdx + 643] = color;
      dst += 4;
    }
  };

  CSB.BLT3 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      dst[dstIdx] = color;
      dst[dstIdx + 1] = color;
      dst[dstIdx + 2] = color;
      dst[dstIdx + 3] = color;
      dst[dstIdx + 4] = color;
      dst[dstIdx + 5] = color;
      dst[dstIdx + 6] = color;
      dst[dstIdx + 7] = color;
      dst[dstIdx + 640] = color;
      dst[dstIdx + 641] = color;
      dst[dstIdx + 642] = color;
      dst[dstIdx + 643] = color;
      dst[dstIdx + 644] = color;
      dst[dstIdx + 645] = color;
      dst[dstIdx + 646] = color;
      dst[dstIdx + 647] = color;
      dst += 8;
    }
  };

  CSB.BLT4 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      dst[dstIdx] = color;
      dst[dstIdx + 1] = color;
      dst[dstIdx + 2] = color;
      dst[dstIdx + 3] = color;
      dst[dstIdx + 4] = color;
      dst[dstIdx + 5] = color;
      dst[dstIdx + 6] = color;
      dst[dstIdx + 7] = color;
      dst[dstIdx + 8] = color;
      dst[dstIdx + 9] = color;
      dst[dstIdx + 10] = color;
      dst[dstIdx + 11] = color;
      dst[dstIdx + 640] = color;
      dst[dstIdx + 641] = color;
      dst[dstIdx + 642] = color;
      dst[dstIdx + 643] = color;
      dst[dstIdx + 644] = color;
      dst[dstIdx + 645] = color;
      dst[dstIdx + 646] = color;
      dst[dstIdx + 647] = color;
      dst[dstIdx + 648] = color;
      dst[dstIdx + 649] = color;
      dst[dstIdx + 650] = color;
      dst[dstIdx + 651] = color;
      dst[dstIdx + 652] = color;
      dst[dstIdx + 653] = color;
      dst += 12;
    }
  };

  CSB.BLT5 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      for (var i = 0; i < 16; i++) {
        dst[dstIdx++] = color;
      }
      for (var i = 0; i < 640; i++) {
        dst[640 + dstIdx] = color;
      }
      dstIdx -= 640;
    }
  };

  CSB.BLT6 = function(src, dst, num, palette, overlay) {
    var color;
    var dstIdx = 0;
    var ovIdx = 0;
    
    for (; num > 0; num--) {
      color = palette[(overlay[ovIdx++] << 4) + src[dstIdx++]];
      for (var i = 0; i < 24; i++) {
        dst[dstIdx++] = color;
      }
      for (var i = 0; i < 640; i++) {
        dst[640 + dstIdx] = color;
      }
      dstIdx -= 640;
    }
  };

  CSB.createPalette32 = function(palette) {
    var palette32 = new Array(16);
    for (var i = 0; i < 16; i++) {
      var red = ((palette[i] >> 8) & 7) * 0xff / 0x7;
      var green = ((palette[i] >> 4) & 7) * 0xff / 0x7;
      var blue = ((palette[i] >> 0) & 7) * 0xff / 0x7;
      palette32[i] = (red << 16) | (green << 8) | blue;
    }
    return palette32;
  };

  CSB.createPalette16 = function(palette) {
    var palette16 = new Array(16);
    for (var i = 0; i < 16; i++) {
      var red = ((palette[i] >> 8) & 7) * 0x1f / 0x7;
      var green = ((palette[i] >> 4) & 7) * 0x1f / 0x7;
      var blue = ((palette[i] >> 0) & 7) * 0x1f / 0x7;
      palette16[i] = (red << 10) | (green << 5) | blue;
    }
    return palette16;
  };

  // Pixel masks for area change detection
  var prePixelMasks = [
    0xffffffff,
    0x00010001,
    0x00030003,
    0x00070007,
    0x000f000f,
    0x001f001f,
    0x003f003f,
    0x007f007f,
    0x00ff00ff,
    0x01ff01ff,
    0x03ff03ff,
    0x07ff07ff,
    0x0fff0fff,
    0x1fff1fff,
    0x3fff3fff,
    0x7fff7fff
  ];

  var postPixelMasks = [
    0xffffffff,
    0x80008000,
    0xc000c000,
    0xe000e000,
    0xf000f000,
    0xf800f800,
    0xfc00fc00,
    0xfe00fe00,
    0xff00ff00,
    0xff60ff80,
    0xffc0ffc0,
    0xffe0ffe0,
    0xfff0fff0,
    0xfff8fff8,
    0xfffcfffc,
    0xfffefffe
  ];

  CSB.HasAreaChanged = function(STScreen, x0, y0, width, height, prevSTScreen) {
    var prePixelCount, postPixelCount, lastPixel;
    var fullQuadCount, line;
    var pFirstQuadA, pFirstQuadB;
    var pQuadA, pQuadB;
    var prePixelMask, postPixelMask;
    var SCREEN_WIDTH = 160;

    pFirstQuadA = (x0 / 16) * 8;
    pFirstQuadB = (x0 / 16) * 8;
    lastPixel = x0 + width;
    postPixelCount = lastPixel % 16;
    postPixelMask = postPixelMasks[postPixelCount];
    prePixelCount = (16 - x0) & 15;
    fullQuadCount = (width - prePixelCount - postPixelCount) / 16;

    if (prePixelCount !== 0) {
      prePixelMask = prePixelMasks[prePixelCount];
      if (prePixelCount >= width) {
        prePixelCount = width;
        prePixelMask &= postPixelMask;
        postPixelMask = 0;
      }
      pQuadA = pFirstQuadA;
      pQuadB = pFirstQuadB;
      for (line = 0; line < height; line++) {
        var idxA = line * SCREEN_WIDTH + pQuadA;
        var idxB = line * SCREEN_WIDTH + pQuadB;
        var valA0 = STScreen[idxA] | (STScreen[idxA + 1] << 8) | (STScreen[idxA + 2] << 16) | (STScreen[idxA + 3] << 24);
        var valB0 = prevSTScreen[idxB] | (prevSTScreen[idxB + 1] << 8) | (prevSTScreen[idxB + 2] << 16) | (prevSTScreen[idxB + 3] << 24);
        var valA1 = STScreen[idxA + 4] | (STScreen[idxA + 5] << 8) | (STScreen[idxA + 6] << 16) | (STScreen[idxA + 7] << 24);
        var valB1 = prevSTScreen[idxB + 4] | (prevSTScreen[idxB + 5] << 8) | (prevSTScreen[idxB + 6] << 16) | (prevSTScreen[idxB + 7] << 24);
        if (((valA0 ^ valB0) & prePixelMask) !== 0) return true;
        if (((valA1 ^ valB1) & prePixelMask) !== 0) return true;
        pQuadA += SCREEN_WIDTH;
        pQuadB += SCREEN_WIDTH;
      }
    }

    pQuadA = pFirstQuadA;
    pQuadB = pFirstQuadB;
    if (prePixelCount !== 0) {
      pQuadA += 2;
      pQuadB += 2;
    }
    for (line = 0; line < height; line++) {
      var pQA = pQuadA;
      var pQB = pQuadB;
      for (var q = 0; q < fullQuadCount; q++) {
        var idxA = line * SCREEN_WIDTH + pQA;
        var idxB = line * SCREEN_WIDTH + pQB;
        var valA0 = STScreen[idxA] | (STScreen[idxA + 1] << 8) | (STScreen[idxA + 2] << 16) | (STScreen[idxA + 3] << 24);
        var valB0 = prevSTScreen[idxB] | (prevSTScreen[idxB + 1] << 8) | (prevSTScreen[idxB + 2] << 16) | (prevSTScreen[idxB + 3] << 24);
        var valA1 = STScreen[idxA + 4] | (STScreen[idxA + 5] << 8) | (STScreen[idxA + 6] << 16) | (STScreen[idxA + 7] << 24);
        var valB1 = prevSTScreen[idxB + 4] | (prevSTScreen[idxB + 5] << 8) | (prevSTScreen[idxB + 6] << 16) | (prevSTScreen[idxB + 7] << 24);
        if (valA0 !== valB0 || valA1 !== valB1) {
          return true;
        }
        pQA += 2;
        pQB += 2;
      }
      pQuadA += SCREEN_WIDTH;
      pQuadB += SCREEN_WIDTH;
    }

    if (postPixelCount !== 0) {
      pQuadA = pFirstQuadA + 2 * fullQuadCount;
      pQuadB = pFirstQuadB + 2 * fullQuadCount;
      if (prePixelCount !== 0) {
        pQuadA += 2;
        pQuadB += 2;
      }
      for (line = 0; line < height; line++) {
        var idxA = line * SCREEN_WIDTH + pQuadA;
        var idxB = line * SCREEN_WIDTH + pQuadB;
        var valA0 = STScreen[idxA] | (STScreen[idxA + 1] << 8) | (STScreen[idxA + 2] << 16) | (STScreen[idxA + 3] << 24);
        var valB0 = prevSTScreen[idxB] | (prevSTScreen[idxB + 1] << 8) | (prevSTScreen[idxB + 2] << 16) | (prevSTScreen[idxB + 3] << 24);
        var valA1 = STScreen[idxA + 4] | (STScreen[idxA + 5] << 8) | (STScreen[idxA + 6] << 16) | (STScreen[idxA + 7] << 24);
        var valB1 = prevSTScreen[idxB + 4] | (prevSTScreen[idxB + 5] << 8) | (prevSTScreen[idxB + 6] << 16) | (prevSTScreen[idxB + 7] << 24);
        if (((valA0 ^ valB0) & postPixelMask) !== 0) return true;
        if (((valA1 ^ valB1) & postPixelMask) !== 0) return true;
        pQuadA += SCREEN_WIDTH;
        pQuadB += SCREEN_WIDTH;
      }
    }
    return false;
  };

  var unpack = new Array(256);
  var unpackTableBuilt = false;

  CSB.BuildUnpackTable = function() {
    if (unpackTableBuilt) return;
    unpackTableBuilt = true;
    for (var i = 0; i < 256; i++) {
      var m = 0;
      if (i & 0x80) m |= 0x00000001;
      if (i & 0x40) m |= 0x00000100;
      if (i & 0x20) m |= 0x00010000;
      if (i & 0x10) m |= 0x01000000;
      if (i & 0x08) m |= 0x00000010;
      if (i & 0x04) m |= 0x00001000;
      if (i & 0x02) m |= 0x00100000;
      if (i & 0x01) m |= 0x10000000;
      unpack[i] = m;
    }
  };

  var screenAlreadyUnpacked = false;

  CSB.UnpackScreen = function(src, dst) {
    if (screenAlreadyUnpacked) return;
    screenAlreadyUnpacked = true;
    CSB.BuildUnpackTable();
    for (var i = 0; i < 64000 / 16; i++, src += 8, dst += 4) {
      var r = (unpack[src[0]] << 0)
            | (unpack[src[2]] << 1)
            | (unpack[src[4]] << 2)
            | (unpack[src[6]] << 3);
      dst[0] = r & 0x0f;
      dst[1] = (r >> 4) & 0x0f;
      dst[2] = (r >> 8) & 0x0f;
      dst[3] = (r >> 12) & 0x0f;

      r = (unpack[src[1]] << 0)
         | (unpack[src[3]] << 1)
         | (unpack[src[5]] << 2)
         | (unpack[src[7]] << 3);
      dst[4] = r & 0x0f;
      dst[5] = (r >> 4) & 0x0f;
      dst[6] = (r >> 8) & 0x0f;
      dst[7] = (r >> 12) & 0x0f;
    }
  };

  var STBLTCount = 0;
  var updateScreenAreaEnterCount = 0;
  var updateScreenAreaLeaveCount = 0;

  CSB.UpdateScreenArea = function(STScreen, x0, y0, width, height, dstX, dstY, palette, paletteChanged, pOldScreen, size, useOverlay) {
    updateScreenAreaEnterCount++;
    if (!paletteChanged) {
      if (!CSB.HasAreaChanged(STScreen, x0, y0, width, height, pOldScreen)) {
        updateScreenAreaLeaveCount++;
        return 0;
      }
    }
    CSB.UnpackScreen(STScreen, pOldScreen);
    STBLTCount++;
    return 1;
  };

  CSB.GetSTBLTCount = function() {
    return STBLTCount;
  };

  CSB.GetUpdateScreenAreaCounts = function() {
    return {
      enter: updateScreenAreaEnterCount,
      leave: updateScreenAreaLeaveCount
    };
  };

  var prevScreen = new Array(32000);

  CSB.MakeBMPPalette = function(palette) {
    var colors = new Array(16);
    for (var i = 0; i < 16; i++) {
      var red = (((palette[i] >> 8) & 7) * 0xff) / 0x7;
      var green = (((palette[i] >> 4) & 7) * 0xff) / 0x7;
      var blue = (((palette[i] >> 0) & 7) * 0xff) / 0x7;
      colors[i] = {
        rgbRed: red,
        rgbGreen: green,
        rgbBlue: blue,
        rgbReserved: 0
      };
    }
    return colors;
  };

  CSB.MakeBMPBitmap = function(src, dst) {
    var k = new Array(16);
    var i, j, line;
    var s = new Array(4);
    src += 200 * 80;
    for (line = 0; line < 200; line++) {
      src -= 80;
      for (i = 0; i < 20; i++) {
        s[0] = src[0];
        s[1] = src[1];
        s[2] = src[2];
        s[3] = src[3];
        for (j = 0; j < 16; j++) {
          k[j] = (s[0] >> 15) & 1;
          k[j] |= (s[1] >> 14) & 2;
          k[j] |= (s[2] >> 13) & 4;
          k[j] |= (s[3] >> 12) & 8;
          s[0] = s[0] << 1;
          s[1] = s[1] << 1;
          s[2] = s[2] << 1;
          s[3] = s[3] << 1;
        }
        for (j = 0; j < 8; j++) {
          dst[j] = ((k[j * 2] << 4) + k[j * 2 + 1]) & 0xff;
        }
        src += 4;
        dst += 8;
      }
      src -= 80;
    }
  };

  CSB.HasScreenChanged = function(STScreen, lineLen, numLine, lineIncrement, pOldChecksum) {
    var edx = 0;
    var ebx = 0;
    var esi = 0;
    var edi = numLine;
    var eax, ecx;

    do1line:
      ecx = lineLen;
      if (ecx < 4) goto do4bytes;

    do16bytes:
      if (ecx < 4) goto do4bytes;
      eax = STScreen[esi];
      esi += 4;
      edx += eax;
      eax = STScreen[esi];
      esi += 4;
      ebx += eax;
      eax = STScreen[esi];
      esi += 4;
      edx += eax;
      eax = STScreen[esi];
      esi += 4;
      ebx += eax;
      ecx -= 4;
      if (ecx >= 4) goto do16bytes;
      if (ecx === 0) goto lineDone;

    do4bytes:
      edx = ((edx << 1) | (edx >>> 31)) & 0xffffffff;
      eax = STScreen[esi];
      esi += 4;
      edx += eax;
      ecx--;
      if (ecx !== 0) goto do4bytes;

    lineDone:
      edx = ((edx >>> 1) | (edx << 31)) & 0xffffffff;
      esi += lineIncrement;
      edi--;
      if (edi !== 0) goto do1line;
    ebx = ((ebx << 1) | (ebx >>> 31)) & 0xffffffff;
    edx += ebx;

    var result = 0;
    if (edx !== pOldChecksum[0]) {
      result = 1;
      pOldChecksum[0] = edx;
    }
    return result !== 0;

    function goto(label) {
      return label;
    }
  };

  var pc1 = false;
  var pc2 = false;
  var numDisplay = 0;
  var initialized = false;
  var black = new Array(320);

  CSB.DisplayInit = function() {
    if (!initialized) {
      for (var i = 0; i < 320; i++) {
        black[i] = 0;
      }
      initialized = true;
    }
  };

  CSB.DisplayUpdate = function(STScreen, palette1, palette2, screenSize, videoMode, useOverlay) {
    var areaChangedCount = 0;
    var oldpc1 = pc1;
    var oldpc2 = pc2;
    screenAlreadyUnpacked = false;

    pc1 = CSB.HasPaletteChanged(palette1, oldPalette1);
    pc2 = CSB.HasPaletteChanged(palette2, oldPalette2);

    var forcedDraw = false;
    pc1 = pc1 || forcedDraw;
    pc2 = pc2 || forcedDraw;
    forcedDraw = false;

    areaChangedCount += CSB.UpdateScreenArea(
      STScreen,
      0,
      0x21,
      0xe0,
      0xa9 - 0x21,
      0 * screenSize,
      0x21 * screenSize,
      palette2,
      pc2,
      prevScreen,
      screenSize,
      useOverlay
    );

    areaChangedCount += CSB.UpdateScreenArea(
      STScreen,
      0,
      0xa9,
      320,
      0xc8 - 0xa9,
      0 * screenSize,
      0xa9 * screenSize,
      palette1,
      pc1,
      prevScreen,
      screenSize,
      false
    );

    areaChangedCount += CSB.UpdateScreenArea(
      STScreen,
      0,
      0,
      320,
      0x21,
      0 * screenSize,
      0 * screenSize,
      palette1,
      pc1,
      prevScreen,
      screenSize,
      false
    );

    areaChangedCount += CSB.UpdateScreenArea(
      STScreen,
      0xe0,
      0x21,
      0x140 - 0xe0,
      0xa9 - 0x21,
      0xe0 * screenSize,
      0x21 * screenSize,
      palette2,
      pc2,
      prevScreen,
      screenSize,
      false
    );

    numDisplay++;
    return areaChangedCount;
  };

  CSB.GetDisplayCount = function() {
    return numDisplay;
  };

  var physScreenBase = null;
  var logScreenBase = null;
  var physAllocated = null;
  var logAllocated = null;

  CSB.Physbase = function() {
    if (physScreenBase === null) {
      if (physAllocated === null) {
        physAllocated = new Array(32000);
        for (var i = 0; i < 32000; i++) {
          physAllocated[i] = 0;
        }
      }
      physScreenBase = physAllocated;
    }
    return physScreenBase;
  };

  CSB.SetPhysbase = function(newphys) {
    physScreenBase = newphys;
  };

  CSB.Logbase = function() {
    if (logScreenBase === null) {
      if (logAllocated === null) {
        logAllocated = new Array(32000);
        for (var i = 0; i < 32000; i++) {
          logAllocated[i] = 0;
        }
      }
      logScreenBase = logAllocated;
    }
    return logScreenBase;
  };

  CSB.SetLogbase = function(newlog) {
    logScreenBase = newlog;
  };

  CSB.SetScreen = function(log, phys) {
    if (typeof phys !== 'undefined' && phys !== null && phys !== -1) {
      CSB.SetPhysbase(phys);
    }
    if (typeof log !== 'undefined' && log !== null && log !== -1) {
      CSB.SetLogbase(log);
    }
  };

  CSB.SetDLogicalBase = function(b) {
    if (CSB.d) {
      CSB.d.LogicalScreenBase = b;
      if (CSB.d.Pointer12926 === null) {
        CSB.d.Pointer12926 = new Array(768);
        for (var i = 0; i < 768; i++) {
          CSB.d.Pointer12926[i] = 0;
        }
      }
    }
  };

  CSB.CopyToPrevScreen = function(STScreen, x0, y0, width, height) {
    var SCREEN_WIDTH = 160;
    var offset = y0 * SCREEN_WIDTH + (x0 / 16) * 8;
    for (var line = 0; line < height; line++) {
      for (var i = 0; i < (width + 1) / 2; i++) {
        prevScreen[offset + line * SCREEN_WIDTH + i] = STScreen[offset + line * SCREEN_WIDTH + i];
      }
    }
  };

  CSB.ClearPrevScreen = function() {
    for (var i = 0; i < 32000; i++) {
      prevScreen[i] = 0;
    }
  };

  CSB.IsScreenAreaChanged = function(x0, y0, width, height, STScreen) {
    var SCREEN_WIDTH = 160;
    var offset = y0 * SCREEN_WIDTH + (x0 / 16) * 8;
    for (var line = 0; line < height; line++) {
      for (var i = 0; i < (width + 1) / 2; i++) {
        if (prevScreen[offset + line * SCREEN_WIDTH + i] !== STScreen[offset + line * SCREEN_WIDTH + i]) {
          return true;
        }
      }
    }
    return false;
  };

  CSB.SetBlack = function(value) {
    for (var i = 0; i < 320; i++) {
      black[i] = value;
    }
  };

  CSB.GetBlack = function() {
    return black;
  };

  var videoMode = 0;

  CSB.SetVideoMode = function(mode) {
    videoMode = mode;
  };

  CSB.GetVideoMode = function() {
    return videoMode;
  };

  var VBLMultiplier = 1;

  CSB.SetVBLMultiplier = function(multiplier) {
    VBLMultiplier = multiplier;
  };

  CSB.GetVBLMultiplier = function() {
    return VBLMultiplier;
  };

  var virtualFullscreen = false;

  CSB.SetVirtualFullscreen = function(virtual) {
    virtualFullscreen = virtual;
  };

  CSB.IsVirtualFullscreen = function() {
    return virtualFullscreen;
  };

  var xGraphicJitter = 0;
  var yGraphicJitter = 0;
  var xOverlayJitter = 0;

  CSB.SetGraphicJitter = function(x, y) {
    xGraphicJitter = x;
    yGraphicJitter = y;
  };

  CSB.SetOverlayJitter = function(x) {
    xOverlayJitter = x;
  };

  CSB.GetGraphicJitter = function() {
    return { x: xGraphicJitter, y: yGraphicJitter };
  };

  CSB.GetOverlayJitter = function() {
    return xOverlayJitter;
  };

  var jitterChanged = false;

  CSB.SetJitterChanged = function(changed) {
    jitterChanged = changed;
  };

  CSB.IsJitterChanged = function() {
    return jitterChanged;
  };

  var screenSize = 2;

  CSB.SetScreenSize = function(size) {
    screenSize = size;
  };

  CSB.GetScreenSize = function() {
    return screenSize;
  };

  CSB.BltOneChar = function(D2, D3, D5, A2, A3, destWidth, jA0, jA1) {
    var D0, D1, D6, D7;
    var i;
    for (i = 0; i < 6; i++) {
      var mask = (1 << (i * 4));
      var srcByte = A2[i];
      D0 = srcByte;
      
      switch (D5) {
        case 0:
          D0 = (D0 << (11 - D3));
          break;
        case 8:
          D0 = (D0 >>> (D3 - 11));
          break;
        case 18:
          D0 = (D0 << (27 - D3));
          break;
        default:
          console.warn('BltOneChar: Unknown D5 value:', D5);
          break;
      }
      
      D1 = (D0 >>> 8) & 0xFF;
      D0 = D0 & 0xFF;
      
      D6 = 0;
      D7 = 0;
      
      switch (jA0 & 0xFFFF) {
        case 1: D6 = D0; break;
        case 2: D6 = (D0 << 8) | D1; break;
        case 3: D6 = D1; break;
        case 4: D7 = D0; break;
        case 5: D6 = D0; D7 = D0; break;
        case 6: D6 = (D0 << 8) | D1; D7 = D0; break;
        case 7: D6 = D1; D7 = D0; break;
        case 8: D7 = (D0 << 8) | D1; break;
        case 9: D6 = D0; D7 = (D0 << 8) | D1; break;
        case 10: D6 = (D0 << 8) | D1; D7 = (D0 << 8) | D1; break;
        case 11: D6 = D1; D7 = (D0 << 8) | D1; break;
        case 12: D7 = D1; break;
        case 13: D6 = D0; D7 = D1; break;
        case 14: D6 = (D0 << 8) | D1; D7 = D1; break;
        case 15: D6 = D1; D7 = D1; break;
        case 0: break;
        default:
          console.warn('BltOneChar: Unknown jA0 value:', jA0);
          break;
      }
      
      D0 = (D0 & ~mask) | (D2 & mask);
      D0 = D0 ^ 0xFFFFFFFF;
      
      D1 = (D1 & ~mask) | (D2 & mask);
      D1 = D1 ^ 0xFFFFFFFF;
      
      switch (jA1 & 0xFFFF) {
        case 1: D6 = D6 | D0; break;
        case 2: D6 = (D6 & 0xFFFF0000) | ((D6 | (D0 & 0xFFFF)) & 0xFFFF); break;
        case 3: D6 = D6 | D1; break;
        case 4: D7 = D7 | D0; break;
        case 5: D6 = D6 | D0; D7 = D7 | D0; break;
        case 6: D6 = (D6 & 0xFFFF0000) | ((D6 | (D1 & 0xFFFF)) & 0xFFFF); D7 = D7 | D0; break;
        case 7: D6 = D6 | D1; D7 = D7 | D0; break;
        case 8: D7 = (D7 & 0xFFFF0000) | ((D7 | (D1 & 0xFFFF)) & 0xFFFF); break;
        case 9: D6 = D6 | D0; D7 = (D7 & 0xFFFF0000) | ((D7 | (D1 & 0xFFFF)) & 0xFFFF); break;
        case 10: D6 = (D6 & 0xFFFF0000) | ((D6 | (D1 & 0xFFFF)) & 0xFFFF); D7 = (D7 & 0xFFFF0000) | ((D7 | (D1 & 0xFFFF)) & 0xFFFF); break;
        case 11: D6 = D6 | D1; D7 = (D7 & 0xFFFF0000) | ((D7 | (D1 & 0xFFFF)) & 0xFFFF); break;
        case 12: D7 = D7 | D1; break;
        case 13: D6 = D6 | D0; D7 = D7 | D1; break;
        case 14: D6 = (D6 & 0xFFFF0000) | ((D6 | (D1 & 0xFFFF)) & 0xFFFF); D7 = D7 | D1; break;
        case 15: D6 = D6 | D1; D7 = D7 | D1; break;
        case 0: break;
        default:
          console.warn('BltOneChar: Unknown jA1 value:', jA1);
          break;
      }
      
      var lowWord = D6 & 0xFFFF;
      var highWord = (D6 >>> 16) & 0xFFFF;
      var lowWord2 = D7 & 0xFFFF;
      var highWord2 = (D7 >>> 16) & 0xFFFF;
      
      A3[i * 2] = lowWord;
      A3[i * 2 + 1] = highWord;
      A3[i * 2 + destWidth] = lowWord2;
      A3[i * 2 + destWidth + 1] = highWord2;
    }
  };

  CSB.TextOut_OneLine = function(dest, destWidth, x, y, color, P6, text, maxLineLength, translate) {
    if (CSB.d && CSB.d.Pointer12926) {
      var A3 = dest;
      var D7W = x;
      var D6W = y;
      var D4W = P6;
      var A0 = text;
      
      if (!text || text.length === 0) return;
      
      A3 += (D6W - 4) * destWidth;
      A3 += (D7W & 0xFFF0) >>> 1;
      var D3W = D7W & 15;
      var jA0 = color;
      var jA1 = D4W;
      var numCharactersDisplayed = 0;
      
      var D2L = 0;
      var D3 = D3W;
      var D5 = 0;
      var A2 = CSB.d.Pointer12926;
      
      for (var i = 0; i < text.length && numCharactersDisplayed < maxLineLength; i++) {
        var charCode = text.charCodeAt(i) & 0xFF;
        D2L = charCode;
        
        if (charCode === 0) break;
        
        var charIndex = charCode;
        if (charIndex >= CSB.d.Pointer12926.length) continue;
        
        A2 = CSB.d.Pointer12926 + charIndex;
        
        if (D3W <= 11) {
          D2L = 0x07FF07FF;
          D2L = D2L >>> D3W;
          D2L = (D2L & 0xFFFF) | ((D2L << 16) & 0xFFFF0000);
          
          D5L = 0;
          CSB.BltOneChar(D2L, D3, D5L, A2, A3, destWidth, jA0, jA1);
          D3W += 6;
          
          if (D3W >= 16) {
            D3W &= 1;
            A3 += 8;
          }
        } else {
          var saveA3 = A3 + 8;
          var saveA2 = A2;
          
          D2L = 0;
          var fontIndex = D3W - 12;
          if (CSB.d.Long1812 && CSB.d.Long1812[fontIndex]) {
            D2L = CSB.d.Long1812[fontIndex];
          }
          var saveD2 = D2L;
          
          A2 = saveA2;
          D5L = 8;
          CSB.BltOneChar(D2L, D3, D5L, A2, A3, destWidth, jA0, jA1);
          
          D2L = saveD2;
          A2 = saveA2;
          A3 = saveA3;
          
          D5L = 18;
          CSB.BltOneChar(D2L, D3, D5L, A2, A3, destWidth, jA0, jA1);
          
          A3 = saveA3;
          D3W -= 10;
        }
        
        numCharactersDisplayed++;
      }
    }
  };

  CSB.TextOut = function(dest, destWidth, x, y, color, P6, text, maxLineLength) {
    CSB.TextOut_OneLine(dest, destWidth, x, y, color, P6, text, maxLineLength, false);
  };

  CSB.GetIconGraphic = function(P1, dest) {
    if (CSB.d && CSB.d.GetIconGraphic) {
      return CSB.d.GetIconGraphic(P1, dest);
    }
    return null;
  };

  CSB.BLT2Screen = function(src, rectPos, width, color) {
    if (CSB.d && CSB.d.BLT2Screen) {
      return CSB.d.BLT2Screen(src, rectPos, width, color);
    }
  };

  CSB.TAG0013e4 = function(P1, xPixel, yPixel) {
    var pnt_4 = new Array(128);
    var rectPos = {
      w: {
        x1: xPixel,
        x2: xPixel + 15,
        y1: yPixel,
        y2: yPixel + 15
      }
    };
    
    CSB.GetIconGraphic(P1, pnt_4);
    CSB.BLT2Screen(pnt_4, rectPos, 8, -1);
  };

  var fourBitPixels = new Array(64000);

  CSB.GetFourBitPixels = function() {
    return fourBitPixels;
  };

  CSB.SetFourBitPixels = function(index, value) {
    if (index >= 0 && index < 64000) {
      fourBitPixels[index] = value;
    }
  };

  CSB.ClearFourBitPixels = function() {
    for (var i = 0; i < 64000; i++) {
      fourBitPixels[i] = 0;
    }
  };

  CSB.GetFourBitPixel = function(x, y) {
    var index = y * 320 + x;
    if (index >= 0 && index < 64000) {
      return fourBitPixels[index];
    }
    return 0;
  };

  CSB.SetFourBitPixel = function(x, y, value) {
    var index = y * 320 + x;
    if (index >= 0 && index < 64000) {
      fourBitPixels[index] = value;
    }
  };

  CSB.ImportBitmap = function(filename1, filename2, pbme, printIfError, dieIfError) {
    if (CSB.d && CSB.d.ImportBitmap) {
      return CSB.d.ImportBitmap(filename1, filename2, pbme, printIfError, dieIfError);
    }
    return false;
  };

  CSB.ExportBitmap = function(filename, src, width, height) {
    if (CSB.d && CSB.d.ExportBitmap) {
      return CSB.d.ExportBitmap(filename, src, width, height);
    }
    return false;
  };

  CSB.GetBitmapInfo = function(index) {
    if (CSB.d && CSB.d.GetBitmapInfo) {
      return CSB.d.GetBitmapInfo(index);
    }
    return null;
  };

  CSB.GetBitmap = function(index) {
    if (CSB.d && CSB.d.GetBitmap) {
      return CSB.d.GetBitmap(index);
    }
    return null;
  };

  CSB.FreeBitmap = function(index) {
    if (CSB.d && CSB.d.FreeBitmap) {
      CSB.d.FreeBitmap(index);
    }
  };

  CSB.AllocBitmap = function(width, height) {
    var bitmap = {
      bitmap: new Array((width + 15) / 16 * 4 * height),
      width: width,
      height: height
    };
    for (var i = 0; i < bitmap.bitmap.length; i++) {
      bitmap.bitmap[i] = 0;
    }
    return bitmap;
  };

  CSB.FreeBitmapEntry = function(pBME) {
    if (pBME && pBME.bitmap) {
      pBME.bitmap = null;
      pBME.width = 0;
      pBME.height = 0;
    }
  };

  CSB.CopyBitmap = function(src, dst, srcWidth, srcHeight, dstWidth, dstHeight) {
    var srcIndex = 0;
    var dstIndex = 0;
    
    for (var y = 0; y < srcHeight && y < dstHeight; y++) {
      for (var x = 0; x < srcWidth && x < dstWidth; x++) {
        dst[dstIndex++] = src[srcIndex++];
      }
      srcIndex += srcWidth - Math.min(srcWidth, dstWidth);
      dstIndex += dstWidth - Math.min(srcWidth, dstWidth);
    }
  };

  CSB.StretchBitmap = function(src, dst, srcWidth, srcHeight, dstWidth, dstHeight) {
    var xRatio = srcWidth / dstWidth;
    var yRatio = srcHeight / dstHeight;
    
    for (var y = 0; y < dstHeight; y++) {
      for (var x = 0; x < dstWidth; x++) {
        var srcX = Math.floor(x * xRatio);
        var srcY = Math.floor(y * yRatio);
        var srcIndex = srcY * srcWidth + srcX;
        var dstIndex = y * dstWidth + x;
        dst[dstIndex] = src[srcIndex];
      }
    }
  };

  CSB.DrawLine = function(buffer, x0, y0, x1, y1, color, width) {
    var dx = Math.abs(x1 - x0);
    var dy = Math.abs(y1 - y0);
    var sx = x0 < x1 ? 1 : -1;
    var sy = y0 < y1 ? 1 : -1;
    var err = dx - dy;
    
    var bufferWidth = 320;
    
    while (true) {
      var index = y0 * bufferWidth + x0;
      if (index >= 0 && index < buffer.length) {
        buffer[index] = color;
      }
      
      if (x0 === x1 && y0 === y1) break;
      
      var e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        y0 += sy;
      }
    }
  };

  CSB.DrawRect = function(buffer, x0, y0, x1, y1, color, filled) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    
    if (filled) {
      for (var y = y0; y <= y1 && y < bufferHeight; y++) {
        for (var x = x0; x <= x1 && x < bufferWidth; x++) {
          var index = y * bufferWidth + x;
          if (index >= 0 && index < buffer.length) {
            buffer[index] = color;
          }
        }
      }
    } else {
      CSB.DrawLine(buffer, x0, y0, x1, y0, color, 1);
      CSB.DrawLine(buffer, x1, y0, x1, y1, color, 1);
      CSB.DrawLine(buffer, x1, y1, x0, y1, color, 1);
      CSB.DrawLine(buffer, x0, y1, x0, y0, color, 1);
    }
  };

  CSB.FillRect = function(buffer, x0, y0, x1, y1, color) {
    CSB.DrawRect(buffer, x0, y0, x1, y1, color, true);
  };

  CSB.DrawPixel = function(buffer, x, y, color) {
    var bufferWidth = 320;
    var index = y * bufferWidth + x;
    if (index >= 0 && index < buffer.length) {
      buffer[index] = color;
    }
  };

  CSB.GetPixel = function(buffer, x, y) {
    var bufferWidth = 320;
    var index = y * bufferWidth + x;
    if (index >= 0 && index < buffer.length) {
      return buffer[index];
    }
    return 0;
  };

  CSB.CopyRect = function(src, dst, srcX0, srcY0, srcX1, srcY1, dstX0, dstY0) {
    var srcWidth = srcX1 - srcX0 + 1;
    var srcHeight = srcY1 - srcY0 + 1;
    var bufferWidth = 320;
    
    for (var y = 0; y < srcHeight; y++) {
      for (var x = 0; x < srcWidth; x++) {
        var srcIndex = (srcY0 + y) * bufferWidth + (srcX0 + x);
        var dstIndex = (dstY0 + y) * bufferWidth + (dstX0 + x);
        if (dstIndex >= 0 && dstIndex < dst.length) {
          dst[dstIndex] = src[srcIndex];
        }
      }
    }
  };

  CSB.ClearRect = function(buffer, x0, y0, x1, y1) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    
    for (var y = Math.max(0, y0); y <= Math.min(y1, bufferHeight - 1); y++) {
      for (var x = Math.max(0, x0); x <= Math.min(x1, bufferWidth - 1); x++) {
        var index = y * bufferWidth + x;
        if (index >= 0 && index < buffer.length) {
          buffer[index] = 0;
        }
      }
    }
  };

  CSB.ScrollRect = function(buffer, x0, y0, x1, y1, dx, dy) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    var width = x1 - x0 + 1;
    var height = y1 - y0 + 1;
    
    var temp = new Array(width * height);
    
    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var srcX = x0 + x;
        var srcY = y0 + y;
        var index = srcY * bufferWidth + srcX;
        temp[y * width + x] = buffer[index];
      }
    }
    
    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var dstX = x0 + x + dx;
        var dstY = y0 + y + dy;
        if (dstX >= 0 && dstX < bufferWidth && dstY >= 0 && dstY < bufferHeight) {
          var dstIndex = dstY * bufferWidth + dstX;
          var srcIndex = y * width + x;
          buffer[dstIndex] = temp[srcIndex];
        }
      }
    }
  };

  CSB.FlipBuffer = function(buffer) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    
    for (var y = 0; y < bufferHeight / 2; y++) {
      for (var x = 0; x < bufferWidth; x++) {
        var index1 = y * bufferWidth + x;
        var index2 = (bufferHeight - 1 - y) * bufferWidth + x;
        var temp = buffer[index1];
        buffer[index1] = buffer[index2];
        buffer[index2] = temp;
      }
    }
  };

  CSB.MirrorBuffer = function(buffer) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    
    for (var y = 0; y < bufferHeight; y++) {
      for (var x = 0; x < bufferWidth / 2; x++) {
        var index1 = y * bufferWidth + x;
        var index2 = y * bufferWidth + (bufferWidth - 1 - x);
        var temp = buffer[index1];
        buffer[index1] = buffer[index2];
        buffer[index2] = temp;
      }
    }
  };

  CSB.BlendPixel = function(buffer, x, y, color, alpha) {
    var bufferWidth = 320;
    var index = y * bufferWidth + x;
    if (index >= 0 && index < buffer.length) {
      var existing = buffer[index];
      var r = ((existing & 0x0700) >> 8);
      var g = ((existing & 0x0070) >> 4);
      var b = (existing & 0x0007);
      
      var cr = ((color & 0x0700) >> 8);
      var cg = ((color & 0x0070) >> 4);
      var cb = (color & 0x0007);
      
      r = Math.floor((r * (1 - alpha) + cr * alpha));
      g = Math.floor((g * (1 - alpha) + cg * alpha));
      b = Math.floor((b * (1 - alpha) + cb * alpha));
      
      buffer[index] = (r << 8) | (g << 4) | b;
    }
  };

  var overlayActive = false;
  var overlayNumber = -1;
  var overlayData = null;
  var overlayPaletteRed = new Array(512);
  var overlayPaletteGreen = new Array(512);
  var overlayPaletteBlue = new Array(512);
  var overlayPalette = new Array(512);
  var overlayPalette32 = new Array(512);

  CSB.ClearOverlayPalette = function() {
    for (var i = 0; i < 512; i++) {
      overlayPaletteRed[i] = 0;
      overlayPaletteGreen[i] = 0;
      overlayPaletteBlue[i] = 0;
      overlayPalette[i] = 0;
    }
  };

  CSB.SetOverlayPalette = function(onum, p1, p2, density) {
    if (CSB.d && CSB.d.SetOverlayPalette) {
      CSB.d.SetOverlayPalette(onum, p1, p2, density);
    }
    CSB.ForceScreenDraw();
  };

  CSB.SelectOverlay = function(onum, p1, p2, p3, p4) {
    if (overlayNumber !== onum) {
      if (CSB.d && CSB.d.ReadOverlay) {
        if (CSB.d.ReadOverlay(onum)) {
          overlayNumber = onum;
          overlayActive = true;
        } else {
          overlayActive = false;
        }
      } else {
        overlayActive = false;
      }
    }
  };

  CSB.IsOverlayActive = function() {
    return overlayActive;
  };

  CSB.GetOverlayNumber = function() {
    return overlayNumber;
  };

  CSB.SetOverlayActive = function(active) {
    overlayActive = active;
  };

  CSB.GetOverlayData = function() {
    return overlayData;
  };

  CSB.SetOverlayData = function(data) {
    overlayData = data;
  };

  CSB.GetOverlayPaletteRed = function() {
    return overlayPaletteRed;
  };

  CSB.GetOverlayPaletteGreen = function() {
    return overlayPaletteGreen;
  };

  CSB.GetOverlayPaletteBlue = function() {
    return overlayPaletteBlue;
  };

  CSB.GetOverlayPalette = function() {
    return overlayPalette;
  };

  CSB.GetOverlayPalette32 = function() {
    return overlayPalette32;
  };

  var spriteCache = {};
  var maxSpriteCacheSize = 100;

  CSB.LoadSprite = function(name) {
    if (spriteCache[name]) {
      return spriteCache[name];
    }
    return null;
  };

  CSB.CacheSprite = function(name, data) {
    var keys = Object.keys(spriteCache);
    if (keys.length >= maxSpriteCacheSize) {
      var oldest = keys[0];
      delete spriteCache[oldest];
    }
    spriteCache[name] = data;
  };

  CSB.ClearSpriteCache = function() {
    spriteCache = {};
  };

  CSB.GetSpriteCacheSize = function() {
    return Object.keys(spriteCache).length;
  };

  CSB.DrawSprite = function(buffer, sprite, x, y, frame, flip) {
    if (!sprite || !sprite.frames || !sprite.frames[frame]) {
      return;
    }
    
    var frameData = sprite.frames[frame];
    var spriteWidth = sprite.width;
    var spriteHeight = sprite.height;
    
    for (var sy = 0; sy < spriteHeight; sy++) {
      for (var sx = 0; sx < spriteWidth; sx++) {
        var srcX = flip ? spriteWidth - 1 - sx : sx;
        var color = frameData[sy * spriteWidth + srcX];
        
        if (color !== 0) {
          var dstX = x + sx;
          var dstY = y + sy;
          var index = dstY * 320 + dstX;
          
          if (index >= 0 && index < buffer.length) {
            buffer[index] = color;
          }
        }
      }
    }
  };

  CSB.DrawSpriteCentered = function(buffer, sprite, centerX, centerY, frame, flip) {
    if (!sprite) return;
    var x = centerX - Math.floor(sprite.width / 2);
    var y = centerY - Math.floor(sprite.height / 2);
    CSB.DrawSprite(buffer, sprite, x, y, frame, flip);
  };

  CSB.CreateSprite = function(width, height, frames) {
    var sprite = {
      width: width,
      height: height,
      frames: [],
      currentFrame: 0
    };
    
    for (var i = 0; i < frames; i++) {
      sprite.frames.push(new Array(width * height));
    }
    
    return sprite;
  };

  CSB.SetSpriteFrame = function(sprite, frameIndex, data) {
    if (sprite && sprite.frames[frameIndex]) {
      for (var i = 0; i < data.length && i < sprite.frames[frameIndex].length; i++) {
        sprite.frames[frameIndex][i] = data[i];
      }
    }
  };

  CSB.GetSpriteFrame = function(sprite, frameIndex) {
    if (sprite && sprite.frames[frameIndex]) {
      return sprite.frames[frameIndex];
    }
    return null;
  };

  var animationTimer = 0;
  var animations = [];

  CSB.AddAnimation = function(name, sprite, frameRate, loop) {
    animations.push({
      name: name,
      sprite: sprite,
      frameRate: frameRate,
      loop: loop,
      currentFrame: 0,
      frameTime: 0
    });
  };

  CSB.RemoveAnimation = function(name) {
    for (var i = 0; i < animations.length; i++) {
      if (animations[i].name === name) {
        animations.splice(i, 1);
        return;
      }
    }
  };

  CSB.UpdateAnimations = function(deltaTime) {
    for (var i = 0; i < animations.length; i++) {
      var anim = animations[i];
      anim.frameTime += deltaTime;
      
      if (anim.frameTime >= (1000 / anim.frameRate)) {
        anim.frameTime = 0;
        anim.currentFrame++;
        
        if (anim.currentFrame >= anim.sprite.frames.length) {
          if (anim.loop) {
            anim.currentFrame = 0;
          } else {
            anim.currentFrame = anim.sprite.frames.length - 1;
          }
        }
      }
    }
  };

  CSB.DrawAnimation = function(buffer, name, x, y) {
    for (var i = 0; i < animations.length; i++) {
      if (animations[i].name === name) {
        var anim = animations[i];
        CSB.DrawSprite(buffer, anim.sprite, x, y, anim.currentFrame, false);
        return;
      }
    }
  };

  CSB.ClearAnimations = function() {
    animations = [];
  };

  var fontData = null;
  var fontWidth = 8;
  var fontHeight = 16;

  CSB.LoadFont = function(data) {
    fontData = data;
  };

  CSB.DrawChar = function(buffer, char, x, y, color) {
    if (!fontData) return;
    
    var charIndex = char.charCodeAt(0) & 0xFF;
    if (charIndex >= fontData.length) return;
    
    var charData = fontData[charIndex];
    
    for (var sy = 0; sy < fontHeight; sy++) {
      for (var sx = 0; sx < fontWidth; sx++) {
        var pixel = charData[sy * fontWidth + sx];
        
        if (pixel !== 0) {
          var dstX = x + sx;
          var dstY = y + sy;
          var index = dstY * 320 + dstX;
          
          if (index >= 0 && index < buffer.length) {
            buffer[index] = color;
          }
        }
      }
    }
  };

  CSB.DrawString = function(buffer, str, x, y, color) {
    for (var i = 0; i < str.length; i++) {
      CSB.DrawChar(buffer, str[i], x + i * fontWidth, y, color);
    }
  };

  CSB.MeasureString = function(str) {
    return str.length * fontWidth;
  };

  CSB.DrawStringCentered = function(buffer, str, centerX, y, color) {
    var width = CSB.MeasureString(str);
    var x = centerX - Math.floor(width / 2);
    CSB.DrawString(buffer, str, x, y, color);
  };

  var clippingEnabled = true;
  var clipRect = { x: 0, y: 0, w: 320, h: 200 };

  CSB.SetClipRect = function(x, y, w, h) {
    clipRect = { x: x, y: y, w: w, h: h };
  };

  CSB.GetClipRect = function() {
    return clipRect;
  };

  CSB.SetClippingEnabled = function(enabled) {
    clippingEnabled = enabled;
  };

  CSB.IsClippingEnabled = function() {
    return clippingEnabled;
  };

  CSB.PointInClipRect = function(x, y) {
    if (!clippingEnabled) return true;
    return x >= clipRect.x && x < clipRect.x + clipRect.w &&
           y >= clipRect.y && y < clipRect.y + clipRect.h;
  };

  var blendingMode = 0;

  CSB.SetBlendingMode = function(mode) {
    blendingMode = mode;
  };

  CSB.GetBlendingMode = function() {
    return blendingMode;
  };

  CSB.BlendPixels = function(dst, src, length) {
    for (var i = 0; i < length; i++) {
      var d = dst[i];
      var s = src[i];
      
      switch (blendingMode) {
        case 0:
          dst[i] = s;
          break;
        case 1:
          dst[i] = (d + s) >>> 1;
          break;
        case 2:
          var dr = ((d & 0x0700) >> 8);
          var dg = ((d & 0x0070) >> 4);
          var db = (d & 0x0007);
          var sr = ((s & 0x0700) >> 8);
          var sg = ((s & 0x0070) >> 4);
          var sb = (s & 0x0007);
          var r = (dr * sr) >> 3;
          var g = (dg * sg) >> 3;
          var b = (db * sb) >> 3;
          dst[i] = (r << 8) | (g << 4) | b;
          break;
        case 3:
          if (s !== 0) {
            dst[i] = s;
          }
          break;
        default:
          dst[i] = s;
          break;
      }
    }
  };

  CSB.BlendRect = function(dst, src, x, y, width, height) {
    var bufferWidth = 320;
    
    for (var dy = 0; dy < height; dy++) {
      for (var dx = 0; dx < width; dx++) {
        var srcX = dx;
        var srcY = dy;
        var dstX = x + dx;
        var dstY = y + dy;
        
        if (dstX >= 0 && dstX < bufferWidth && dstY >= 0 && dstY < 200) {
          var srcIndex = srcY * width + srcX;
          var dstIndex = dstY * bufferWidth + dstX;
          
          if (srcIndex < src.length && dstIndex < dst.length) {
            var d = dst[dstIndex];
            var s = src[srcIndex];
            
            switch (blendingMode) {
              case 0:
                dst[dstIndex] = s;
                break;
              case 1:
                dst[dstIndex] = (d + s) >>> 1;
                break;
              case 3:
                if (s !== 0) {
                  dst[dstIndex] = s;
                }
                break;
              default:
                dst[dstIndex] = s;
                break;
            }
          }
        }
      }
    }
  };

  CSB.FadeToColor = function(buffer, color, alpha) {
    var r = ((color & 0x0700) >> 8);
    var g = ((color & 0x0070) >> 4);
    var b = (color & 0x0007);
    
    for (var i = 0; i < buffer.length; i++) {
      var existing = buffer[i];
      var er = ((existing & 0x0700) >> 8);
      var eg = ((existing & 0x0070) >> 4);
      var eb = (existing & 0x0007);
      
      var nr = Math.floor(er * (1 - alpha) + r * alpha);
      var ng = Math.floor(eg * (1 - alpha) + g * alpha);
      var nb = Math.floor(eb * (1 - alpha) + b * alpha);
      
      buffer[i] = (nr << 8) | (ng << 4) | nb;
    }
  };

  CSB.SetBrightness = function(buffer, brightness) {
    for (var i = 0; i < buffer.length; i++) {
      var pixel = buffer[i];
      var r = ((pixel & 0x0700) >> 8);
      var g = ((pixel & 0x0070) >> 4);
      var b = (pixel & 0x0007);
      
      r = Math.min(7, Math.floor(r * brightness));
      g = Math.min(7, Math.floor(g * brightness));
      b = Math.min(7, Math.floor(b * brightness));
      
      buffer[i] = (r << 8) | (g << 4) | b;
    }
  };

  CSB.InvertColors = function(buffer) {
    for (var i = 0; i < buffer.length; i++) {
      var pixel = buffer[i];
      var r = ((pixel & 0x0700) >> 8);
      var g = ((pixel & 0x0070) >> 4);
      var b = (pixel & 0x0007);
      
      r = 7 - r;
      g = 7 - g;
      b = 7 - b;
      
      buffer[i] = (r << 8) | (g << 4) | b;
    }
  };

  CSB.Grayscale = function(buffer) {
    for (var i = 0; i < buffer.length; i++) {
      var pixel = buffer[i];
      var r = ((pixel & 0x0700) >> 8);
      var g = ((pixel & 0x0070) >> 4);
      var b = (pixel & 0x0007);
      
      var gray = Math.floor((r + g + b) / 3);
      gray = Math.min(7, gray);
      
      buffer[i] = (gray << 8) | (gray << 4) | gray;
    }
  };

  CSB.Tint = function(buffer, color, intensity) {
    var tr = ((color & 0x0700) >> 8);
    var tg = ((color & 0x0070) >> 4);
    var tb = (color & 0x0007);
    
    for (var i = 0; i < buffer.length; i++) {
      var pixel = buffer[i];
      var r = ((pixel & 0x0700) >> 8);
      var g = ((pixel & 0x0070) >> 4);
      var b = (pixel & 0x0007);
      
      r = Math.min(7, Math.floor(r + (tr - r) * intensity));
      g = Math.min(7, Math.floor(g + (tg - g) * intensity));
      b = Math.min(7, Math.floor(b + (tb - b) * intensity));
      
      buffer[i] = (r << 8) | (g << 4) | b;
    }
  };

  CSB.CompareBuffers = function(buffer1, buffer2, x, y, width, height) {
    var bufferWidth = 320;
    var diffCount = 0;
    
    for (var dy = 0; dy < height; dy++) {
      for (var dx = 0; dx < width; dx++) {
        var index1 = (y + dy) * bufferWidth + (x + dx);
        var index2 = dy * width + dx;
        
        if (index1 < buffer1.length && index2 < buffer2.length) {
          if (buffer1[index1] !== buffer2[index2]) {
            diffCount++;
          }
        }
      }
    }
    
    return diffCount;
  };

  CSB.PatternFill = function(buffer, x0, y0, x1, y1, pattern, patternWidth, patternHeight) {
    var bufferWidth = 320;
    var bufferHeight = 200;
    var width = x1 - x0 + 1;
    var height = y1 - y0 + 1;
    
    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var dstX = x0 + x;
        var dstY = y0 + y;
        var srcX = x % patternWidth;
        var srcY = y % patternHeight;
        var srcIndex = srcY * patternWidth + srcX;
        var dstIndex = dstY * bufferWidth + dstX;
        
        if (dstIndex >= 0 && dstIndex < buffer.length) {
          buffer[dstIndex] = pattern[srcIndex];
        }
      }
    }
  };

  CSB.DrawCircle = function(buffer, cx, cy, radius, color, filled) {
    var x = radius;
    var y = 0;
    var radiusError = 1 - x;
    
    while (x >= y) {
      if (filled) {
        CSB.DrawLine(buffer, cx - x, cy + y, cx + x, cy + y, color, 1);
        CSB.DrawLine(buffer, cx - x, cy - y, cx + x, cy - y, color, 1);
        CSB.DrawLine(buffer, cx - y, cy + x, cx + y, cy + x, color, 1);
        CSB.DrawLine(buffer, cx - y, cy - x, cx + y, cy - x, color, 1);
      } else {
        CSB.DrawPixel(buffer, cx + x, cy + y, color);
        CSB.DrawPixel(buffer, cx - x, cy + y, color);
        CSB.DrawPixel(buffer, cx + x, cy - y, color);
        CSB.DrawPixel(buffer, cx - x, cy - y, color);
        CSB.DrawPixel(buffer, cx + y, cy + x, color);
        CSB.DrawPixel(buffer, cx - y, cy + x, color);
        CSB.DrawPixel(buffer, cx + y, cy - x, color);
        CSB.DrawPixel(buffer, cx - y, cy - x, color);
      }
      
      y++;
      if (radiusError < 0) {
        radiusError += 2 * y + 1;
      } else {
        x--;
        radiusError += 2 * (y - x + 1);
      }
    }
    
    if (filled) {
      for (var i = 0; i < y; i++) {
        CSB.DrawLine(buffer, cx - i, cy + y, cx + i, cy + y, color, 1);
        CSB.DrawLine(buffer, cx - i, cy - y, cx + i, cy - y, color, 1);
      }
    }
  };

  CSB.DrawEllipse = function(buffer, cx, cy, rx, ry, color, filled) {
    var x = 0;
    var y = ry;
    var rx2 = rx * rx;
    var ry2 = ry * ry;
    var twoRx2 = 2 * rx2;
    var twoRy2 = 2 * ry2;
    var p = 0;
    var px = 0;
    var py = twoRx2 * y;
    
    while (px <= py) {
      if (filled) {
        CSB.DrawLine(buffer, cx - x, cy - y, cx + x, cy - y, color, 1);
        CSB.DrawLine(buffer, cx - x, cy + y, cx + x, cy + y, color, 1);
      } else {
        CSB.DrawPixel(buffer, cx + x, cy - y, color);
        CSB.DrawPixel(buffer, cx - x, cy - y, color);
        CSB.DrawPixel(buffer, cx + x, cy + y, color);
        CSB.DrawPixel(buffer, cx - x, cy + y, color);
      }
      
      x++;
      p += twoRy2 + twoRx2 * x;
      px += twoRy2;
      
      if (Math.abs(py) > p) {
        y--;
        py -= twoRx2;
        p -= twoRx2;
      }
    }
    
    if (filled) {
      for (var i = 0; i < y; i++) {
        CSB.DrawLine(buffer, cx - x, cy - i, cx + x, cy - i, color, 1);
        CSB.DrawLine(buffer, cx - x, cy + i, cx + x, cy + i, color, 1);
      }
    }
  };

  CSB.DrawTriangle = function(buffer, x0, y0, x1, y1, x2, y2, color, filled) {
    if (filled) {
      var bufferWidth = 320;
      
      var minX = Math.min(x0, x1, x2);
      var maxX = Math.max(x0, x1, x2);
      var minY = Math.min(y0, y1, y2);
      var maxY = Math.max(y0, y1, y2);
      
      for (var y = minY; y <= maxY; y++) {
        for (var x = minX; x <= maxX; x++) {
          if (CSB.PointInTriangle(x, y, x0, y0, x1, y1, x2, y2)) {
            var index = y * bufferWidth + x;
            if (index >= 0 && index < buffer.length) {
              buffer[index] = color;
            }
          }
        }
      }
    } else {
      CSB.DrawLine(buffer, x0, y0, x1, y1, color, 1);
      CSB.DrawLine(buffer, x1, y1, x2, y2, color, 1);
      CSB.DrawLine(buffer, x2, y2, x0, y0, color, 1);
    }
  };

  CSB.PointInTriangle = function(px, py, x0, y0, x1, y1, x2, y2) {
    var area = 0.5 * (-y1 * x2 + y0 * (-x1 + x2) + x0 * (y1 - y2) + x1 * y2);
    var s = 1 / (2 * area) * (y0 * x2 - x0 * y2 + (y2 - y0) * px + (x0 - x2) * py);
    var t = 1 / (2 * area) * (x0 * y1 - x0 * y0 + (y0 - y1) * px + (x1 - x0) * py);
    
    return s > 0 && t > 0 && (1 - s - t) > 0;
  };

  CSB.DrawPolygon = function(buffer, points, color, filled) {
    if (points.length < 2) return;
    
    if (filled) {
      CSB.DrawTriangle(buffer, points[0].x, points[0].y, points[1].x, points[1].y, points[2].x, points[2].y, color, true);
      for (var i = 3; i < points.length; i++) {
        CSB.DrawTriangle(buffer, points[0].x, points[0].y, points[i-1].x, points[i-1].y, points[i].x, points[i].y, color, true);
      }
    } else {
      for (var i = 0; i < points.length; i++) {
        var next = (i + 1) % points.length;
        CSB.DrawLine(buffer, points[i].x, points[i].y, points[next].x, points[next].y, color, 1);
      }
    }
  };

  CSB.GetBufferChecksum = function(buffer) {
    var checksum = 0;
    for (var i = 0; i < buffer.length; i++) {
      checksum += buffer[i];
      checksum = (checksum << 1) | (checksum >>> 31);
    }
    return checksum >>> 0;
  };

  CSB.GetBufferStats = function(buffer) {
    var colorCounts = new Array(16);
    for (var i = 0; i < 16; i++) {
      colorCounts[i] = 0;
    }
    
    for (var i = 0; i < buffer.length; i++) {
      var color = buffer[i] & 0x0F;
      colorCounts[color]++;
    }
    
    return {
      totalPixels: buffer.length,
      colorCounts: colorCounts,
      mostUsedColor: colorCounts.indexOf(Math.max.apply(Math, colorCounts)),
      leastUsedColor: colorCounts.indexOf(Math.min.apply(Math, colorCounts))
    };
  };

  CSB.CopyToCanvas = function(buffer, canvas) {
    if (typeof canvas === 'undefined' || canvas.getContext === undefined) {
      return;
    }
    
    var ctx = canvas.getContext('2d');
    var imageData = ctx.createImageData(320, 200);
    var data = imageData.data;
    
    for (var i = 0; i < 64000; i++) {
      var pixel = buffer[i];
      var r = ((pixel & 0x0700) >> 8) * 36;
      var g = ((pixel & 0x0070) >> 4) * 36;
      var b = (pixel & 0x0007) * 36;
      
      var index = i * 4;
      data[index] = r;
      data[index + 1] = g;
      data[index + 2] = b;
      data[index + 3] = 255;
    }
    
    ctx.putImageData(imageData, 0, 0);
  };

  CSB.CopyFromCanvas = function(canvas, buffer) {
    if (typeof canvas === 'undefined' || canvas.getContext === undefined) {
      return;
    }
    
    var ctx = canvas.getContext('2d');
    var imageData = ctx.getImageData(0, 0, 320, 200);
    var data = imageData.data;
    
    for (var i = 0; i < 64000; i++) {
      var index = i * 4;
      var r = Math.floor(data[index] / 36);
      var g = Math.floor(data[index + 1] / 36);
      var b = Math.floor(data[index + 2] / 36);
      
      r = Math.min(7, r);
      g = Math.min(7, g);
      b = Math.min(7, b);
      
      buffer[i] = (r << 8) | (g << 4) | b;
    }
  };

  CSB.SaveBufferToFile = function(buffer, filename) {
    var data = new ArrayBuffer(buffer.length);
    var view = new Uint8Array(data);
    
    for (var i = 0; i < buffer.length; i++) {
      view[i] = buffer[i];
    }
    
    var blob = new Blob([data], { type: 'application/octet-stream' });
    
    if (typeof window !== 'undefined') {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  CSB.LoadBufferFromFile = function(filename, callback) {
    var reader = new FileReader();
    
    reader.onload = function(e) {
      var data = new Uint8Array(e.target.result);
      var buffer = new Array(data.length);
      
      for (var i = 0; i < data.length; i++) {
        buffer[i] = data[i];
      }
      
      if (callback) callback(buffer);
    };
    
    reader.readAsArrayBuffer(filename);
  };

  var graphicCache = {};
  var maxGraphicCache = 50;

  CSB.LoadGraphic = function(graphicNumber) {
    if (graphicCache[graphicNumber]) {
      return graphicCache[graphicNumber];
    }
    return null;
  };

  CSB.CacheGraphic = function(graphicNumber, data) {
    var keys = Object.keys(graphicCache);
    if (keys.length >= maxGraphicCache) {
      var oldest = keys[0];
      delete graphicCache[oldest];
    }
    graphicCache[graphicNumber] = data;
  };

  CSB.ClearGraphicCache = function() {
    graphicCache = {};
  };

  CSB.GetGraphicCacheSize = function() {
    return Object.keys(graphicCache).length;
  };

  CSB.DrawTile = function(buffer, tileData, x, y, tileWidth, tileHeight, tileSetWidth, tileIndex) {
    var tileX = (tileIndex * tileWidth) % tileSetWidth;
    var tileY = Math.floor((tileIndex * tileWidth) / tileSetWidth) * tileHeight;
    
    for (var ty = 0; ty < tileHeight; ty++) {
      for (var tx = 0; tx < tileWidth; tx++) {
        var srcX = tileX + tx;
        var srcY = tileY + ty;
        var srcIndex = srcY * tileSetWidth + srcX;
        var color = tileData[srcIndex];
        
        if (color !== 0) {
          var dstX = x + tx;
          var dstY = y + ty;
          var index = dstY * 320 + dstX;
          
          if (index >= 0 && index < buffer.length) {
            buffer[index] = color;
          }
        }
      }
    }
  };

  CSB.DrawTileMap = function(buffer, tileMap, tileSet, x, y, width, height, tileWidth, tileHeight) {
    var mapWidth = tileMap.width;
    
    for (var my = 0; my < height; my++) {
      for (var mx = 0; mx < width; mx++) {
        var mapX = x + mx;
        var mapY = y + my;
        
        if (mapX >= 0 && mapX < mapWidth && mapY >= 0 && mapY < tileMap.height) {
          var tileIndex = tileMap.tiles[mapY * mapWidth + mapX];
          CSB.DrawTile(buffer, tileSet, mapX * tileWidth, mapY * tileHeight, tileWidth, tileHeight, tileSet.width, tileIndex);
        }
      }
    }
  };

  var textCursorX = 0;
  var textCursorY = 0;
  var textColor = 15;

  CSB.SetTextCursor = function(x, y) {
    textCursorX = x;
    textCursorY = y;
  };

  CSB.SetTextCursorPos = function() {
    return { x: textCursorX, y: textCursorY };
  };

  CSB.SetTextColor = function(color) {
    textColor = color;
  };

  CSB.GetTextColor = function() {
    return textColor;
  };

  CSB.WriteChar = function(buffer, char) {
    var charData = fontData ? fontData[char.charCodeAt(0) & 0xFF] : null;
    
    if (charData) {
      var charWidth = 8;
      var charHeight = 16;
      
      for (var sy = 0; sy < charHeight; sy++) {
        for (var sx = 0; sx < charWidth; sx++) {
          var pixel = charData[sy * charWidth + sx];
          
          if (pixel !== 0) {
            var dstX = textCursorX + sx;
            var dstY = textCursorY + sy;
            var index = dstY * 320 + dstX;
            
            if (index >= 0 && index < buffer.length) {
              buffer[index] = textColor;
            }
          }
        }
      }
    }
    
    textCursorX += charWidth;
    
    if (textCursorX >= 320) {
      textCursorX = 0;
      textCursorY += charHeight;
    }
  };

  CSB.WriteStringAt = function(buffer, str, x, y) {
    textCursorX = x;
    textCursorY = y;
    
    for (var i = 0; i < str.length; i++) {
      CSB.WriteChar(buffer, str[i]);
    }
  };

  CSB.WriteLine = function(buffer, str) {
    CSB.WriteStringAt(buffer, str, 0, textCursorY);
    textCursorY += 16;
    textCursorX = 0;
  };

  var scrollBuffer = null;
  var scrollBufferWidth = 320;
  var scrollBufferHeight = 200;

  CSB.InitScrollBuffer = function() {
    scrollBuffer = new Array(scrollBufferWidth * scrollBufferHeight);
    for (var i = 0; i < scrollBuffer.length; i++) {
      scrollBuffer[i] = 0;
    }
  };

  CSB.ScrollBufferUp = function(lines) {
    if (!scrollBuffer) return;
    
    var lineSize = scrollBufferWidth;
    
    for (var i = 0; i < lines * lineSize; i++) {
      var srcIndex = (lines * lineSize) + i;
      scrollBuffer[i] = scrollBuffer[srcIndex];
    }
    
    for (var i = (scrollBufferHeight - lines) * lineSize; i < scrollBufferHeight * lineSize; i++) {
      scrollBuffer[i] = 0;
    }
  };

  CSB.ScrollBufferDown = function(lines) {
    if (!scrollBuffer) return;
    
    var lineSize = scrollBufferWidth;
    var totalLines = scrollBufferHeight;
    
    for (var i = totalLines * lineSize - 1; i >= (totalLines - lines) * lineSize; i--) {
      var dstIndex = i + lines * lineSize;
      var srcIndex = i;
      scrollBuffer[dstIndex] = scrollBuffer[srcIndex];
    }
    
    for (var i = 0; i < lines * lineSize; i++) {
      scrollBuffer[i] = 0;
    }
  };

  CSB.ScrollBufferLeft = function(cols) {
    if (!scrollBuffer) return;
    
    var totalLines = scrollBufferHeight;
    
    for (var y = 0; y < totalLines; y++) {
      for (var x = 0; x < scrollBufferWidth - cols; x++) {
        var dstIndex = y * scrollBufferWidth + x;
        var srcIndex = y * scrollBufferWidth + (x + cols);
        scrollBuffer[dstIndex] = scrollBuffer[srcIndex];
      }
    }
    
    for (var y = 0; y < totalLines; y++) {
      for (var x = scrollBufferWidth - cols; x < scrollBufferWidth; x++) {
        var index = y * scrollBufferWidth + x;
        scrollBuffer[index] = 0;
      }
    }
  };

  CSB.ScrollBufferRight = function(cols) {
    if (!scrollBuffer) return;
    
    var totalLines = scrollBufferHeight;
    
    for (var y = 0; y < totalLines; y++) {
      for (var x = scrollBufferWidth - 1; x >= cols; x--) {
        var dstIndex = y * scrollBufferWidth + x;
        var srcIndex = y * scrollBufferWidth + (x - cols);
        scrollBuffer[dstIndex] = scrollBuffer[srcIndex];
      }
    }
    
    for (var y = 0; y < totalLines; y++) {
      for (var x = 0; x < cols; x++) {
        var index = y * scrollBufferWidth + x;
        scrollBuffer[index] = 0;
      }
    }
  };

  CSB.GetScrollBuffer = function() {
    return scrollBuffer;
  };

  var cursorVisible = true;
  var cursorBlinkRate = 500;
  var cursorBlinkState = true;
  var cursorLastBlink = 0;

  CSB.SetCursorVisible = function(visible) {
    cursorVisible = visible;
  };

  CSB.IsCursorVisible = function() {
    return cursorVisible;
  };

  CSB.SetCursorBlinkRate = function(rate) {
    cursorBlinkRate = rate;
  };

  CSB.GetCursorBlinkRate = function() {
    return cursorBlinkRate;
  };

  CSB.UpdateCursorBlink = function(currentTime) {
    if (currentTime - cursorLastBlink >= cursorBlinkRate) {
      cursorBlinkState = !cursorBlinkState;
      cursorLastBlink = currentTime;
    }
  };

  CSB.IsCursorBlinkOn = function() {
    return cursorBlinkState;
  };

  CSB.DrawCursor = function(buffer, x, y) {
    if (!cursorVisible) return;
    
    if (cursorBlinkState) {
      CSB.DrawLine(buffer, x, y, x, y + 14, 15, 1);
      CSB.DrawLine(buffer, x, y + 14, x + 8, y + 14, 15, 1);
    }
  };

  var screenSaverActive = false;
  var screenSaverTimeout = 300000;
  var lastActivityTime = Date.now();

  CSB.UpdateActivityTime = function() {
    lastActivityTime = Date.now();
  };

  CSB.CheckScreenSaver = function() {
    var currentTime = Date.now();
    var elapsedTime = currentTime - lastActivityTime;
    
    if (elapsedTime >= screenSaverTimeout) {
      return true;
    }
    
    return false;
  };

  CSB.SetScreenSaverActive = function(active) {
    screenSaverActive = active;
  };

  CSB.IsScreenSaverActive = function() {
    return screenSaverActive;
  };

  CSB.SetScreenSaverTimeout = function(timeout) {
    screenSaverTimeout = timeout;
  };

  CSB.GetScreenSaverTimeout = function() {
    return screenSaverTimeout;
  };

  var screenFlipped = false;
  var screenRotated = false;

  CSB.SetScreenFlipped = function(flipped) {
    screenFlipped = flipped;
  };

  CSB.IsScreenFlipped = function() {
    return screenFlipped;
  };

  CSB.SetScreenRotated = function(rotated) {
    screenRotated = rotated;
  };

  CSB.IsScreenRotated = function() {
    return screenRotated;
  };

  CSB.FlipDisplay = function() {
    screenFlipped = !screenFlipped;
    if (physAllocated) {
      CSB.FlipBuffer(physAllocated);
    }
  };

  CSB.RotateDisplay = function() {
    screenRotated = !screenRotated;
    if (physAllocated) {
      if (screenRotated) {
        CSB.MirrorBuffer(physAllocated);
      }
    }
  };

  CSB.ResetDisplayTransform = function() {
    screenFlipped = false;
    screenRotated = false;
  };

  var doubleBuffering = false;
  var backBuffer = null;

  CSB.EnableDoubleBuffering = function() {
    doubleBuffering = true;
    backBuffer = new Array(320 * 200);
    for (var i = 0; i < backBuffer.length; i++) {
      backBuffer[i] = 0;
    }
  };

  CSB.DisableDoubleBuffering = function() {
    doubleBuffering = false;
    backBuffer = null;
  };

  CSB.IsDoubleBufferingEnabled = function() {
    return doubleBuffering;
  };

  CSB.GetBackBuffer = function() {
    return backBuffer;
  };

  CSB.FlipBuffers = function() {
    if (doubleBuffering && backBuffer && physAllocated) {
      for (var i = 0; i < 320 * 200; i++) {
        physAllocated[i] = backBuffer[i];
      }
    }
  };

  CSB.SwapBuffers = function(buffer1, buffer2) {
    for (var i = 0; i < buffer1.length && i < buffer2.length; i++) {
      var temp = buffer1[i];
      buffer1[i] = buffer2[i];
      buffer2[i] = temp;
    }
  };

  var colorCycleEnabled = false;
  var colorCycleIndex = 0;
  var colorCycleTimer = 0;
  var colorCycleSpeed = 50;

  CSB.SetColorCycleEnabled = function(enabled) {
    colorCycleEnabled = enabled;
  };

  CSB.IsColorCycleEnabled = function() {
    return colorCycleEnabled;
  };

  CSB.SetColorCycleSpeed = function(speed) {
    colorCycleSpeed = speed;
  };

  CSB.GetColorCycleSpeed = function() {
    return colorCycleSpeed;
  };

  CSB.UpdateColorCycle = function(deltaTime) {
    if (!colorCycleEnabled) return;
    
    colorCycleTimer += deltaTime;
    
    while (colorCycleTimer >= colorCycleSpeed) {
      colorCycleTimer -= colorCycleSpeed;
      colorCycleIndex = (colorCycleIndex + 1) % 16;
    }
  };

  CSB.GetCurrentColorCycleIndex = function() {
    return colorCycleIndex;
  };

  CSB.SetColorCycleIndex = function(index) {
    colorCycleIndex = index % 16;
  };

  var paletteCycling = false;
  var currentPaletteIndex = 0;
  var paletteAnimationFrames = [];

  CSB.SetPaletteAnimation = function(frames) {
    paletteAnimationFrames = frames;
    paletteCycling = frames.length > 0;
  };

  CSB.GetPaletteAnimation = function() {
    return paletteAnimationFrames;
  };

  CSB.SetPaletteCycling = function(cycling) {
    paletteCycling = cycling;
  };

  CSB.IsPaletteCycling = function() {
    return paletteCycling;
  };

  CSB.UpdatePaletteAnimation = function(deltaTime) {
    if (!paletteCycling || paletteAnimationFrames.length === 0) return;
    
    var animationSpeed = 100;
    var frameDuration = 1000 / paletteAnimationFrames.length;
    
    for (var i = 0; i < paletteAnimationFrames.length; i++) {
      if (paletteAnimationFrames[i] && paletteAnimationFrames[i].duration) {
        frameDuration = paletteAnimationFrames[i].duration;
      }
    }
    
    if (CSB.d && CSB.d.UpdatePalette) {
      var frameIndex = currentPaletteIndex % paletteAnimationFrames.length;
      var frame = paletteAnimationFrames[frameIndex];
      
      if (frame) {
        CSB.d.UpdatePalette(frame.palette || frame);
      }
    }
  };

  CSB.SetCurrentPaletteIndex = function(index) {
    currentPaletteIndex = index;
  };

  CSB.GetCurrentPaletteIndex = function() {
    return currentPaletteIndex;
  };

  var spriteAnimators = [];

  CSB.AddSpriteAnimator = function(name, sprite, frameCount, frameRate, loop) {
    spriteAnimators.push({
      name: name,
      sprite: sprite,
      frameCount: frameCount,
      frameRate: frameRate,
      loop: loop,
      currentFrame: 0,
      frameTime: 0,
      playing: false,
      finished: false
    });
  };

  CSB.RemoveSpriteAnimator = function(name) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        spriteAnimators.splice(i, 1);
        return;
      }
    }
  };

  CSB.StartSpriteAnimation = function(name) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        spriteAnimators[i].playing = true;
        spriteAnimators[i].currentFrame = 0;
        spriteAnimators[i].finished = false;
        return true;
      }
    }
    return false;
  };

  CSB.StopSpriteAnimation = function(name) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        spriteAnimators[i].playing = false;
        return;
      }
    }
  };

  CSB.IsSpriteAnimationPlaying = function(name) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        return spriteAnimators[i].playing && !spriteAnimators[i].finished;
      }
    }
    return false;
  };

  CSB.IsSpriteAnimationFinished = function(name) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        return spriteAnimators[i].finished;
      }
    }
    return false;
  };

  CSB.UpdateSpriteAnimators = function(deltaTime) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      var anim = spriteAnimators[i];
      
      if (anim.playing) {
        anim.frameTime += deltaTime;
        
        if (anim.frameTime >= (1000 / anim.frameRate)) {
          anim.frameTime = 0;
          anim.currentFrame++;
          
          if (anim.currentFrame >= anim.frameCount) {
            if (anim.loop) {
              anim.currentFrame = 0;
            } else {
              anim.currentFrame = anim.frameCount - 1;
              anim.finished = true;
              anim.playing = false;
            }
          }
        }
      }
    }
  }
  };

  CSB.DrawSpriteAnimation = function(buffer, name, x, y) {
    for (var i = 0; i < spriteAnimators.length; i++) {
      if (spriteAnimators[i].name === name) {
        var anim = spriteAnimators[i];
        CSB.DrawSprite(buffer, anim.sprite, x, y, anim.currentFrame, false);
        return;
      }
    }
  };

  CSB.ClearSpriteAnimators = function() {
    spriteAnimators = [];
  };

  var particles = [];
  var maxParticles = 100;

  CSB.AddParticle = function(x, y, vx, vy, life, color, size) {
    if (particles.length >= maxParticles) {
      particles.shift();
    }
    
    particles.push({
      x: x,
      y: y,
      vx: vx,
      vy: vy,
      life: life,
      maxLife: life,
      color: color,
      size: size
    });
  };

  CSB.UpdateParticles = function(deltaTime) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      
      p.x += p.vx * (deltaTime / 1000);
      p.y += p.vy * (deltaTime / 1000);
      p.life -= deltaTime;
      
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  };

  CSB.DrawParticles = function(buffer) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      
      var x = Math.floor(p.x);
      var y = Math.floor(p.y);
      var size = p.size;
      var color = p.color;
      
      for (var dy = 0; dy < size; dy++) {
        for (var dx = 0; dx < size; dx++) {
          CSB.DrawPixel(buffer, x + dx, y + dy, color);
        }
      }
    }
  };

  CSB.ClearParticles = function() {
    particles = [];
  };

  CSB.GetParticleCount = function() {
    return particles.length;
  };

  CSB.SetMaxParticles = function(max) {
    maxParticles = max;
    while (particles.length > maxParticles) {
      particles.shift();
    }
  };

  CSB.GetMaxParticles = function() {
    return maxParticles;
  };

  var shakeAmount = 0;
  var shakeTimer = 0;

  CSB.SetScreenShake = function(amount, duration) {
    shakeAmount = amount;
    shakeTimer = duration;
  };

  CSB.UpdateScreenShake = function(deltaTime) {
    if (shakeTimer > 0) {
      shakeTimer -= deltaTime;
      
      if (shakeTimer <= 0) {
        shakeAmount = 0;
      }
    }
  };

  CSB.GetShakeOffset = function() {
    if (shakeAmount === 0) return { x: 0, y: 0 };
    
    var x = Math.floor((Math.random() - 0.5) * shakeAmount);
    var y = Math.floor((Math.random() - 0.5) * shakeAmount);
    
    return { x: x, y: y };
  };

  var flashColor = null;
  var flashAlpha = 0;
  var flashFadeSpeed = 1;

  CSB.SetScreenFlash = function(color, alpha, fadeSpeed) {
    flashColor = color;
    flashAlpha = alpha;
    flashFadeSpeed = fadeSpeed;
  };

  CSB.UpdateScreenFlash = function(deltaTime) {
    if (flashColor !== null) {
      flashAlpha -= flashFadeSpeed * (deltaTime / 1000);
      
      if (flashAlpha <= 0) {
        flashColor = null;
        flashAlpha = 0;
      }
    }
  };

  CSB.DrawScreenFlash = function(buffer) {
    if (flashColor !== null && flashAlpha > 0) {
      CSB.FadeToColor(buffer, flashColor, flashAlpha);
    }
  };

  CSB.GetCurrentFlashColor = function() {
    return flashColor;
  };

  CSB.GetCurrentFlashAlpha = function() {
    return flashAlpha;
  };

  CSB.ClearScreenFlash = function() {
    flashColor = null;
    flashAlpha = 0;
  };

  var transitionActive = false;
  var transitionType = 0;
  var transitionProgress = 0;
  var transitionDuration = 500;
  var transitionFromBuffer = null;
  var transitionToBuffer = null;

  CSB.StartTransition = function(type, fromBuffer, toBuffer, duration) {
    transitionType = type;
    transitionFromBuffer = fromBuffer;
    transitionToBuffer = toBuffer;
    transitionDuration = duration;
    transitionProgress = 0;
    transitionActive = true;
  };

  CSB.UpdateTransition = function(deltaTime) {
    if (!transitionActive) return;
    
    transitionProgress += deltaTime;
    
    if (transitionProgress >= transitionDuration) {
      transitionActive = false;
      transitionProgress = 0;
    }
  };

  CSB.DrawTransition = function(buffer) {
    if (!transitionActive) return;
    
    var progress = Math.min(1, transitionProgress / transitionDuration);
    
    switch (transitionType) {
      case 0:
        var p = progress;
        for (var i = 0; i < 64000; i++) {
          if (transitionToBuffer && transitionFromBuffer) {
            buffer[i] = Math.floor((transitionToBuffer[i] * (1 - p) + transitionFromBuffer[i] * p)) & 0xFF;
          }
        }
        break;
      case 1:
        var width = Math.floor(320 * progress);
        for (var y = 0; y < 200; y++) {
          for (var x = 0; x < 320; x++) {
            var index = y * 320 + x;
            
            if (x < width && transitionFromBuffer) {
              buffer[index] = transitionFromBuffer[index];
            } else if (x >= width && transitionToBuffer) {
              buffer[index] = transitionToBuffer[index];
            }
          }
        }
        break;
    }
  };

  CSB.IsTransitionActive = function() {
    return transitionActive;
  };

  CSB.GetTransitionProgress = function() {
    return transitionActive ? transitionProgress / transitionDuration : 1;
  };

  CSB.CancelTransition = function() {
    transitionActive = false;
    transitionProgress = 0;
  };

  var viewOffsetX = 0;
  var viewOffsetY = 0;
  var viewWidth = 320;
  var viewHeight = 200;

  CSB.SetViewOffset = function(x, y) {
    viewOffsetX = x;
    viewOffsetY = y;
  };

  CSB.GetViewOffset = function() {
    return { x: viewOffsetX, y: viewOffsetY };
  };

  CSB.SetViewSize = function(width, height) {
    viewWidth = width;
    viewHeight = height;
  };

  CSB.GetViewSize = function() {
    return { w: viewWidth, h: viewHeight };
  };

  CSB.DrawViewToBuffer = function(srcBuffer, dstBuffer) {
    for (var y = 0; y < viewHeight; y++) {
      var srcY = y + viewOffsetY;
      var dstY = y;
      
      if (srcY < 0 || srcY >= 200) continue;
      
      for (var x = 0; x < viewWidth; x++) {
        var srcX = x + viewOffsetX;
        var dstX = x;
        
        if (srcX < 0 || srcX >= 320) continue;
        
        var srcIndex = srcY * 320 + srcX;
        var dstIndex = dstY * 320 + dstX;
        
        if (dstIndex < dstBuffer.length && srcIndex < srcBuffer.length) {
          dstBuffer[dstIndex] = srcBuffer[srcIndex];
        }
      }
    }
  };

  // Additional utility functions to complete Screen.js
  // Platform-specific screen functions from WinScreen.cpp, MacScreen.cpp, and WinScreenCE2002.cpp

  // Text scroll area detection
  CSB.IsTextScrollArea = function(x, y) {
    // Text scroll area typically at the bottom of the screen
    return (y >= 160 && y < 200 && x >= 0 && x < 320);
  };

  // Portrait bar detection
  CSB.IsPortraitBar = function(x, y) {
    // Portrait bar typically on the right side
    return (x >= 240 && x < 320 && y >= 0 && y < 160);
  };

  // Time location for display
  CSB.GetTimeLocation = function() {
    return { x: 280, y: 190 }; // Typical time display location
  };

  // Scrolling text width calculation
  CSB.ScrollingTextWidth = function() {
    return 320; // Full screen width for scrolling text
  };

  // Window Z-order management
  var windowZOrder = [];

  CSB.SortWindowListByZOrder = function() {
    windowZOrder.sort(function(a, b) {
      return a.z - b.z;
    });
  };

  CSB.SwapTextZOrder = function() {
    // Swap text window to front
    for (var i = 0; i < windowZOrder.length; i++) {
      if (windowZOrder[i].type === 'text') {
        var textWindow = windowZOrder.splice(i, 1)[0];
        windowZOrder.push(textWindow);
        break;
      }
    }
  };

  // Coordinate mapping functions
  CSB.MapCoordinate = function(a, b) {
    var x, y;
    // Map logical coordinates to screen coordinates
    x = a;
    y = b;
    return { x: x, y: y };
  };

  // Video segment management
  var videoSegments = [];
  var videoSegSrcX = [0, 0, 0, 0];
  var videoSegSrcY = [0, 0, 0, 0];
  var videoSegWidth = [0, 0, 0, 0];
  var videoSegHeight = [0, 0, 0, 0];
  var videoSegX = [0, 0, 0, 0];
  var videoSegY = [0, 0, 0, 0];
  var videoSegSize = [0, 0, 0, 0];

  CSB.SetVideoSegment = function(index, srcX, srcY, width, height, dstX, dstY, size) {
    if (index >= 0 && index < 4) {
      videoSegSrcX[index] = srcX || 0;
      videoSegSrcY[index] = srcY || 0;
      videoSegWidth[index] = width || 0;
      videoSegHeight[index] = height || 0;
      videoSegX[index] = dstX || 0;
      videoSegY[index] = dstY || 0;
      videoSegSize[index] = size || 0;
    }
  };

  CSB.GetVideoSegment = function(index) {
    if (index >= 0 && index < 4) {
      return {
        srcX: videoSegSrcX[index],
        srcY: videoSegSrcY[index],
        width: videoSegWidth[index],
        height: videoSegHeight[index],
        dstX: videoSegX[index],
        dstY: videoSegY[index],
        size: videoSegSize[index]
      };
    }
    return null;
  };

  // Bit table creation for screen operations
  var bitTables = [];

  CSB.BuildBitTables = function() {
    // Build lookup tables for bit manipulation
    for (var i = 0; i < 256; i++) {
      bitTables[i] = [];
      for (var j = 0; j < 8; j++) {
        bitTables[i][j] = (i & (1 << j)) ? 1 : 0;
      }
    }
  };

  CSB.GetBitTable = function(index) {
    return bitTables[index] || [];
  };

  // Deplane function for ST graphics bit-plane to byte-per-pixel conversion
  CSB.DePlane = function(src, count, shift, numLines) {
    var dst = [];
    var lineSize = count;
    
    for (var line = 0; line < numLines; line++) {
      var srcOffset = line * lineSize;
      for (var byte = 0; byte < lineSize; byte++) {
        var result = 0;
        for (var bit = 0; bit < 8; bit++) {
          if (src[srcOffset + byte] & (1 << bit)) {
            result |= (1 << bit);
          }
        }
        dst.push(result);
      }
    }
    
    return dst;
  };

  // Portrait modification for character portraits
  CSB.ModifyPortraits = function(width, height) {
    // Apply modifications to portrait bitmaps
    for (var i = 0; i < videoSegments.length; i++) {
      if (videoSegments[i].type === 'portrait') {
        // Apply portrait-specific modifications
        if (width) videoSegments[i].width = width;
        if (height) videoSegments[i].height = height;
      }
    }
  };

  // Picture mapping determination
  CSB.DeterminePictureMapping = function(vle) {
    // Determine mapping for video layout elements
    var mapping = {
      viewport: { x: 0, y: 0, width: 240, height: 160 },
      portraits: { x: 240, y: 0, width: 80, height: 160 },
      text: { x: 0, y: 160, width: 320, height: 40 },
      spells: { x: 240, y: 0, width: 80, height: 80 },
      weapons: { x: 240, y: 80, width: 80, height: 40 },
      moves: { x: 240, y: 120, width: 80, height: 40 }
    };
    return mapping;
  };

  // Window management
  var windows = [];

  CSB.AddWindow = function(id, type, x, y, width, height, z) {
    windows.push({
      id: id,
      type: type,
      x: x || 0,
      y: y || 0,
      width: width || 100,
      height: height || 100,
      z: z || 0,
      visible: true
    });
    CSB.SortWindowListByZOrder();
  };

  CSB.RemoveWindow = function(id) {
    windows = windows.filter(function(w) { return w.id !== id; });
    CSB.SortWindowListByZOrder();
  };

  CSB.GetWindow = function(id) {
    return windows.find(function(w) { return w.id === id; });
  };

  CSB.GetWindows = function() {
    return windows.slice(); // Return copy
  };

  CSB.SetWindowVisible = function(id, visible) {
    var window = CSB.GetWindow(id);
    if (window) {
      window.visible = visible;
    }
  };

  CSB.IsWindowVisible = function(id) {
    var window = CSB.GetWindow(id);
    return window ? window.visible : false;
  };

  // Screen capture utilities
  CSB.DumpWindow = function(filename) {
    // Dump current window state to file
    var dumpData = {
      timestamp: new Date().toISOString(),
      windows: windows,
      screenMode: currentMode,
      fullscreen: isFullscreen,
      viewOffset: { x: viewOffsetX, y: viewOffsetY },
      viewSize: { width: viewWidth, height: viewHeight }
    };
    
    if (typeof console !== 'undefined') {
      console.log('DumpWindow: ' + JSON.stringify(dumpData, null, 2));
    }
  };

  CSB.DumpImages = function() {
    // Dump current image state
    if (typeof console !== 'undefined') {
      console.log('DumpImages: Current graphics cache and image state');
    }
  };

  // Debug display functions
  CSB.DebugDisplay = function(showViewport) {
    if (typeof console !== 'undefined') {
      console.log('DebugDisplay: ' + (showViewport ? 'Viewport' : 'Full screen'));
    }
  };

  CSB.CopyViewportToScreen = function() {
    // Copy viewport data to main screen buffer
    if (typeof console !== 'undefined') {
      console.log('CopyViewportToScreen: Copying viewport to screen');
    }
  };

  // Additional screen utilities
  CSB.GetScreenBounds = function() {
    return {
      left: 0,
      top: 0,
      right: SCREEN_WIDTH,
      bottom: SCREEN_HEIGHT
    };
  };

  CSB.GetClientRect = function() {
    return {
      left: 0,
      top: 0,
      right: SCREEN_WIDTH,
      bottom: SCREEN_HEIGHT
    };
  };

  CSB.InvalidateRect = function(x, y, width, height) {
    // Mark rectangle for redraw
    if (typeof console !== 'undefined') {
      console.log('InvalidateRect: ' + x + ',' + y + ' ' + width + 'x' + height);
    }
  };

  CSB.ValidateRect = function(x, y, width, height) {
    // Validate rectangle
    if (typeof console !== 'undefined') {
      console.log('ValidateRect: ' + x + ',' + y + ' ' + width + 'x' + height);
    }
  };

  // Color utilities
  CSB.RGBToColor = function(r, g, b) {
    return ((r & 0xFF) << 16) | ((g & 0xFF) << 8) | (b & 0xFF);
  };

  CSB.ColorToRGB = function(color) {
    return {
      r: (color >> 16) & 0xFF,
      g: (color >> 8) & 0xFF,
      b: color & 0xFF
    };
  };

  CSB.GetColorComponent = function(color, component) {
    switch (component.toLowerCase()) {
      case 'r': case 'red': return (color >> 16) & 0xFF;
      case 'g': case 'green': return (color >> 8) & 0xFF;
      case 'b': case 'blue': return color & 0xFF;
      default: return 0;
    }
  };

  // Initialize bit tables on load
  CSB.BuildBitTables();

  // Final screen utility functions
  CSB.IsValidColor = function(color) {
    return typeof color === 'number' && color >= 0 && color <= 0xFFFFFF;
  };

  CSB.IsValidRect = function(rect) {
    return rect && typeof rect === 'object' &&
           typeof rect.x === 'number' && typeof rect.y === 'number' &&
           typeof rect.width === 'number' && typeof rect.height === 'number' &&
           rect.width > 0 && rect.height > 0;
  };

  CSB.IsValidPoint = function(point) {
    return point && typeof point === 'object' &&
           typeof point.x === 'number' && typeof point.y === 'number';
  };

  CSB.ContainsPoint = function(rect, point) {
    if (!CSB.IsValidRect(rect) || !CSB.IsValidPoint(point)) return false;
    return point.x >= rect.x && point.x < rect.x + rect.width &&
           point.y >= rect.y && point.y < rect.y + rect.height;
  };

  CSB.IntersectRects = function(rect1, rect2) {
    if (!CSB.IsValidRect(rect1) || !CSB.IsValidRect(rect2)) return null;
    var x = Math.max(rect1.x, rect2.x);
    var y = Math.max(rect1.y, rect2.y);
    var width = Math.min(rect1.x + rect1.width, rect2.x + rect2.width) - x;
    var height = Math.min(rect1.y + rect1.height, rect2.y + rect2.height) - y;
    if (width > 0 && height > 0) {
      return { x: x, y: y, width: width, height: height };
    }
    return null;
  };

  CSB.UnionRects = function(rect1, rect2) {
    if (!CSB.IsValidRect(rect1)) return rect2;
    if (!CSB.IsValidRect(rect2)) return rect1;
    var x = Math.min(rect1.x, rect2.x);
    var y = Math.min(rect1.y, rect2.y);
    var right = Math.max(rect1.x + rect1.width, rect2.x + rect2.width);
    var bottom = Math.max(rect1.y + rect1.height, rect2.y + rect2.height);
    return { x: x, y: y, width: right - x, height: bottom - y };
  };

  CSB.OffsetRect = function(rect, dx, dy) {
    if (!CSB.IsValidRect(rect)) return rect;
    return { x: rect.x + dx, y: rect.y + dy, width: rect.width, height: rect.height };
  };

  CSB.InflateRect = function(rect, dx, dy) {
    if (!CSB.IsValidRect(rect)) return rect;
    return { x: rect.x - dx, y: rect.y - dy, width: rect.width + 2 * dx, height: rect.height + 2 * dy };
  };

  CSB.ClipRectToScreen = function(rect) {
    var bounds = CSB.GetScreenBounds();
    return CSB.IntersectRects(rect, bounds);
  };

  CSB.ScreenToClient = function(screenX, screenY) {
    return { x: screenX, y: screenY };
  };

  CSB.ClientToScreen = function(clientX, clientY) {
    return { x: clientX, y: clientY };
  };

  CSB.GetScreenDC = function() {
    return null;
  };

  CSB.ReleaseScreenDC = function(dc) {
  };

  CSB.ScreenShot = function(filename) {
    if (!filename) filename = 'screenshot.png';
    var canvas = document.getElementById('gameCanvas');
    if (canvas && canvas.toDataURL) {
      var link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
      return true;
    }
    return false;
  };

  CSB.GetScreenPixelData = function(rect) {
    var bounds = rect || CSB.GetScreenBounds();
    var canvas = document.getElementById('gameCanvas');
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    return ctx.getImageData(bounds.x, bounds.y, bounds.width, bounds.height);
  };

  CSB.SetScreenPixelData = function(data, rect) {
    if (!data) return false;
    var bounds = rect || CSB.GetScreenBounds();
    var canvas = document.getElementById('gameCanvas');
    if (!canvas) return false;
    var ctx = canvas.getContext('2d');
    ctx.putImageData(data, bounds.x, bounds.y);
    return true;
  };

  CSB.ScreenCapture = function(rect) {
    return CSB.GetScreenPixelData(rect);
  };

  CSB.ScreenRestore = function(data, rect) {
    return CSB.SetScreenPixelData(data, rect);
  };

  CSB.GetDesktopResolution = function() {
    if (window.screen) {
      return { width: window.screen.width, height: window.screen.height };
    }
    return { width: 1920, height: 1080 };
  };

  CSB.SetDesktopResolution = function(width, height) {
    return false;
  };

  CSB.IsFullscreenSupported = function() {
    return !!(document.documentElement.requestFullscreen ||
               document.documentElement.webkitRequestFullscreen ||
               document.documentElement.mozRequestFullScreen ||
               document.documentElement.msRequestFullscreen);
  };

  CSB.EnterFullscreen = function() {
    var elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.mozRequestFullScreen) {
      elem.mozRequestFullScreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }
  };

  CSB.ExitFullscreen = function() {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  };

  CSB.IsFullscreen = function() {
    return !!(document.fullscreenElement ||
             document.webkitFullscreenElement ||
             document.mozFullScreenElement ||
             document.msFullscreenElement);
  };

  CSB.ToggleFullscreen = function() {
    if (CSB.IsFullscreen()) {
      CSB.ExitFullscreen();
    } else {
      CSB.EnterFullscreen();
    }
  };

  CSB.GetVideoSegmentCount = function() {
    return CSB.videoSegments ? CSB.videoSegments.length : 0;
  };

  CSB.GetVideoSegmentInfo = function(index) {
    if (CSB.videoSegments && index >= 0 && index < CSB.videoSegments.length) {
      return CSB.videoSegments[index];
    }
    return null;
  };

  CSB.SetVideoSegmentInfo = function(index, info) {
    if (CSB.videoSegments && index >= 0 && index < CSB.videoSegments.length) {
      CSB.videoSegments[index] = info;
      return true;
    }
    return false;
  };

  CSB.ClearVideoSegments = function() {
    CSB.videoSegments = [];
  };

  CSB.AddVideoSegment = function(info) {
    if (!CSB.videoSegments) CSB.videoSegments = [];
    CSB.videoSegments.push(info);
  };

  CSB.GetWindowCount = function() {
    return CSB.windows ? CSB.windows.length : 0;
  };

  CSB.GetWindowInfo = function(id) {
    if (!CSB.windows) return null;
    for (var i = 0; i < CSB.windows.length; i++) {
      if (CSB.windows[i].id === id) {
        return CSB.windows[i];
      }
    }
    return null;
  };

  CSB.SetWindowInfo = function(id, info) {
    if (!CSB.windows) return false;
    for (var i = 0; i < CSB.windows.length; i++) {
      if (CSB.windows[i].id === id) {
        CSB.windows[i] = info;
        return true;
      }
    }
    return false;
  };

  CSB.GetTopWindow = function() {
    if (!CSB.windows || CSB.windows.length === 0) return null;
    var topWindow = CSB.windows[0];
    for (var i = 1; i < CSB.windows.length; i++) {
      if (CSB.windows[i].z > topWindow.z) {
        topWindow = CSB.windows[i];
      }
    }
    return topWindow;
  };

  CSB.GetBottomWindow = function() {
    if (!CSB.windows || CSB.windows.length === 0) return null;
    var bottomWindow = CSB.windows[0];
    for (var i = 1; i < CSB.windows.length; i++) {
      if (CSB.windows[i].z < bottomWindow.z) {
        bottomWindow = CSB.windows[i];
      }
    }
    return bottomWindow;
  };

  CSB.GetWindowsByType = function(type) {
    if (!CSB.windows) return [];
    var result = [];
    for (var i = 0; i < CSB.windows.length; i++) {
      if (CSB.windows[i].type === type) {
        result.push(CSB.windows[i]);
      }
    }
    return result;
  };

  CSB.ClearWindows = function() {
    CSB.windows = [];
  };

})();

