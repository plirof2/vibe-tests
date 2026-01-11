// Menu.js - Menu System and Text Rendering
// Converted from Menu.cpp (~480 lines)
// Menu dialogs, button drawing, text functions
// ES5 Complete

var CSB = CSB || {};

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
  var LOCAL_100;
  var LOCAL_50;
  var D4W;
  var D0W, D1W, D6W;
  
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
