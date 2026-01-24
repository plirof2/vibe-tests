// Code13ea4.cpp - Reincarnation function
// TAG013ea4
// ES5 Conversion Complete

var CSB = CSB || {};

// Stub functions for dependencies
function STHideCursor(handle) {
  if (!CSB.d) return;
  CSB.d.CursorVisible[handle] = false;
  if (typeof CSB.STUpdateCursor === 'function') {
    CSB.STUpdateCursor();
  }
}

function STShowCursor(handle) {
  if (!CSB.d) return;
  CSB.d.CursorVisible[handle] = true;
  if (typeof CSB.STUpdateCursor === 'function') {
    CSB.STUpdateCursor();
  }
}

function MarkViewportUpdated(value) {
  if (!CSB.d) return;
  if (value === 2) {
    CSB.d.Word11740 = CSB.d.DynamicPaletteSwitching;
  } else {
    CSB.d.Word11740 = value;
  }
  CSB.d.ViewportUpdated = 1;
  if (typeof RenderViewportToScreen === 'function') {
    RenderViewportToScreen();
  }
  if (typeof vblInterrupt === 'function') {
    vblInterrupt();
  }
}

function SetCursorShape(shape) {
  if (!CSB.d) return;
  if (typeof STHideCursor === 'function') {
    STHideCursor();
  }
  CSB.d.Word23146 = 0;
  var d0 = (shape === 1) ? 1 : 0;
  CSB.d.CursorShape = d0;
  CSB.d.NewCursorShape = 1;
  if (typeof STShowCursor === 'function') {
    STShowCursor();
  }
}

function BLT2Viewport(src, rect, x, y) {
  if (!CSB.d) return;
  CSB.d.UseByteCoordinates = 0;
  if (typeof CSB.TAG0088b2 === 'function') {
    CSB.TAG0088b2(src, CSB.d.pViewportBMP, rect, 0, 0, x, 112, -1);
  }
}

function TextToViewport(x, y, color, text, unknown) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) return;
  var textStr = text;
  if (typeof text !== 'string') {
    textStr = String.fromCharCode(text);
  }
  if (typeof CSB.TextOut_OneLine === 'function') {
    CSB.TextOut_OneLine(CSB.d.LogicalScreenBase, 160, x, y, color, 12, textStr, 999, unknown);
  }
}

function wvbl(_) {
  if (typeof vblInterrupt === 'function') {
    vblInterrupt();
  }
}

function IsPlayFileOpen() {
  if (CSB.d && CSB.d.PlayFileOpen !== undefined) {
    return CSB.d.PlayFileOpen;
  }
  return false;
}

function PlayFile_Play(mq) {
  if (CSB.d && typeof CSB.PlayFile_Play === 'function') {
    return CSB.PlayFile_Play(mq);
  }
  return 0;
}

function RecordFile_Record(mq) {
  if (CSB.d && typeof CSB.RecordFile_Record === 'function') {
    CSB.RecordFile_Record(mq);
  }
}

function WAITFORMESSAGE(_) {
  if (typeof waitForMessage === 'function') {
    waitForMessage();
  }
}

function mouseQueueIsEmpty() {
  if (CSB.d && CSB.d.MouseQStart !== undefined && CSB.d.MouseQEnd !== undefined) {
    return CSB.d.MouseQStart === CSB.d.MouseQEnd;
  }
  return true;
}

function FillRectangle(base, rect, color, width) {
  if (!base || !rect) return;
  
  var x1, x2, y1, y2;
  if (CSB.d && CSB.d.UseByteCoordinates !== 0) {
    x1 = rect.b ? rect.b.x1 : rect.x1;
    x2 = rect.b ? rect.b.x2 : rect.x2;
    y1 = rect.b ? rect.b.y1 : rect.y1;
    y2 = rect.b ? rect.b.y2 : rect.y2;
  } else {
    x1 = rect.w ? rect.w.x1 : rect.x1;
    x2 = rect.w ? rect.w.x2 : rect.x2;
    y1 = rect.w ? rect.w.y1 : rect.y1;
    y2 = rect.w ? rect.w.y2 : rect.y2;
  }
  
  var height = y2 - y1;
  var destWidth = width || (x2 - x1);
  
  // Simple fill implementation
  for (var y = y1; y < y2; y++) {
    for (var x = x1; x < x2; x++) {
      var offset = y * destWidth + x;
      if (base instanceof Uint8Array) {
        base[offset] = color;
      } else if (base && typeof base[offset] !== 'undefined') {
        base[offset] = color;
      }
    }
  }
}

function TextOut_OneLine(base, width, x, y, color, text, unknown1, unknown2) {
  if (typeof CSB.TextOut_OneLine === 'function') {
    return CSB.TextOut_OneLine(base, width, x, y, color, text, unknown1, unknown2);
  }
  return 0;
}

function UI_CONSTAT() {
  if (CSB.d && CSB.d.UI_CONSTAT !== undefined) {
    return CSB.d.UI_CONSTAT;
  }
  return 0;
}

function UI_DIRECT_CONIN() {
  if (CSB.d && CSB.d.UI_DIRECT_CONIN !== undefined) {
    return CSB.d.UI_DIRECT_CONIN;
  }
  return 0;
}

// Global variables
var keyboardMode = 0;

//   TAG013ea4
function ReIncarnate(pChar) {
  keyboardMode = 2;

  // Draw background
  var rect_12 = { w: { x1: 3, x2: 170 }, y1: 3, y2: 8 };
  FillRectangle(CSB.d.pViewportBMP, rect_12, 12, 112);

  BLT2Viewport(GetBasicGraphicAddress(27), { x1: 72, y1: 4, x2: 144, y2: 92 }, 72, 4);

  TextToViewport(177, 58, 12, pChar.name, false);
  TextToViewport(105, 76, 12, pChar.title, false);

  STHideCursor(12);
  MarkViewportUpdated(0);
  SetCursorShape(0); // Arrow
  STShowCursor(12);

  var D7W = pChar.name.length;
  var D6W = 1;
  var A2 = pChar.name;
  var w_2 = 177 + 6 * pChar.name.length;
  var w_4 = 91;

  for (;;) {
    var D0B = D6W === 2 ? 1 : 0;
    if (D0B !== 0) {
      D0B = D7W === 19 ? 1 : 0;
    }
    var D4W = D0W & 1;
    if (D4W === 0) {
      STHideCursor(13);
      TextOut_OneLine(CSB.d.LogicalScreenBase, 160, w_2, w_4, 9, 12, "Highlight", 999, false);
      STShowCursor(13);
    }

    while (IsPlayFileOpen() || UI_CONSTAT() === 0) {
      if (IsPlayFileOpen()) {
        var MQ = { num: 0x4444, x: 0, y: 0xffff };
        PlayFile_Play(MQ);
        if (MQ.x !== 0) {
          w_2 = MQ.x;
          break;
        }
        RecordFile_Record(MQ);
        keyboardMode = 1;
        return;
      }
      WAITFORMESSAGE();

      if (!mouseQueueIsEmpty()) {
        var w_14 = CSB.d.MouseQueue[CSB.d.MouseQStart].x;
        var w_16 = CSB.d.MouseQueue[CSB.d.MouseQStart].y;
        CSB.d.MouseQStart = (CSB.d.MouseQStart + 1) % MOUSEQLEN;

        var unClick = CSB.d.MouseQueue[CSB.d.MouseQStart].num === 0x0add;
        if (unClick) continue;

        // Check for OK button
        if (D6W === 2 && w_14 >= 197 && w_14 <= 215 && w_16 >= 147 && w_16 <= 155) {
          var w_22 = D7W;
          var b_30 = pChar.name.slice(0);

          D7W = pChar.name.length;
          while (pChar.name[--D7W] === ' ') {
            pChar.name[D7W] = 0;
          }

          for (var i = 0; i < CSB.d.NumCharacter - 1; i++) {
            if (CSB.d.hero[i].name === pChar.name) return;
          }

          var MQ = { num: 0x4444, x: 0, y: 0xffff };
          RecordFile_Record(MQ);
          keyboardMode = 1;
          return;
        }

        // Check for Backspace button
        if (w_14 >= 107 && w_14 <= 175 && w_16 >= 147 && w_16 <= 155) {
          w_2 = 8;
          break;
        }

        // Check for letter keys
        if (w_14 >= 107 && w_14 <= 215 && w_16 >= 116 && w_16 <= 144) {
          var D0W = ((w_14 + 4) % 10);
          var w_40 = 11 * ((w_16 - 116) / 10);
          var D5W = w_40 + 'A'.charCodeAt(0);
          D5W = D5W + (w_14 - 107) / 10;

          if (D5W === 86 || D5W === 97) {
            D5W = 13;
            break;
          }

          if (D5W >= 87) D5W--;

          if (D5W > 90) {
            var D0W = D5W - 90;
            D5W = CSB.d.SpecialChars[D0W - 1];
          }
          break;
        }
      }
    }

    if (!IsPlayFileOpen()) {
      var D0W = UI_CONSTAT();
      if (D0W !== 0) {
        w_2 = UI_DIRECT_CONIN();
      }
    }

    var MQ = { num: 0x4444, x: w_2, y: 0xffff };
    RecordFile_Record(MQ);

    if (D5W >= 'a'.charCodeAt(0) && D5W <= 'z'.charCodeAt(0)) {
      D5W -= 32; // Convert to uppercase
    }

    if ((D5W >= 'A'.charCodeAt(0) && D5W <= 'Z'.charCodeAt(0)) ||
        D5W === '.'.charCodeAt(0) ||
        D5W === 44 ||
        D5W === 59 ||
        D5W === 58 ||
        D5W === ' '.charCodeAt(0)) {
      if (D5W === ' '.charCodeAt(0)) {
        if (D7W === 0) continue;
      }
      if (D4W !== 0) continue;

      CSB.d.Byte1416[0] = D5W;
      STHideCursor(14);
      TextOut_OneLine(CSB.d.LogicalScreenBase, 160, w_2, w_4, 13, 12, CSB.d.Byte1414, 999, false);
      STShowCursor(14);

      A2[D7W++] = D5W;
      A2[D7W] = 0;
      w_2 += 6;
      if (D6W !== 1) continue;
      if (D7W !== 7) continue;

      // Switch to title editing
      D6W = 2;
      A2 = pChar.title;
      w_2 = 105 + 6 * pChar.title.length;
      w_4 = 109;
      D7W = pChar.title.length;
      continue;
    } else {
      if (D5W !== 13) {
        // goto tag0142de (fall through to backspace handling)
      } else {
        if (D6W !== 1) continue;
        if (D7W <= 0) continue;

        STHideCursor(15);
        TextOut_OneLine(CSB.d.LogicalScreenBase, 160, w_2 + 6 * pChar.title.length, w_4, 13, 12, CSB.d.Byte1414, 999, false);
        STShowCursor(15);

        // tag0142c2: location
        D6W = 2;
        A2 = pChar.title;
        w_2 = 105 + 6 * pChar.title.length;
        w_4 = 109;
        D7W = pChar.title.length;
        continue;
      }
    }

    // tag0142de: location
    if (D5W !== 8) continue;

    if (D6W === 1 && D7W === 0) continue;

    if (D4W === 0) {
      STHideCursor(16);
      TextOut_OneLine(CSB.d.LogicalScreenBase, 160, w_2, w_4, 13, 12, CSB.d.Byte1414, 999, false);
      STShowCursor(16);
    }

    if (D7W === 0) {
      A2 = pChar.name;
      var D0W = A2.length;
      D7W = D0W - 1;
      D6W = 1;
      w_2 = 177 + 6 * D7W;
      w_4 = 91;
    } else {
      D7W--;
      w_2 -= 6;
    }

    A2[D7W] = 0;
  }
}

// Export to CSB namespace
CSB.ReIncarnate = ReIncarnate;
CSB.keyboardMode = keyboardMode;
