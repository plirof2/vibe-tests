// Menu.js - Menu System and Text Rendering
// Converted from Menu.cpp (~480 lines)
// Menu dialogs, button drawing, text functions
// ES5 Complete

var CSB = CSB || {};

// ========================================
// Screen Blitting Functions
// ========================================

CSB.BLT2Viewport = function(P1, rectPos, P3, P4) {
  CSB.d.UseByteCoordinates = 0;
  CSB.TAG0088b2(P1, CSB.d.pViewportBMP, rectPos, 0, 0, P3, 112, P4);
};

// ========================================
// Text Rendering Functions
// ========================================

CSB.CenteredText = function(dest, text, x, y) {
  var textLen;

  if (text === null) return;
  text = CSB.TranslateLanguage(text);
  textLen = text.length;
  x = x - (textLen * 3);
  CSB.TextOut_OneLine(dest, 112, x, y, 9, 5, text, 999, false);
};

CSB.LeftText = function(dest, text, x, y, color) {
  if (text === null) return;
  text = CSB.TranslateLanguage(text);
  if (color === undefined) color = 9;
  CSB.TextOut_OneLine(dest, 112, x, y, color, 5, text, 999, false);
};

CSB.RightText = function(dest, text, x, y, color) {
  var textLen;
  if (text === null) return;
  text = CSB.TranslateLanguage(text);
  if (color === undefined) color = 9;
  textLen = text.length;
  x = x - (textLen * 6);
  CSB.TextOut_OneLine(dest, 112, x, y, color, 5, text, 999, false);
};

CSB.MultilineText = function(dest, text, x, y, color, lineSpacing) {
  var lines;
  var i;
  if (text === null) return;
  text = CSB.TranslateLanguage(text);
  if (color === undefined) color = 9;
  if (lineSpacing === undefined) lineSpacing = 8;
  lines = text.split('\n');
  for (i = 0; i < lines.length; i++) {
    CSB.TextOut_OneLine(dest, 112, x, y + i * lineSpacing, color, 5, lines[i], 999, false);
  }
};

CSB.SplitLongLine = function(text, firstLine, secondLine) {
  var lineLen;
  var i;
  
  lineLen = text.length;
  if (lineLen < 30) {
    return 0;
  }
  
  CSB.strcpy(firstLine, text);
  i = Math.floor(lineLen / 2);
  while (firstLine[i] !== ' ' && i < lineLen) {
    i++;
  }
  
  firstLine[i] = '\0';
  CSB.strcpy(secondLine, firstLine + i + 1);
  return 1;
};

// ========================================
// Menu System
// ========================================

// ========================================
// Menu State Management
// ========================================

CSB.GetMenuSelection = function() {
  return CSB.d.Word11764 || 0;
};

CSB.SetMenuSelection = function(selection) {
  CSB.d.Word11764 = selection;
};

CSB.IsMenuActive = function() {
  return CSB.d.PrimaryButtonList !== null;
};

CSB.ClearMenu = function() {
  CSB.d.PrimaryButtonList = null;
  CSB.d.SecondaryButtonList = null;
  CSB.d.Word11764 = 0;
};

CSB.WaitForMenuSelect = function(numButton, buttonSet, p3, p4) {
  var LOCAL_12;
  var LOCAL_16;
  var saveSecondaryButtonList;
  var savePrimaryButtonList;
  var pButnA0;
  
  // Save current state
  savePrimaryButtonList = CSB.d.PrimaryButtonList;
  saveSecondaryButtonList = CSB.d.SecondaryButtonList;
  LOCAL_12 = CSB.d.pKeyXlate2;
  LOCAL_16 = CSB.d.pKeyXlate1;
  
  CSB.d.pKeyXlate1 = null;
  CSB.d.pKeyXlate2 = null;
  CSB.d.SecondaryButtonList = null;
  pButnA0 = CSB.d.pButn18970[buttonSet][numButton - 1];
  
  CSB.d.PrimaryButtonList = pButnA0;
  CSB.d.Word11764 = 99;
  
  // Wait for button selection
  while (true) {
    CSB.HandleMouseEvents(0, 0);
    
    if (CSB.DiskMenuNeeded) {
      CSB.DisplayDiskMenu(0);
    }
    
    CSB.wvbl(0);
    
    if (CSB.d.Word11764 === 99) {
      if (numButton === 1) {
        var D0W = CSB.UI_CONSTAT();
        if (D0W !== 0) {
          D0W = CSB.UI_DIRECT_CONIN();
          if (D0W === 13) {
            CSB.d.Word11764 = 1;
          }
        }
      }
    }
  }
  
  CSB.d.UseByteCoordinates = 0;
  
  // Calculate button rectangle
  var rect34 = {
    x1: CSB.d.PrimaryButtonList[CSB.d.Word11764 - 1].xMin - 3,
    x2: CSB.d.PrimaryButtonList[CSB.d.Word11764 - 1].xMax + 3,
    y1: CSB.d.PrimaryButtonList[CSB.d.Word11764 - 1].yMin - 3,
    y2: CSB.d.PrimaryButtonList[CSB.d.Word11764 - 1].yMax + 4
  };
  
  CSB.STHideCursor(0x41);
  CSB.d.Word11684 = 1;
  
  var rect26 = {
    x1: 0,
    y1: 0,
    x2: 0,
    y2: rect34.y2 - rect34.y1 + 3
  };
  
  rect26.x2 = rect34.x2 - rect34.x1 + 3;
  
  CSB.TAG0088b2(CSB.d.LogicalScreenBase, CSB.d.pViewportBMP, rect26, rect34.x1, rect34.y1, 160, 160, -1);
  
  CSB.wvbl(0);
  
  rect26 = {
    x1: rect34.x1,
    y1: rect34.y1,
    x2: rect34.x2,
    y2: rect34.y1
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 5, 160);
  
  rect26 = {
    x1: rect34.x1,
    y1: rect34.y1 - 1,
    x2: rect34.x2,
    y2: rect34.y2 - 1
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 0, 160);
  
  rect26 = {
    x1: rect34.x1,
    y1: rect34.y1,
    x2: rect34.x1 - 2,
    y2: rect34.y2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 0, 160);
  
  rect26 = {
    x1: rect34.x1 + 1,
    y1: rect34.y1,
    x2: rect34.x1 + 1,
    y2: rect34.y2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 5, 160);
  
  CSB.VBLDelay(0, 5);
  
  rect26 = {
    x1: rect34.x1,
    y1: rect34.y1 + 1,
    x2: rect34.x2 - 2,
    y2: rect34.y1 + 1
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 5, 160);
  
  rect26 = {
    x1: rect34.x1,
    y1: rect34.y2,
    x2: rect34.x2,
    y2: rect34.y2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 0, 160);
  
  rect26 = {
    x1: rect34.x2 - 1,
    y1: rect34.y1,
    x2: rect34.x2,
    y2: rect34.y2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 0, 160);
  
  rect26.y2 -= 2;
  
  rect26 = {
    x1: rect34.x1 + 1,
    y1: rect34.y2,
    x2: rect34.x1 + 1,
    y2: rect34.y2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 0, 160);
  
  rect26.y2 += 2;
  
  rect26 = {
    x1: rect34.x2,
    y1: rect34.y2,
    x2: rect34.x2 + 3,
    y2: rect34.y2 + 2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 13, 160);
  
  rect26.x2 += 3;
  
  rect26 = {
    x1: rect34.x2,
    y1: rect34.y1,
    x2: rect34.x2 + 3,
    y2: rect34.y2 + 2
  };
  
  CSB.FillRectangle(CSB.d.LogicalScreenBase, rect26, 13, 160);
  
  CSB.VBLDelay(0, 5);
  
  rect34.x2 += 3;
  rect34.y2 += 3;
  
  CSB.TAG0088b2(CSB.d.pViewportBMP, CSB.d.LogicalScreenBase, rect34, 0, 0, 160, 160, -1);
  
  CSB.STShowCursor(0x41);
  
  // Restore state
  CSB.d.PrimaryButtonList = savePrimaryButtonList;
  CSB.d.SecondaryButtonList = saveSecondaryButtonList;
  CSB.d.pKeyXlate2 = LOCAL_12;
  CSB.d.pKeyXlate1 = LOCAL_16;
  
  CSB.DiscardAllInput();
  
  return CSB.d.Word11764;
};

CSB.DoMenu = function(title1, title2, opt1, opt2, opt3, opt4, showControls, clearOldScreen, fadeOldScreen) {
  var LOCAL_112;
  var rectpos;
  var LOCAL_100 = "";
  var LOCAL_50 = "";
  var D4W;
  var D0W, D1W, D5W, D6W;

  CSB.setscreen(CSB.d.LogicalScreenBase, CSB.d.LogicalScreenBase, 0);
  CSB.ExpandGraphic(CSB.d.compressedGraphic0, CSB.d.pViewportBMP, 0, 0);
  
  CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, 0xc0, 7, 2, 1, 'V2.0', 999, false);
  
  D4W = 1;
  if (opt2 !== null) D4W++;
  if (opt3 !== null) D4W++;
  if (opt4 !== null) D4W++;
  
  if (fadeOldScreen !== 0) {
    CSB.FadeToPalette(0, CSB.d.Palette11914);
  }
  
  if (clearOldScreen !== 0) {
    CSB.ClearMemory(CSB.d.LogicalScreenBase, 32000);
  }
  
  CSB.d.UseByteCoordinates = 0;
  
  if (D4W === 1) {
    LOCAL_112 = CSB.allocateMemory(8400, 0);
    CSB.TAG0088b2(CSB.d.pViewportBMP, LOCAL_112, CSB.d.Byte18576, 0, 14, 112, 112, -1);
    CSB.BLT2Viewport(LOCAL_112, CSB.d.Byte18584, 112, -1);
    CSB.FreeTempMemory(8400);
    CSB.CenteredText(CSB.d.pViewportBMP, opt1, 112, 114);
  } else if (D4W === 2) {
    CSB.TAG0088b2(CSB.d.pViewportBMP, CSB.d.pViewportBMP, CSB.d.Byte18592, 102, 52, 112, 112, -1);
    CSB.CenteredText(CSB.d.pViewportBMP, opt1, 112, 77);
    CSB.CenteredText(CSB.d.pViewportBMP, opt2, 112, 114);
  } else if (D4W === 3) {
    CSB.CenteredText(CSB.d.pViewportBMP, opt1, 112, 77);
    CSB.CenteredText(CSB.d.pViewportBMP, opt2, 59, 114);
    CSB.CenteredText(CSB.d.pViewportBMP, opt3, 166, 114);
  } else if (D4W === 4) {
    CSB.TAG0088b2(CSB.d.pViewportBMP, CSB.d.pViewportBMP, CSB.d.Byte18600, 102, 99, 112, 112, -1);
    CSB.CenteredText(CSB.d.pViewportBMP, opt1, 59, 77);
    CSB.CenteredText(CSB.d.pViewportBMP, opt2, 166, 77);
    CSB.CenteredText(CSB.d.pViewportBMP, opt3, 59, 114);
    CSB.CenteredText(CSB.d.pViewportBMP, opt4, 166, 114);
  }
  
  D5W = 29;
  
  if (title1 !== null) {
    D0W = CSB.SplitLongLine(CSB.TranslateLanguage(title1), LOCAL_50, LOCAL_100);
    if (D0W !== 0) {
      D5W = 21;
      D0W = LOCAL_50.length;
      D1W = 3 * D0W;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 11, 5, LOCAL_50, 999, false);
      D5W += 8;
      D0W = LOCAL_100.length;
      D1W = 3 * D0W;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 11, 5, LOCAL_100, 999, false);
      D5W += 8;
    } else {
      D0W = CSB.TranslateLanguage(title1).length;
      D1W = D0W * 3;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 11, 5, CSB.TranslateLanguage(title1), 999, false);
      D5W += 8;
    }
  }
  
  if (title2 !== null) {
    D0W = CSB.SplitLongLine(CSB.TranslateLanguage(title2), LOCAL_50, LOCAL_100);
    if (D0W !== 0) {
      D0W = LOCAL_50.length;
      D1W = 3 * D0W;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 9, 5, LOCAL_50, 999, false);
      D5W += 8;
      D0W = LOCAL_100.length;
      D1W = 3 * D0W;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 9, 5, LOCAL_100, 999, false);
    } else {
      D0W = title2.length;
      D1W = D0W * 3;
      D6W = 113 - D1W;
      CSB.TextOut_OneLine(CSB.d.pViewportBMP, 112, D6W, D5W, 9, 5, CSB.TranslateLanguage(title2), 999, false);
    }
  }
  
  if (showControls !== 0) {
    rectpos.x1 = 47;
    rectpos.x2 = 270;
    rectpos.y1 = 33;
    rectpos.y2 = 168;
    CSB.STHideCursor(0x43);
    CSB.BLT2Screen(CSB.d.pViewportBMP, rectpos, 112, -1);
    CSB.STShowCursor(0x43);
  } else {
    CSB.MarkViewportUpdated(0);
    CSB.wvbl(0);
  }
  
  if (clearOldScreen) {
    CSB.videoMode = CSB.VM_CENTERMENU;
  } else {
    CSB.videoMode = CSB.VM_LEFTMENU;
  }
  
  if (fadeOldScreen !== 0) {
    CSB.FadeToPalette(0, CSB.d.Palette11978);
  }
  
  CSB.d.Word11684 = 1;
  return;
};

// ========================================
// Additional Menu Utilities
// ========================================

CSB.DrawMenuItem = function(dest, text, x, y, selected, color) {
  if (color === undefined) color = selected ? 15 : 9;
  if (selected) {
    CSB.DrawMenuItemHighlight(dest, x, y - 2, text.length * 6 + 4, 8);
  }
  CSB.LeftText(dest, text, x, y, color);
};

CSB.DrawMenuItemHighlight = function(dest, x, y, width, height) {
  var rect = {
    x1: x,
    y1: y,
    x2: x + width,
    y2: y + height
  };
  CSB.FillRectangle(dest, rect, 15, 160);
};

CSB.GetTextWidth = function(text) {
  if (text === null) return 0;
  text = CSB.TranslateLanguage(text);
  return text.length * 6;
};

CSB.GetTextHeight = function(text, lineSpacing) {
  var lines;
  if (text === null) return 0;
  if (lineSpacing === undefined) lineSpacing = 8;
  lines = text.split('\n');
  return lines.length * lineSpacing;
};

CSB.DrawMessageBox = function(dest, title, message, x, y, width, height) {
  var titleWidth, titleX;
  var lines, i, lineY;

  if (width === undefined) width = 280;
  if (height === undefined) height = 100;
  if (x === undefined) x = (320 - width) / 2;
  if (y === undefined) y = (200 - height) / 2;

  var rect = {
    x1: x,
    y1: y,
    x2: x + width,
    y2: y + height
  };

  CSB.FillRectangle(dest, rect, 5, 160);

  var borderRect = {
    x1: x,
    y1: y,
    x2: x + width - 1,
    y2: y + height - 1
  };
  CSB.DrawRectangle(dest, borderRect, 0, 160);

  if (title !== null && title !== "") {
    titleWidth = CSB.GetTextWidth(title);
    titleX = x + (width - titleWidth) / 2;
    CSB.LeftText(dest, title, titleX, y + 2, 15);
  }

  if (message !== null && message !== "") {
    lines = message.split('\n');
    lineY = y + 20;
    for (i = 0; i < lines.length && (lineY - y) < height - 5; i++) {
      CSB.LeftText(dest, lines[i], x + 10, lineY, 9);
      lineY += 8;
    }
  }
};

CSB.DrawYesNoDialog = function(dest, title, message, x, y) {
  var dialogWidth, dialogHeight;

  dialogWidth = Math.max(200, CSB.GetTextWidth(message) + 40);
  dialogHeight = 80;

  if (x === undefined) x = (320 - dialogWidth) / 2;
  if (y === undefined) y = (200 - dialogHeight) / 2;

  CSB.DrawMessageBox(dest, title, message, x, y, dialogWidth, dialogHeight);

  CSB.LeftText(dest, "YES", x + 30, y + 50, 9);
  CSB.LeftText(dest, "NO", x + dialogWidth - 50, y + 50, 9);
};

CSB.DrawProgressBar = function(dest, x, y, width, height, progress, maxValue, color) {
  var progressWidth, rect;

  if (maxValue === undefined || maxValue === 0) maxValue = 100;
  if (color === undefined) color = 15;

  progressWidth = Math.floor((progress / maxValue) * width);
  if (progressWidth < 0) progressWidth = 0;
  if (progressWidth > width) progressWidth = width;

  var outerRect = {
    x1: x,
    y1: y,
    x2: x + width,
    y2: y + height
  };
  CSB.DrawRectangle(dest, outerRect, 0, 160);

  if (progressWidth > 0) {
    rect = {
      x1: x + 1,
      y1: y + 1,
      x2: x + progressWidth - 1,
      y2: y + height - 1
    };
    CSB.FillRectangle(dest, rect, color, 160);
  }
};

CSB.DrawMenuBorder = function(dest, x, y, width, height, color, borderColor) {
  var rect;

  if (color === undefined) color = 5;
  if (borderColor === undefined) borderColor = 0;

  rect = {
    x1: x,
    y1: y,
    x2: x + width,
    y2: y + height
  };
  CSB.FillRectangle(dest, rect, color, 160);

  var borderRect = {
    x1: x,
    y1: y,
    x2: x + width - 1,
    y2: y + height - 1
  };
  CSB.DrawRectangle(dest, borderRect, borderColor, 160);

  CSB.DrawBorderCorner(dest, x, y, 1, borderColor);
  CSB.DrawBorderCorner(dest, x + width - 1, y, 2, borderColor);
  CSB.DrawBorderCorner(dest, x, y + height - 1, 3, borderColor);
  CSB.DrawBorderCorner(dest, x + width - 1, y + height - 1, 4, borderColor);
};

CSB.DrawBorderCorner = function(dest, x, y, corner, color) {
  var i;
  if (corner === 1) {
    for (i = 0; i < 3; i++) {
      CSB.SetPixel(dest, x + i, y, color);
      CSB.SetPixel(dest, x, y + i, color);
    }
  } else if (corner === 2) {
    for (i = 0; i < 3; i++) {
      CSB.SetPixel(dest, x - i, y, color);
      CSB.SetPixel(dest, x, y + i, color);
    }
  } else if (corner === 3) {
    for (i = 0; i < 3; i++) {
      CSB.SetPixel(dest, x + i, y, color);
      CSB.SetPixel(dest, x, y - i, color);
    }
  } else if (corner === 4) {
    for (i = 0; i < 3; i++) {
      CSB.SetPixel(dest, x - i, y, color);
      CSB.SetPixel(dest, x, y - i, color);
    }
  }
};

CSB.ScrollText = function(dest, text, x, y, width, height, lineDelay, callback) {
  var lines, i, currentY;
  var startTime, currentTime;

  if (text === null) return;
  text = CSB.TranslateLanguage(text);
  lines = text.split('\n');

  if (lineDelay === undefined) lineDelay = 100;
  startTime = Date.now();

  for (i = 0; i < lines.length; i++) {
    currentY = y + i * 8;
    if (currentY + 8 > y + height) break;
    CSB.TextOut_OneLine(dest, 112, x, currentY, 9, 5, lines[i].substring(0, Math.floor(width / 6)), 999, false);
    if (callback) callback(i, lines.length);
    if (lineDelay > 0) {
      currentTime = Date.now();
      while (Date.now() - currentTime < lineDelay) {}
    }
  }
};

CSB.FitTextToWidth = function(text, maxWidth) {
  var words, lines, currentLine, testLine;
  var i, wordWidth;

  if (text === null) return "";
  text = CSB.TranslateLanguage(text);
  words = text.split(' ');
  lines = [];
  currentLine = "";

  for (i = 0; i < words.length; i++) {
    testLine = currentLine === "" ? words[i] : currentLine + " " + words[i];
    if (CSB.GetTextWidth(testLine) <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine !== "") lines.push(currentLine);
      currentLine = words[i];
    }
  }
  if (currentLine !== "") lines.push(currentLine);

  return lines.join('\n');
};

CSB.GetTextCursorPosition = function(text, position) {
  var i;
  if (text === null || position < 0) return { x: 0, y: 0 };
  text = CSB.TranslateLanguage(text);
  position = Math.min(position, text.length);
  return { x: position * 6, y: 0 };
};

CSB.GetCharacterAtPosition = function(text, x, y, lineSpacing) {
  var lines, lineIndex, charIndex;
  if (text === null) return -1;
  text = CSB.TranslateLanguage(text);
  if (lineSpacing === undefined) lineSpacing = 8;
  lines = text.split('\n');
  lineIndex = Math.floor(y / lineSpacing);
  if (lineIndex < 0 || lineIndex >= lines.length) return -1;
  charIndex = Math.floor(x / 6);
  if (charIndex < 0 || charIndex >= lines[lineIndex].length) return -1;
  return lines[lineIndex].charAt(charIndex);
};

CSB.HighlightText = function(dest, text, x, y, startPos, endPos, color) {
  var highlightedText, textBefore, textAfter;
  var highlightX, highlightWidth;

  if (text === null || startPos < 0 || endPos > text.length || startPos >= endPos) return;
  text = CSB.TranslateLanguage(text);
  if (color === undefined) color = 15;

  textBefore = text.substring(0, startPos);
  highlightedText = text.substring(startPos, endPos);
  textAfter = text.substring(endPos);

  CSB.LeftText(dest, textBefore, x, y, 9);

  highlightX = x + CSB.GetTextWidth(textBefore);
  highlightWidth = CSB.GetTextWidth(highlightedText);
  var highlightRect = {
    x1: highlightX,
    y1: y - 1,
    x2: highlightX + highlightWidth,
    y2: y + 7
  };
  CSB.FillRectangle(dest, highlightRect, color, 160);

  CSB.LeftText(dest, highlightedText, highlightX, y, 0);

  CSB.LeftText(dest, textAfter, highlightX + highlightWidth, y, 9);
};

CSB.ValidateMenuOptions = function(options) {
  var i;
  if (!options || options.length === 0) return false;
  for (i = 0; i < options.length; i++) {
    if (options[i] === null || options[i] === "") return false;
  }
  return true;
};

CSB.FormatMenuTitle = function(title) {
  var formatted;
  if (title === null) return "";
  formatted = CSB.TranslateLanguage(title);
  return "  " + formatted + "  ";
};

CSB.FormatMenuItem = function(item, shortcut) {
  var formatted;
  if (item === null) return "";
  formatted = CSB.TranslateLanguage(item);
  if (shortcut !== undefined && shortcut !== "") {
    return "[" + shortcut.toUpperCase() + "] " + formatted;
  }
  return "  " + formatted + "  ";
};

CSB.ParseMenuShortcut = function(item) {
  var match;
  if (item === null) return null;
  match = item.match(/\[([^\]]+)\]/);
  return match ? match[1].toLowerCase() : null;
};

CSB.GetMenuShortcutKey = function(options) {
  var i, shortcut;
  var shortcuts = {};

  for (i = 0; i < options.length; i++) {
    shortcut = CSB.ParseMenuShortcut(options[i]);
    if (shortcut !== null) {
      shortcuts[shortcut] = i;
    }
  }
  return shortcuts;
};
