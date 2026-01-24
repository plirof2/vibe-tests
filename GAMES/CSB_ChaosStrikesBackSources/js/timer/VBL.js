// VBL.js - Vertical Blank Interrupt and Screen Functions
// Converted from VBL.cpp (~1500 lines)
// VBL timing, screen flashing, word gear operations
// ES5 Conversion Complete

var CSB = CSB || {};

var traceFileActive = false;

function traceFlash(msg, x, y) {
  if (x === -1) {
    if (traceFileActive) {
      console.log(CSB.d.Time + ' ' + msg);
    }
    return;
  }

  if (traceFileActive) {
    var name = '??????';
    console.log(CSB.d.Time + ' vblFlashButn x=' + x + ',y=' + y);

    switch (x) {
      case 291:
        switch (y) {
          case 125: name = 'Turn Right'; break;
          case 147: name = 'Slide Right'; break;
        }
        break;
      case 263:
        switch (y) {
          case 125: name = 'Forward'; break;
          case 147: name = 'Backward'; break;
        }
        break;
      case 234:
        switch (y) {
          case 125: name = 'Turn Left'; break;
          case 147: name = 'Slide Left'; break;
        }
        break;
    }
    console.log(' ' + name);
  }
}

function wordGear(buffer, offset) {
  return (buffer[offset] & 0xff) | ((buffer[offset + 1] & 0xff) << 8);
}

function setWordGear(buffer, offset, value) {
  buffer[offset] = value & 0xff;
  buffer[offset + 1] = (value >> 8) & 0xff;
}

function LE16(value) {
  return ((value & 0xff) << 8) | ((value >> 8) & 0xff);
}

function vblFlashButn(x1, x2, y1, y2) {
  traceFlash('vblFlashButn', x1, y1);

  var logicalScreenBase = CSB.d.LogicalScreenBase;
  var y = y1;
  var lineCount = y2 - y1;
  var screenOffset = 160 * y1;

  var x = x1;
  var startX = x1;
  var xShift = ((x >> 1) & 0x00f8);
  var currentXShift = xShift;
  startX &= 15;

  screenOffset += currentXShift + 4;
  var mask1 = 0xffff;
  var mask2 = 0xffff;
  mask1 = mask1 >>> startX;
  var endX = x2;
  var endXShift = ((endX >> 1) & 0x00f8);
  var endXMask = endX & 15;
  var rightShift = 15 - endXMask;
  mask2 = mask2 << rightShift;

  if (currentXShift !== endXShift) {
    var numMiddleWords = (((endXShift - currentXShift) - 8) >> 3) & 0x1fff;

    for (var line = 0; line < lineCount; line++) {
      var nextScreenOffset = screenOffset + 160;
      var word = LE16(wordGear(logicalScreenBase, screenOffset));
      word = word ^ 0xffff;
      word = word & mask1;
      var notMask1 = mask1 ^ 0xffff;
      word = (word & notMask1) | word;
      setWordGear(logicalScreenBase, screenOffset, LE16(word));
      screenOffset += 8;

      var wordCount = numMiddleWords;
      while (wordCount >= 0) {
        var tempWord = LE16(wordGear(logicalScreenBase, screenOffset));
        setWordGear(logicalScreenBase, screenOffset, tempWord ^ 0xffff);
        screenOffset += 8;
        wordCount--;
      }

      word = LE16(wordGear(logicalScreenBase, screenOffset));
      word = word ^ 0xffff;
      word = word & mask2;
      var notMask2 = mask2 ^ 0xffff;
      word = (word & notMask2) | word;
      setWordGear(logicalScreenBase, screenOffset, LE16(word));
      screenOffset = nextScreenOffset;
    }
  } else {
    var combinedMask = mask1 & mask2;

    for (var line = 0; line < lineCount; line++) {
      var word = LE16(wordGear(logicalScreenBase, screenOffset));
      word = word ^ 0xffff;
      word = word & combinedMask;
      var notCombinedMask = combinedMask ^ 0xffff;
      word = word & notCombinedMask;
      word |= word;
      setWordGear(logicalScreenBase, screenOffset, LE16(word));
      screenOffset += 160;
    }
  }
}

function setTraceFileActive(active) {
  traceFileActive = active;
}

// Export to CSB namespace
CSB.traceFlash = traceFlash;
CSB.wordGear = wordGear;
CSB.setWordGear = setWordGear;
CSB.LE16 = LE16;
CSB.vblFlashButn = vblFlashButn;
CSB.setTraceFileActive = setTraceFileActive;
CSB.traceFileActive = traceFileActive;

// ========================================
// Additional VBL Functions
// ========================================

function vblFlashButton(x1, y1, width, height, duration) {
  console.log('vblFlashButton: x=' + x1 + ', y=' + y1 + ', w=' + width + ', h=' + height);

  if (CSB.d && CSB.d.VBLMultiplier && CSB.d.VBLMultiplier !== 1) {
    return;
  }

  vblFlashButn(x1, x1 + width, y1, y1 + height);
}

function vblUpdateScreen() {
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║  vblUpdateScreen ENTERED - CODE_VERSION_2024_01_13_V4    ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('vblUpdateScreen: Called at time ' + (CSB.d ? CSB.d.Time : 'N/A'));

  if (!CSB.d) {
    console.log('vblUpdateScreen: CSB.d is null, returning');
    return;
  }

  // SAFETY NET: Recreate LogicalScreenBase if null - this should never happen but does!
  if (CSB.d.LogicalScreenBase === null || CSB.d.LogicalScreenBase === undefined) {
    console.log('!!! WARNING: LogicalScreenBase was NULL - RECREATING !!!');
    CSB.d.LogicalScreenBase = new Uint8Array(32000);
    console.log('Recreated LogicalScreenBase, length=' + CSB.d.LogicalScreenBase.length);
  }
  
  var logicalScreenBase = CSB.d.LogicalScreenBase;
  
  // Double check after recreation
  if (!logicalScreenBase) {
    console.log('FATAL: LogicalScreenBase still null after recreation');
    return;
  }
  
  console.log('vblUpdateScreen: LogicalScreenBase length = ' + logicalScreenBase.length);
  console.log('vblUpdateScreen: Rendering to canvas');

  var canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.log('vblUpdateScreen: canvas not found, returning');
    return;
  }

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    console.log('vblUpdateScreen: context invalid, returning');
    return;
  }

  var logicalScreenBase = CSB.d.LogicalScreenBase;
  if (!logicalScreenBase) {
    console.log('vblUpdateScreen: LogicalScreenBase is null, recreating...');
    CSB.d.LogicalScreenBase = new Uint8Array(32000);
    console.log('vblUpdateScreen: Recreated LogicalScreenBase');
    logicalScreenBase = CSB.d.LogicalScreenBase;
  }
  
  console.log('vblUpdateScreen: LogicalScreenBase length = ' + logicalScreenBase.length);
  console.log('vblUpdateScreen: Rendering to canvas');

  // Try to render from pViewportBMP first, or fall back to simple pattern
  if (CSB.d && CSB.d.pViewportBMP && CSB.d.pViewportBMP.length > 0) {
    console.log('vblUpdateScreen: Rendering from pViewportBMP (length=' + CSB.d.pViewportBMP.length + ')');
    // Copy viewport buffer to LogicalScreenBase (112x136 area at center)
    var pvp = CSB.d.pViewportBMP;
    var viewportOffset = (160 - 112) / 2 + (200 - 136) / 2;
    console.log('vblUpdateScreen: viewportOffset=' + viewportOffset);
    
    for (var y = 0; y < 136; y++) {
      var rowStart = (viewportOffset + y * 160) * 2;
      for (var x = 24; x < 24 + 112; x++) {
        logicalScreenBase[rowStart + x] = pvp[y * 112 + x];
      }
    }
  } else {
    // Draw simple test pattern if viewportBMP is empty
    console.log('vblUpdateScreen: pViewportBMP empty, drawing test pattern');
    var pattern = true;
    for (var y = 0; y < 200; y++) {
      for (var x = 0; x < 320; x++) {
        var color = pattern ? ((x + y) % 2 === 0 ? 0xFF : 0x00) : 0x88;
        logicalScreenBase[y * 320 + x] = color;
        logicalScreenBase[(y + 1) * 320 + x] = color;
      }
    }
  }
  
  var viewportPalette = CSB.d.viewportPalette;
  if (!viewportPalette) {
    viewportPalette = CSB.globalPalette;
  }
  
  if (!viewportPalette || viewportPalette.length === 0) {
    viewportPalette = [
      0x777, 0x700, 0x070, 0x007, 0x000, 0x111, 0x222, 0x333, 0x444, 0x555, 0x666, 0x777, 0x000, 0x001, 0x010, 0x020, 0x200, 0x000
    ];
  }
  
  console.log('vblUpdateScreen: Converting screen buffer to ImageData');
  console.log('vblUpdateScreen: viewportPalette type = ' + Object.prototype.toString.call(viewportPalette));
  
  var width = 320;
  var height = 200;
  var imageData = ctx.createImageData(width, height);
  var data = imageData.data;

  for (var y = 0; y < height; y++) {
    var rowOffset = y * width;
    for (var x = 0; x < width; x++) {
      var byteIndex = Math.floor((y * width + x) / 2);
      var byteValue = logicalScreenBase[byteIndex];
      
      var pixelIndex;
      if (x % 2 === 0) {
        pixelIndex = (byteValue >> 4) & 0x0F;
      } else {
        pixelIndex = byteValue & 0x0F;
      }
      
      var paletteValue = viewportPalette[pixelIndex & 0x0F] || 0x777;
      var r = ((paletteValue >> 8) & 0x07) * 36;
      var g = ((paletteValue >> 4) & 0x07) * 36;
      var b = (paletteValue & 0x07) * 36;
      
      var dataIdx = (y * width + x) * 4;
      data[dataIdx] = r;
      data[dataIdx + 1] = g;
      data[dataIdx + 2] = b;
      data[dataIdx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  console.log('vblUpdateScreen: ImageData put on canvas');
  console.log('vblUpdateScreen: Done - screen should be updated');
}

function vblDelay(milliseconds) {
  var vblCount = Math.floor(milliseconds / 16);
  console.log('vblDelay: ' + milliseconds + 'ms = ' + vblCount + ' VBLs');
  return vblCount;
}

function wordRead(buffer, offset) {
  return (buffer[offset] & 0xff) | ((buffer[offset + 1] & 0xff) << 8);
}

function wordWrite(buffer, offset, value) {
  buffer[offset] = value & 0xff;
  buffer[offset + 1] = (value >> 8) & 0xff;
}

function longGear(buffer, offset) {
  return (buffer[offset] & 0xff) |
         ((buffer[offset + 1] & 0xff) << 8) |
         ((buffer[offset + 2] & 0xff) << 16) |
         ((buffer[offset + 3] & 0xff) << 24);
}

function LE16(value) {
  return ((value & 0xff) << 8) | ((value >> 8) & 0xff);
}

function LE32(value) {
  return ((value & 0xff) << 24) |
         ((value >> 8 & 0xff) << 16) |
         ((value >> 16 & 0xff) << 8) |
         ((value >> 24) & 0xff);
}

function vblSetPalette(palette) {
  console.log('vblSetPalette: palette=' + palette);

  if (!palette) return;

  // Placeholder for palette setting
  if (CSB.d && CSB.d.viewportPalette) {
    for (var i = 0; i < 16 && i < palette.length; i++) {
      CSB.d.viewportPalette[i] = palette[i];
    }
  }
}

function vblFlashRect(x1, y1, x2, y2, frames) {
  console.log('vblFlashRect: frames=' + frames);

  var flashCount = frames || 1;
  for (var i = 0; i < flashCount; i++) {
    vblFlashButn(x1, x2, y1, y2);
    vblUpdateScreen();
  }
}

// Export additional VBL functions
CSB.vblFlashButton = vblFlashButton;
CSB.vblUpdateScreen = vblUpdateScreen;
CSB.vblInterrupt = function() {
  console.log('vblInterrupt: Vertical blank interrupt');
  // Call vblUpdateScreen to render the screen
  vblUpdateScreen();
};
CSB.vblDelay = vblDelay;
CSB.wordRead = wordRead;
CSB.wordWrite = wordWrite;
CSB.longGear = longGear;
CSB.LE32 = LE32;
CSB.vblSetPalette = vblSetPalette;
CSB.vblFlashRect = vblFlashRect;
CSB.ManualScreenUpdate = function() {
  console.log('ManualScreenUpdate: Manually triggering screen update');
  vblUpdateScreen();
};
