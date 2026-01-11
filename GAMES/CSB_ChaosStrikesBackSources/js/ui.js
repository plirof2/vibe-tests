// UI.js stub - UI definitions and implementations
// This file consolidates UI code from UI.h, Menu.cpp, and platform UI files
// ES5 Conversion Complete

var CSB = CSB || {};

// UI Constants
var UI_COLOR_BLACK = 0;
var UI_COLOR_WHITE =1;
var UI_COLOR_RED = 2;
var UI_COLOR_GREEN = 3;
var UI_COLOR_BLUE = 4;

// Message box types
var MESSAGE_OK = 1;
var MESSAGE_OKCANCEL = 2;
var MESSAGE_YESNO = 3;
var MESSAGE_YESNOCANCEL = 4;

// Button states
var BTN_STATE_NORMAL = 0;
var BTN_STATE_HOVER =1;
var BTN_STATE_PRESSED = 2;

// UI element types
var UI_TYPE_BUTTON = 1;
var UI_TYPE_LABEL = 2;
var UI_TYPE_TEXTBOX = 3;
var UI_TYPE_LISTBOX = 4;
var UI_TYPE_SLIDER = 5;

// Video modes
var VM_ADVENTURE = 1;
var VM_FROZEN = 2;
var VM_SLEEPING = 3;

// ========================================
// UI Element Classes (ES5)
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
UIButton.prototype = Object.create(UIElement.prototype);
UIButton.prototype.constructor = UIButton;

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
  
  if (CSB.DrawRectangle) {
    CSB.DrawRectangle(this.x, this.y, this.x + this.width, this.y + this.height, color);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(this.x + 4, this.y + 4, UI_COLOR_WHITE, 0, this.text, false);
  }
};

function UILabel(x, y, text) {
  UIElement.call(this, UI_TYPE_LABEL, x, y, 0, 0);
  this.text = text;
}
UILabel.prototype = Object.create(UIElement.prototype);
UILabel.prototype.constructor = UILabel;

UILabel.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(this.x, this.y, UI_COLOR_WHITE, 0, this.text, false);
  }
};

function UITextBox(x, y, width, height, text) {
  UIElement.call(this, UI_TYPE_TEXTBOX, x, y, width, height);
  this.text = text || '';
  this.maxLength = 255;
}
UITextBox.prototype = Object.create(UIElement.prototype);
UITextBox.prototype.constructor = UITextBox;

UITextBox.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.DrawRectangle) {
    CSB.DrawRectangle(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_WHITE);
    CSB.DrawFilledRectangle(this.x + 2, this.y + 2, this.x + this.width - 2, this.y + this.height - 2, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(this.x + 4, this.y + 4, UI_COLOR_WHITE, 0, this.text, false);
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
UIListBox.prototype = Object.create(UIElement.prototype);
UIListBox.prototype.constructor = UIListBox;

UIListBox.prototype.render = function() {
  if (!this.visible) return;
  
  if (CSB.DrawRectangle) {
    CSB.DrawRectangle(this.x, this.y, this.x + this.width, this.y + this.height, UI_COLOR_WHITE);
    CSB.DrawFilledRectangle(this.x + 2, this.y + 2, this.x + this.width - 2, this.y + this.height - 2, UI_COLOR_BLACK);
  }
  
  var itemHeight = 16;
  var visibleItems = Math.floor((this.height - 4) / itemHeight);
  
  for (var i = 0; i < visibleItems && (i + this.scrollOffset) < this.items.length; i++) {
    var item = this.items[i + this.scrollOffset];
    var itemY = this.y + 4 + (i * itemHeight);
    
    if (CSB.DrawFilledRectangle && i + this.scrollOffset === this.selectedIndex) {
      CSB.DrawFilledRectangle(this.x + 2, itemY, this.x + this.width - 2, itemY + itemHeight, UI_COLOR_BLUE);
    }
    
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(this.x + 4, itemY, UI_COLOR_WHITE, 0, item, false);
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

function UISlider(x, y, width, min, max, value) {
  UIElement.call(this, UI_TYPE_SLIDER, x, y, width, 20);
  this.min = min;
  this.max = max;
  this.value = value !== undefined ? value : min;
  this.dragging = false;
}
UISlider.prototype = Object.create(UIElement.prototype);
UISlider.prototype.constructor = UISlider;

UISlider.prototype.render = function() {
  if (!this.visible) return;
  
  var range = this.max - this.min;
  var valueRange = this.value - this.min;
  var thumbX = this.x + Math.floor((valueRange / range) * (this.width - 20));
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(this.x + 10, this.y + 8, this.x + this.width - 10, this.y + 12, UI_COLOR_WHITE);
    CSB.DrawFilledRectangle(thumbX, this.y + 4, thumbX + 20, this.y + 16, UI_COLOR_RED);
  }
};

UISlider.prototype.setValue = function(value) {
  this.value = Math.max(this.min, Math.min(this.max, value));
};

UISlider.prototype.getValueAtX = function(mouseX) {
  var range = this.max - this.min;
  var relativeX = Math.max(0, Math.min(this.width - 20, mouseX - this.x - 10));
  return this.min + Math.floor((relativeX / (this.width - 20)) * range);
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
  
  console.log('MessageBox: ' + title + ' - ' + message);
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(x, y, x + width, y + height, UI_COLOR_BLACK);
    CSB.DrawRectangle(x, y, x + width, y + height, UI_COLOR_WHITE);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(x + 10, y + 10, UI_COLOR_WHITE, 0, title, false);
    CSB.TextOutToScreen(x + 10, y + 30, UI_COLOR_WHITE, 0, message, false);
  }
  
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
  
  for (var i = 0; i < buttons.length; i++) {
    var btnX = x + 10 + (i * 80);
    var btnY = y + height - 40;
    
    if (CSB.DrawRectangle) {
      CSB.DrawRectangle(btnX, btnY, btnX + 70, btnY + 20, UI_COLOR_WHITE);
    }
    
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(btnX + 20, btnY + 4, UI_COLOR_WHITE, 0, buttons[i], false);
    }
  }
  
  CSB.d.clockTick = 1;
  
  return result;
}

// ========================================
// Menu Functions
// ========================================

function Menu(title, items) {
  this.title = title;
  this.items = items || [];
  this.selectedIndex = 0;
  this.visible = false;
}

Menu.prototype.render = function() {
  if (!this.visible) return;
  
  var width = 200;
  var itemHeight = 20;
  var height = 20 + (this.items.length * itemHeight);
  var x = Math.floor((CSB.d.width - width) / 2);
  var y = Math.floor((CSB.d.height - height) / 2);
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(x, y, x + width, y + height, UI_COLOR_BLACK);
    CSB.DrawRectangle(x, y, x + width, y + height, UI_COLOR_WHITE);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(x + 10, y + 4, UI_COLOR_WHITE, 0, this.title, false);
  }
  
  for (var i = 0; i < this.items.length; i++) {
    var itemY = y + 20 + (i * itemHeight);
    
    if (i === this.selectedIndex && CSB.DrawFilledRectangle) {
      CSB.DrawFilledRectangle(x + 2, itemY, x + width - 2, itemY + itemHeight, UI_COLOR_BLUE);
    }
    
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(x + 10, itemY + 2, UI_COLOR_WHITE, 0, this.items[i], false);
    }
  }
};

Menu.prototype.selectNext = function() {
  if (this.selectedIndex < this.items.length - 1) {
    this.selectedIndex++;
  }
};

Menu.prototype.selectPrevious = function() {
  if (this.selectedIndex > 0) {
    this.selectedIndex--;
  }
};

Menu.prototype.getSelectedItem = function() {
  return this.items[this.selectedIndex];
};

// ========================================
// Input Event Handling
// ========================================

var keyDownHandlers = [];
var keyUpHandlers = [];
var mouseDownHandlers = [];
var mouseUpHandlers = [];
var mouseMoveHandlers = [];

function AddKeyDownHandler(handler) {
  keyDownHandlers.push(handler);
}

function AddKeyUpHandler(handler) {
  keyUpHandlers.push(handler);
}

function AddMouseDownHandler(handler) {
  mouseDownHandlers.push(handler);
}

function AddMouseUpHandler(handler) {
  mouseUpHandlers.push(handler);
}

function AddMouseMoveHandler(handler) {
  mouseMoveHandlers.push(handler);
}

function HandleKeyDown(keyCode) {
  console.log('KeyDown: ' + keyCode);
  
  for (var i = 0; i < keyDownHandlers.length; i++) {
    if (keyDownHandlers[i](keyCode)) {
      return true;
    }
  }
  
  return false;
}

function HandleKeyUp(keyCode) {
  console.log('KeyUp: ' + keyCode);
  
  for (var i = 0; i < keyUpHandlers.length; i++) {
    if (keyUpHandlers[i](keyCode)) {
      return true;
    }
  }
  
  return false;
}

function HandleMouseDown(button, x, y) {
  console.log('MouseDown: button=' + button + ' x=' + x + ' y=' + y);
  
  for (var i = 0; i < mouseDownHandlers.length; i++) {
    if (mouseDownHandlers[i](button, x, y)) {
      return true;
    }
  }
  
  return false;
}

function HandleMouseUp(button, x, y) {
  console.log('MouseUp: button=' + button + ' x=' + x + ' y=' + y);
  
  for (var i = 0; i < mouseUpHandlers.length; i++) {
    if (mouseUpHandlers[i](button, x, y)) {
      return true;
    }
  }
  
  return false;
}

function HandleMouseMove(x, y) {
  for (var i = 0; i < mouseMoveHandlers.length; i++) {
    mouseMoveHandlers[i](x, y);
  }
}

// ========================================
// Helper Functions
// ========================================

function ShowDialog(title, message, buttons) {
  var result = MessageBox(title, message, MESSAGE_YESNO);
  console.log('ShowDialog result: ' + result);
  return result;
}

function ShowAlert(title, message) {
  MessageBox(title, message, MESSAGE_OK);
}

function ShowConfirm(title, message) {
  return MessageBox(title, message, MESSAGE_YESNO) === 1;
}

function ShowPrompt(title, message, defaultValue) {
  var result = defaultValue || '';
  console.log('ShowPrompt: ' + title + ' - ' + message);
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(10, 10, UI_COLOR_WHITE, 0, title + ':', false);
    CSB.TextOutToScreen(10, 30, UI_COLOR_WHITE, 0, message, false);
    CSB.TextOutToScreen(10, 50, UI_COLOR_WHITE, 0, '> ' + result, false);
  }
  
  return result;
}

// Export to CSB namespace
CSB.UI_COLOR_BLACK = UI_COLOR_BLACK;
CSB.UI_COLOR_WHITE = UI_COLOR_WHITE;
CSB.UI_COLOR_RED = UI_COLOR_RED;
CSB.UI_COLOR_GREEN = UI_COLOR_GREEN;
CSB.UI_COLOR_BLUE = UI_COLOR_BLUE;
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
CSB.VM_ADVENTURE = VM_ADVENTURE;
CSB.VM_FROZEN = VM_FROZEN;
CSB.VM_SLEEPING = VM_SLEEPING;
CSB.UIElement = UIElement;
CSB.UIButton = UIButton;
CSB.UILabel = UILabel;
CSB.UITextBox = UITextBox;
CSB.UIListBox = UIListBox;
CSB.UISlider = UISlider;
CSB.MessageBox = MessageBox;
CSB.Menu = Menu;
CSB.AddKeyDownHandler = AddKeyDownHandler;
CSB.AddKeyUpHandler = AddKeyUpHandler;
CSB.AddMouseDownHandler = AddMouseDownHandler;
CSB.AddMouseUpHandler = AddMouseUpHandler;
CSB.AddMouseMoveHandler = AddMouseMoveHandler;
CSB.HandleKeyDown = HandleKeyDown;
CSB.HandleKeyUp = HandleKeyUp;
CSB.HandleMouseDown = HandleMouseDown;
CSB.HandleMouseUp = HandleMouseUp;
CSB.HandleMouseMove = HandleMouseMove;
CSB.ShowDialog = ShowDialog;
CSB.ShowAlert = ShowAlert;
CSB.ShowConfirm = ShowConfirm;
CSB.ShowPrompt = ShowPrompt;
