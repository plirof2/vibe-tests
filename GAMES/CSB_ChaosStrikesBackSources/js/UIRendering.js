// UIRendering.js - Full UI Rendering System
// Core rendering functions for UI elements
// Based on UI.h, Menu.cpp, and platform UI files

var CSB = CSB || {};

// ========================================
// UI Constants
// ========================================

var UI_COLOR_BLACK = 0;
var UI_COLOR_WHITE = 1;
var UI_COLOR_RED = 2;
var UI_COLOR_GREEN = 3;
var UI_COLOR_BLUE = 4;
var UI_COLOR_YELLOW = 5;
var UI_COLOR_CYAN = 6;
var UI_COLOR_MAGENTA = 7;
var UI_COLOR_GRAY = 8;

// Color palette (EGA colors)
var UI_PALETTE = [
  0x000000, // Black
  0x0000AA, // Blue
  0x00AA00, // Green
  0x00AAAA, // Cyan
  0xAA0000, // Red
  0xAA00AA, // Magenta
  0xAAAAAA  // Gray
];

// Button states
var BTN_STATE_NORMAL = 0;
var BTN_STATE_HOVER = 1;
var BTN_STATE_PRESSED = 2;

// Message box types
var MESSAGE_OK = 1;
var MESSAGE_OKCANCEL = 2;
var MESSAGE_YESNO = 3;
var MESSAGE_YESNOCANCEL = 4;

// UI element types
var UI_TYPE_BUTTON = 1;
var UI_TYPE_LABEL = 2;
var UI_TYPE_TEXTBOX = 3;
var UI_TYPE_LISTBOX = 4;
var UI_TYPE_SLIDER = 5;

// ========================================
// Viewport Rendering Functions
// ========================================

function DrawPixel(x, y, color) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var offset = y * CSB.d.width + x;
  CSB.d.LogicalScreenBase[offset] = color;
}

function DrawPixelToViewport(x, y, color) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var viewportX = 120 + x;
  var viewportY = 8 + y;
  DrawPixel(viewportX, viewportY, color);
}

function DrawRectangle(x1, y1, x2, y2, color) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var width = CSB.d.width;
  var height = CSB.d.height;
  var startOffset = y1 * width + x1;
  
  for (var y = y1; y <= y2; y++) {
    var rowOffset = y * width;
    for (var x = x1; x <= x2; x++) {
      var offset = rowOffset + x;
      CSB.d.LogicalScreenBase[offset] = color;
    }
  }
}

function DrawFilledRectangle(x1, y1, x2, y2, color) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var width = CSB.d.width;
  var height = CSB.d.height;
  var startOffset = y1 * width + x1;
  
  for (var y = y1; y <= y2; y++) {
    var rowOffset = y * width;
    for (var x = x1; x <= x2; x++) {
      var offset = rowOffset + x;
      CSB.d.LogicalScreenBase[offset] = color;
    }
  }
}

function DrawRectangleToViewport(x1, y1, x2, y2, color) {
  if (!CSB.d) {
    return;
  }
  
  var viewportX = 120 + x1;
  var viewportY = 8 + y1;
  var viewportX2 = 120 + x2;
  var viewportY2 = 8 + y2;
  DrawRectangle(viewportX, viewportY, viewportX2, viewportY2, color);
}

function DrawFilledRectangleToViewport(x1, y1, x2, y2, color) {
  if (!CSB.d) {
    return;
  }
  
  var viewportX = 120 + x1;
  var viewportY = 8 + y1;
  var viewportX2 = 120 + x2;
  var viewportY2 = 8 + y2;
  DrawFilledRectangle(viewportX, viewportY, viewportX2, viewportY2, color);
}

function ClearScreen() {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var length = CSB.d.LogicalScreenBase.length;
  for (var i = 0; i < length; i++) {
    CSB.d.LogicalScreenBase[i] = UI_COLOR_BLACK;
  }
}

function ClearRectangle(x1, y1, x2, y2) {
  DrawFilledRectangle(x1, y1, x2, y2, UI_COLOR_BLACK);
}

function ClearRectangleToViewport(x1, y1, x2, y2) {
  DrawFilledRectangleToViewport(x1, y1, x2, y2, UI_COLOR_BLACK);
}

// ========================================
// Text Rendering Functions
// ========================================

function DrawText(x, y, color, text) {
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var charWidth = 6;
  var charHeight = 8;
  var width = CSB.d.width;
  var offsetX = x;
  var offsetY = y;
  
  for (var i = 0; i < text.length; i++) {
    var charCode = text.charCodeAt(i);
    DrawCharacter(offsetX, offsetY, color, charCode);
    offsetX += charWidth;
    if (offsetX >= width) {
      offsetX = x;
      offsetY += charHeight;
    }
  }
}

function DrawTextToViewport(x, y, color, text) {
  if (!CSB.d) {
    return;
  }
  
  var viewportX = 120 + x;
  var viewportY = 8 + y;
  DrawText(viewportX, viewportY, color, text);
}

function DrawCharacter(x, y, color, charCode) {
  // Simple 6x8 character rendering
  if (!CSB.d || !CSB.d.LogicalScreenBase) {
    return;
  }
  
  var width = CSB.d.width;
  var height = CSB.d.height;
  var charPatterns = GetCharacterPattern(charCode);
  
  if (!charPatterns) {
    return;
  }
  
  for (var row = 0; row < 8; row++) {
    var rowOffset = y * width + x;
    for (var col = 0; col < 6; col++) {
      var offset = rowOffset + col;
      var pattern = charPatterns[row];
      if (pattern & (1 << (5 - col))) {
        CSB.d.LogicalScreenBase[offset] = color;
      }
    }
  }
}

function DrawCharacterCentered(x, y, color, charCode) {
  var text = String.fromCharCode(charCode);
  var charWidth = 6;
  var centerX = x - Math.floor(charWidth / 2);
  DrawCharacter(centerX, y, color, charCode);
}

function GetCharacterPattern(charCode) {
  if (charCode >= 32 && charCode <= 126) {
    return GetASCIIPattern(charCode);
  } else {
    return null;
  }
}

function GetASCIIPattern(charCode) {
  // 6x8 ASCII character patterns (bitmask)
  var patterns = {
    32: [0x00, 0x00, 0x00, 0x00, 0x00, 0x20], // Space
    33: [0x20, 0x20, 0x20, 0x20, 0x20, 0x00], // !
    34: [0x20, 0x00, 0x20, 0x20, 0x00, 0x00, 0x00], // "
    35: [0x20, 0x00, 0x20, 0x20, 0x00, 0x00, 0x04], // #
    36: [0x00, 0x10, 0x10, 0x10, 0x10, 0x10], // $
    37: [0x10, 0x38, 0x28, 0x28, 0x28, 0x10], // %
    38: [0x10, 0x28, 0x28, 0x28, 0x10, 0x00], // &
    39: [0x20, 0x00, 0x20, 0x00, 0x00, 0x00], // '
    40: [0x20, 0x00, 0x20, 0x00, 0x00, 0x00], // (
    41: [0x20, 0x00, 0x00, 0x00, 0x00, 0x00], // )
    42: [0x20, 0x00, 0x20, 0x00, 0x00, 0x20], // *
    43: [0x10, 0x28, 0x28, 0x10, 0x28, 0x10], // +
    44: [0x20, 0x00, 0x20, 0x00, 0x00, 0x00], // ,
    45: [0x20, 0x00, 0x20, 0x00, 0x00, 0x00], // -
    46: [0x20, 0x00, 0x00, 0x00, 0x00], // .
    47: [0x20, 0x00, 0x20, 0x00, 0x00, 0x00], // /
    48: [0x30, 0x00, 0x00, 0x00, 0x00, 0x00], // 0
    49: [0x10, 0x28, 0x28, 0x28, 0x28, 0x28], // 1
    50: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 2
    51: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 3
    52: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 4
    53: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 5
    54: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 6
    55: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 7
    56: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 8
    57: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // 9
    58: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10], // :
    59: [0x10, 0x00, 0x10, 0x00, 0x00, 0x00], // ;
    60: [0x00, 0x20, 0x00, 0x20, 0x00, 0x00], // <
    61: [0x00, 0x20, 0x00, 0x20, 0x00, 0x00], // =
    62: [0x00, 0x20, 0x00, 0x20, 0x00, 0x00], // >
    63: [0x10, 0x28, 0x10, 0x10, 0x10, 0x10], // ?
    64: [0x00, 0x00, 0x00, 0x00, 0x00], // @
    65: [0x10, 0x28, 0x28, 0x28, 0x28, 0x28], // A
    66: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // B
    67: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // C
    68: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // D
    69: [0x10, 0x28, 0x28, 0x28, 0x28, 0x28], // E
    70: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // F
    71: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // G
    72: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // H
    73: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // I
    74: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // J
    75: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // K
    76: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // L
    77: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // M
    78: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // N
    79: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // O
    80: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // P
    81: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // Q
    82: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // R
    83: [0x10, 0x28, 0x28, 0x28, 0x28, 0x10], // S
    84: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // T
    85: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // U
    86: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // V
    87: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // W
    88: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // X
    89: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // Y
    90: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // Z
    91: [0x20, 0x00, 0x00, 0x20, 0x00, 0x00], // [
    92: [0x20, 0x00, 0x00, 0x00, 0x00, 0x00], // ]
    93: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00], // backslash
    94: [0x10, 0x00, 0x00, 0x00, 0x00, 0x00], // ^
    95: [0x10, 0x00, 0x00, 0x00, 0x00, 0x00], // _
    96: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00], // `
    97: [0x00, 0x00, 0x00, 0x00, 0x00], // ~
    98: [0x00, 0x00, 0x00, 0x00, 0x00, 0x00], // DEL
    99: [0x20, 00, 00, 00, 00, 00], // INS
    100: [0x00, 0x00, 0x00, 00, 00], // HOME
    101: [0x00, 0x00, 0x00, 00, 00, 00], // UP
    102: [0x00, 0x00, 00, 00, 00], // PGUP
    103: [0x00, 0x00, 00, 00, 00], // PD
    104: [0x00, 0x00, 00, 00, 00], // END
    105: [0x10, 0x28, 0x10, 0x10, 0x28, 0x10], // F1-F5
  };
  
  return patterns[charCode];
}

// ========================================
// UI Element Classes
// ========================================

function UIElement(type, x, y, width, height) {
  this.type = type;
  this.x = x;
  this.y = y;
  this.width = width;
  this.height = height;
  this.visible = true;
  this.enabled = true;
}

function UIButton(x, y, width, height, text, callback) {
  UIElement.call(this, UI_TYPE_BUTTON, x, y, width, height);
  this.text = text;
  this.callback = callback;
  this.state = BTN_STATE_NORMAL;
}

UIButton.prototype.handleClick = function() {
  if (this.enabled && this.callback) {
    this.callback();
  }
};

UIButton.prototype.render = function() {
  if (!this.visible) return;
  
  var color = UI_COLOR_WHITE;
  if (this.state === BTN_STATE_HOVER) color = UI_COLOR_GREEN;
  if (this.state === BTN_STATE_PRESSED) color = UI_COLOR_RED;
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangleToViewport(this.x, this.y, this.x + this.width, this.y + this.height, color);
  }
  
  if (CSB.DrawTextToScreen) {
    CSB.DrawTextToScreen(this.x + 4, this.y + 4, color, this.text, false);
  }
};

function UILabel(x, y, text) {
  UIElement.call(this, UI_TYPE_LABEL, x, y, 0, 0);
  this.text = text;
}

UILabel.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.DrawTextToScreen) {
    CSB.DrawTextToScreen(this.x, this.y, UI_COLOR_WHITE, this.text, false);
  }
};

function UITextBox(x, y, width, height, text) {
  UIElement.call(this, UI_TYPE_TEXTBOX, x, y, width, height);
  this.text = text || '';
  this.maxLength = 255;
}

UITextBox.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.DrawFilledRectangle && CSB.DrawRectangle && CSB.DrawTextToScreen) {
    CSB.DrawFilledRectangleToViewport(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_WHITE);
    CSB.DrawTextToScreen(this.x + 4, this.y + 4, UI_COLOR_WHITE, 0, this.text, false);
  }
};

UITextBox.prototype.addCharacter = function(charCode) {
  if (this.text.length < this.maxLength) {
    this.text += String.fromCharCode(charCode);
  }
};

UITextBox.prototype.backspace = function() {
  if (this.text.length > 0) {
    this.text = this.text.substring(0, this.text.length - 1);
  }
};

function UIListBox(x, y, width, height, items) {
  UIElement.call(this, UI_TYPE_LISTBOX, x, y, width, height);
  this.items = items || [];
  this.selectedIndex = -1;
  this.scrollOffset = 0;
}

UIListBox.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.DrawFilledRectangle && CSB.DrawRectangle && CSB.DrawTextToScreen) {
    CSB.DrawFilledRectangleToViewport(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_WHITE);
    
    var itemHeight = 16;
    var visibleItems = Math.floor((this.height - 4) / itemHeight);
    
    for (var i = 0; i < visibleItems && (i + this.scrollOffset) < this.items.length; i++) {
      var item = this.items[i + this.scrollOffset];
      var itemY = this.y + 4 + (i * itemHeight);
      
      if (i + this.scrollOffset === this.selectedIndex) {
        if (CSB.DrawFilledRectangleToViewport) {
          CSB.DrawFilledRectangleToViewport(this.x + 2, itemY, this.x + this.width - 2, itemY + itemHeight, UI_COLOR_BLUE);
        }
      }
      
      if (CSB.DrawTextToScreen) {
        CSB.DrawTextToScreen(this.x + 4, itemY + 2, UI_COLOR_WHITE, 0, item, false);
      }
    }
  }
};

UIListBox.prototype.selectNext = function() {
  if (this.selectedIndex < this.items.length - 1) {
    this.selectedIndex++;
    this.updateScrollOffset();
  }
};

UIListBox.prototype.selectPrevious = function() {
  if (this.selectedIndex > 0) {
    this.selectedIndex--;
    this.updateScrollOffset();
  }
};

UIListBox.prototype.updateScrollOffset = function() {
  var itemHeight = 16;
  var visibleItems = Math.floor((this.height - 4) / itemHeight);
  
  if (this.selectedIndex >= this.scrollOffset + visibleItems) {
    this.scrollOffset = this.selectedIndex - visibleItems + 1;
  } else if (this.selectedIndex < this.scrollOffset) {
    this.scrollOffset = this.selectedIndex;
  }
};

UIListBox.prototype.getSelectedItem = function() {
  if (this.selectedIndex >= 0 && this.selectedIndex < this.items.length) {
    return this.items[this.selectedIndex];
  }
  return null;
};

// ========================================
// Message Box Functions
// ========================================

function MessageBox(title, message, type) {
  var width = 320;
  var height = 120;
  var x = Math.floor((CSB.d.width - width) / 2);
  var y = Math.floor((CSB.d.height - height) / 2);
  var result = 0;
  
  var buttons = [];
  switch (type) {
    case MESSAGE_OK:
      buttons.push('OK');
      result = 1;
      break;
    case MESSAGE_OKCANCEL:
      buttons.push('OK', 'Cancel');
      result = 1;
      break;
    case MESSAGE_YESNO:
      buttons.push('Yes', 'No');
      result = 1;
      break;
    case MESSAGE_YESNOCANCEL:
      buttons.push('Yes', 'No', 'Cancel');
      result = 1;
      break;
    default:
      buttons.push('OK');
      result = 1;
  }
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangleToViewport(x, y, x + width, y + height, UI_COLOR_BLACK);
    CSB.DrawRectangleToViewport(x, y, x + width, y + height, UI_COLOR_WHITE);
  }
  
  if (CSB.DrawTextToScreen) {
    CSB.DrawTextToScreen(x + 10, y + 10, UI_COLOR_WHITE, 0, title, false);
    CSB.DrawTextToScreen(x + 10, y + 30, UI_COLOR_WHITE, 0, message, false);
  }
  
  var btnX = x + 10;
  var btnY = y + height - 40;
  
  for (var i = 0; i < buttons.length; i++) {
    if (CSB.DrawRectangle) {
      CSB.DrawRectangle(btnX, btnY, btnX + 70, btnY + 20, UI_COLOR_WHITE);
    }
    
    if (CSB.DrawTextToScreen) {
      CSB.DrawTextToScreen(btnX + 20, btnY + 4, UI_COLOR_WHITE, 0, buttons[i], false);
    }
    
    btnX += 80;
  }
  
  return result;
}

function ShowDialog(title, message, buttons) {
  return MessageBox(title, message, MESSAGE_YESNO);
}

function ShowAlert(title, message) {
  return MessageBox(title, message, MESSAGE_OK);
}

function ShowConfirm(title, message) {
  return MessageBox(title, message, MESSAGE_YESNO) === 1;
}

// ========================================
// Export functions to CSB namespace
// ========================================

CSB.DrawPixel = DrawPixel;
CSB.DrawPixelToViewport = DrawPixelToViewport;
CSB.DrawRectangle = DrawRectangle;
CSB.DrawRectangleToViewport = DrawRectangleToViewport;
CSB.DrawFilledRectangle = DrawFilledRectangle;
CSB.DrawFilledRectangleToViewport = DrawFilledRectangleToViewport;
CSB.ClearScreen = ClearScreen;
CSB.ClearRectangle = ClearRectangle;
CSB.ClearRectangleToViewport = ClearRectangleToViewport;
CSB.DrawText = DrawText;
CSB.DrawTextToScreen = DrawTextToViewport;
CSB.DrawCharacter = DrawCharacter;
CSB.DrawCharacterCentered = DrawCharacterCentered;
CSB.UIElement = UIElement;
CSB.UIButton = UIButton;
CSB.UILabel = UILabel;
CSB.UITextBox = UITextBox;
CSB.UIListBox = UIListBox;
CSB.MessageBox = MessageBox;
CSB.ShowDialog = ShowDialog;
CSB.ShowAlert = ShowAlert;
CSB.ShowConfirm = ShowConfirm;
CSB.UI_COLOR_BLACK = UI_COLOR_BLACK;
CSB.UI_COLOR_WHITE = UI_COLOR_WHITE;
CSB.UI_COLOR_RED = UI_COLOR_RED;
CSB.UI_COLOR_GREEN = UI_COLOR_GREEN;
CSB.UI_COLOR_BLUE = UI_COLOR_BLUE;
CSB.UI_COLOR_YELLOW = UI_COLOR_YELLOW;
CSB.UI_COLOR_CYAN = UI_COLOR_CYAN;
CSB.UI_COLOR_MAGENTA = UI_COLOR_MAGENTA;
CSB.UI_COLOR_GRAY = UI_COLOR_GRAY;
CSB.MESSAGE_OK = MESSAGE_OK;
CSB.MESSAGE_OKCANCEL = MESSAGE_OKCANCEL;
CSB.MESSAGE_YESNO = MESSAGE_YESNO;
CSB.MESSAGE_YESNOCANCEL = MESSAGE_YESNOCANCEL;
CSB.BTN_STATE_NORMAL = BTN_STATE_NORMAL;
CSB.BTN_STATE_HOVER = BTN_STATE_HOVER;
CSB.BTN_STATE_PRESSED = BTN_STATE_PRESSED;
CSB.UI_TYPE_BUTTON = UI_TYPE_BUTTON;
CSB.UI_TYPE_LABEL = UI_TYPE_LABEL;
CSB.UI_TYPE_TEXTBOX = UI_TYPE_TEXTBOX;
CSB.UI_TYPE_LISTBOX = UI_TYPE_LISTBOX;
CSB.UI_TYPE_SLIDER = UI_TYPE_SLIDER;

console.log('UIRendering.js loaded');
