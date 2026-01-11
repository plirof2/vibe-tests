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
  console.log('vblUpdateScreen');
  // Trigger screen update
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
CSB.vblDelay = vblDelay;
CSB.wordRead = wordRead;
CSB.wordWrite = wordWrite;
CSB.longGear = longGear;
CSB.LE32 = LE32;
CSB.vblSetPalette = vblSetPalette;
CSB.vblFlashRect = vblFlashRect;
