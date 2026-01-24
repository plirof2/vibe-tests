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

// ========================================
// Game-Specific UI Screens - MISSING
// ========================================

function MainMenu() {
  // Main game menu (New/Load/Quit)
  console.log('MainMenu: Showing main menu');
  
  // Clear screen and show main menu options
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 50, UI_COLOR_WHITE, 0, "CHAOS STRIKES BACK", false);
    CSB.TextOutToScreen(120, 80, UI_COLOR_WHITE, 0, "Main Menu", false);
    CSB.TextOutToScreen(100, 120, UI_COLOR_WHITE, 0, "1. New Game", false);
    CSB.TextOutToScreen(100, 140, UI_COLOR_WHITE, 0, "2. Load Game", false);
    CSB.TextOutToScreen(100, 160, UI_COLOR_WHITE, 0, "3. Options", false);
    CSB.TextOutToScreen(100, 180, UI_COLOR_WHITE, 0, "4. Quit", false);
  }
  
  // Wait for user input
  var choice = ShowPrompt("Main Menu", "Enter your choice (1-4):", "");
  
  switch (choice) {
    case '1':
      NewGameMenu();
      break;
    case '2':
      LoadGameMenu();
      break;
    case '3':
      OptionsMenu();
      break;
    case '4':
      return false; // Quit game
    default:
      ShowAlert("Invalid Choice", "Please enter 1, 2, 3, or 4");
      return MainMenu(); // Recursively show menu again
  }
  
  return true;
}

function NewGameMenu() {
  // New game selection
  console.log('NewGameMenu: Showing new game menu');
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(80, 50, UI_COLOR_WHITE, 0, "NEW GAME", false);
    CSB.TextOutToScreen(50, 100, UI_COLOR_WHITE, 0, "Choose your party setup:", false);
    CSB.TextOutToScreen(50, 130, UI_COLOR_WHITE, 0, "1. Create New Characters", false);
    CSB.TextOutToScreen(50, 150, UI_COLOR_WHITE, 0, "2. Use Preset Party", false);
    CSB.TextOutToScreen(50, 170, UI_COLOR_WHITE, 0, "3. Back to Main Menu", false);
  }
  
  var choice = ShowPrompt("New Game", "Enter your choice (1-3):", "");
  
  switch (choice) {
    case '1':
      CharacterCreationScreen();
      break;
    case '2':
      // Initialize preset party
      InitializePresetParty();
      break;
    case '3':
      MainMenu();
      break;
    default:
      ShowAlert("Invalid Choice", "Please enter 1, 2, or 3");
      return NewGameMenu();
  }
}

function LoadGameMenu() {
  // Load saved game menu
  console.log('LoadGameMenu: Showing load game menu');
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 50, UI_COLOR_WHITE, 0, "LOAD GAME", false);
    CSB.TextOutToScreen(50, 100, UI_COLOR_WHITE, 0, "Select save slot:", false);
  }
  
  // Get save game list
  var saveList = ListSaveFiles();
  if (saveList.length === 0) {
    ShowAlert("No Save Games", "No saved games found.");
    return MainMenu();
  }
  
  // Show save game options
  for (var i = 0; i < saveList.length && i < 5; i++) {
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(50, 120 + i * 20, UI_COLOR_WHITE, 0, (i + 1) + ". " + saveList[i], false);
    }
  }
  
  var choice = ShowPrompt("Load Game", "Enter save slot number:", "");
  var slotIndex = parseInt(choice) - 1;
  
  if (slotIndex >= 0 && slotIndex < saveList.length) {
    // Load the save game
    if (CSB.LoadGame && CSB.LoadGame(slotIndex)) {
      ShowAlert("Success", "Game loaded successfully!");
      return true;
    } else {
      ShowAlert("Error", "Failed to load game.");
    }
  } else {
    ShowAlert("Invalid Choice", "Invalid save slot number.");
  }
  
  return LoadGameMenu();
}

function SaveGameMenu() {
  // Save game dialog
  console.log('SaveGameMenu: Showing save game menu');
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 50, UI_COLOR_WHITE, 0, "SAVE GAME", false);
    CSB.TextOutToScreen(50, 100, UI_COLOR_WHITE, 0, "Select save slot:", false);
  }
  
  // Show available save slots
  var saveList = ListSaveFiles();
  for (var i = 0; i < 5; i++) {
    var slotName = (i < saveList.length) ? saveList[i] : "Empty";
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(50, 120 + i * 20, UI_COLOR_WHITE, 0, (i + 1) + ". " + slotName, false);
    }
  }
  
  var choice = ShowPrompt("Save Game", "Enter save slot number:", "");
  var slotIndex = parseInt(choice) - 1;
  
  if (slotIndex >= 0 && slotIndex < 5) {
    if (slotIndex < saveList.length) {
      if (ShowConfirm("Overwrite Save", "Overwrite existing save game?")) {
        // Save to existing slot
        if (CSB.SaveGame && CSB.SaveGame(slotIndex)) {
          ShowAlert("Success", "Game saved successfully!");
          return true;
        } else {
          ShowAlert("Error", "Failed to save game.");
        }
      }
    } else {
      // Save to empty slot
      if (CSB.SaveGame && CSB.SaveGame(slotIndex)) {
        ShowAlert("Success", "Game saved successfully!");
        return true;
      } else {
        ShowAlert("Error", "Failed to save game.");
      }
    }
  } else {
    ShowAlert("Invalid Choice", "Invalid save slot number.");
  }
  
  return SaveGameMenu();
}

function OptionsMenu() {
  // Game options
  console.log('OptionsMenu: Showing options menu');
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(120, 50, UI_COLOR_WHITE, 0, "OPTIONS", false);
    CSB.TextOutToScreen(50, 100, UI_COLOR_WHITE, 0, "1. Sound Volume", false);
    CSB.TextOutToScreen(50, 120, UI_COLOR_WHITE, 0, "2. Graphics Quality", false);
    CSB.TextOutToScreen(50, 140, UI_COLOR_WHITE, 0, "3. Controls", false);
    CSB.TextOutToScreen(50, 160, UI_COLOR_WHITE, 0, "4. Back to Main Menu", false);
  }
  
  var choice = ShowPrompt("Options", "Enter your choice (1-4):", "");
  
  switch (choice) {
    case '1':
      SoundOptions();
      break;
    case '2':
      GraphicsOptions();
      break;
    case '3':
      ControlOptions();
      break;
    case '4':
      return MainMenu();
    default:
      ShowAlert("Invalid Choice", "Please enter 1, 2, 3, or 4");
      return OptionsMenu();
  }
}

// ========================================
// Character Management Screens - MISSING
// ========================================

function CharacterSelectionScreen() {
  // Character creation/selection
  console.log('CharacterSelectionScreen: Showing character selection');
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(80, 30, UI_COLOR_WHITE, 0, "CHARACTER SELECTION", false);
    CSB.TextOutToScreen(50, 70, UI_COLOR_WHITE, 0, "Select character slot:", false);
  }
  
  // Show character slots
  for (var i = 0; i < 4; i++) {
    var charName = "Empty";
    if (CSB.d && CSB.d.hero && CSB.d.hero[i] && CSB.d.hero[i].name) {
      charName = CSB.d.hero[i].name;
    }
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(50, 90 + i * 25, UI_COLOR_WHITE, 0, (i + 1) + ". " + charName, false);
    }
  }
  
  var choice = ShowPrompt("Character Selection", "Enter character slot (1-4):", "");
  var slotIndex = parseInt(choice) - 1;
  
  if (slotIndex >= 0 && slotIndex < 4) {
    if (CSB.d && CSB.d.hero && CSB.d.hero[slotIndex] && CSB.d.hero[slotIndex].name) {
      // Show existing character
      CharacterStatsDisplay(slotIndex);
    } else {
      // Create new character
      CharacterCreationScreen(slotIndex);
    }
  } else {
    ShowAlert("Invalid Choice", "Please enter a number between 1 and 4.");
    return CharacterSelectionScreen();
  }
}

function CharacterStatsDisplay(charIndex) {
  // Show character stats/inventory
  console.log('CharacterStatsDisplay: Displaying stats for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(20, 20, UI_COLOR_WHITE, 0, "CHARACTER STATISTICS", false);
    CSB.TextOutToScreen(20, 50, UI_COLOR_WHITE, 0, "Name: " + character.name, false);
    CSB.TextOutToScreen(20, 70, UI_COLOR_WHITE, 0, "Race: " + (character.race || "Unknown"), false);
    CSB.TextOutToScreen(20, 90, UI_COLOR_WHITE, 0, "Class: " + (character.class || "Unknown"), false);
    CSB.TextOutToScreen(20, 110, UI_COLOR_WHITE, 0, "Level: " + (character.level || 1), false);
    CSB.TextOutToScreen(20, 130, UI_COLOR_WHITE, 0, "HP: " + (character.health || 0) + "/" + (character.maxHealth || 0), false);
    CSB.TextOutToScreen(20, 150, UI_COLOR_WHITE, 0, "Stamina: " + (character.stamina || 0) + "/" + (character.maxStamina || 0), false);
    CSB.TextOutToScreen(20, 170, UI_COLOR_WHITE, 0, "Mana: " + (character.mana || 0) + "/" + (character.maxMana || 0), false);
  }
  
  if (ShowConfirm("Character Actions", "View Inventory?")) {
    InventoryScreen(charIndex);
  }
}

function CharacterCreationScreen(slotIndex) {
  // New character creation
  console.log('CharacterCreationScreen: Creating character in slot ' + slotIndex);
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(80, 20, UI_COLOR_WHITE, 0, "CREATE CHARACTER", false);
    CSB.TextOutToScreen(20, 60, UI_COLOR_WHITE, 0, "Enter character name:", false);
  }
  
  var charName = ShowPrompt("Character Creation", "Enter name for character " + (slotIndex + 1) + ":", "");
  
  if (charName && charName.length > 0) {
    // Initialize character structure
    if (!CSB.d) CSB.d = {};
    if (!CSB.d.hero) CSB.d.hero = [];
    if (!CSB.d.hero[slotIndex]) CSB.d.hero[slotIndex] = {};
    
    var character = CSB.d.hero[slotIndex];
    character.name = charName;
    character.level = 1;
    character.health = 100;
    character.maxHealth = 100;
    character.stamina = 100;
    character.maxStamina = 100;
    character.mana = 50;
    character.maxMana = 50;
    character.strength = 10;
    character.dexterity = 10;
    character.intelligence = 10;
    character.wisdom = 10;
    character.vitality = 10;
    character.luck = 10;
    
    ShowAlert("Character Created", charName + " has been created successfully!");
    CharacterStatsDisplay(slotIndex);
  } else {
    ShowAlert("Invalid Name", "Character name cannot be empty.");
    return CharacterCreationScreen(slotIndex);
  }
}

// ========================================
// Inventory UI Screens - MISSING
// ========================================

function InventoryScreen() {
  // Inventory management
  console.log('InventoryScreen: Showing inventory management');
  
  if (!CSB.d || !CSB.d.hero || CSB.d.currentCharacterIndex === undefined) {
    ShowAlert("Error", "No character selected.");
    return;
  }
  
  var charIndex = CSB.d.currentCharacterIndex;
  var character = CSB.d.hero[charIndex];
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(120, 20, UI_COLOR_WHITE, 0, "INVENTORY", false);
    CSB.TextOutToScreen(20, 50, UI_COLOR_WHITE, 0, character.name + "'s Items:", false);
  }
  
  // Display inventory items
  var inventory = character.inventory || [];
  for (var i = 0; i < Math.min(inventory.length, 10); i++) {
    var item = inventory[i];
    var itemName = item ? item.name : "Empty Slot";
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(40, 70 + i * 12, UI_COLOR_WHITE, 0, (i + 1) + ". " + itemName, false);
    }
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(20, 180, UI_COLOR_WHITE, 0, "1. Use Item  2. Equip  3. Drop  4. Back", false);
  }
  
  var choice = ShowPrompt("Inventory", "Enter choice (1-4):", "");
  
  switch (choice) {
    case '1':
      UseItemScreen(charIndex);
      break;
    case '2':
      EquipItemScreen(charIndex);
      break;
    case '3':
      DropItemScreen(charIndex);
      break;
    case '4':
      return;
    default:
      ShowAlert("Invalid Choice", "Please enter 1, 2, 3, or 4.");
      return InventoryScreen();
  }
}

function DisplayInventory(charIndex) {
  // Show character inventory
  console.log('DisplayInventory: Showing inventory for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var inventory = character.inventory || [];
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 20, UI_COLOR_WHITE, 0, "INVENTORY", false);
    CSB.TextOutToScreen(20, 50, UI_COLOR_WHITE, 0, character.name + "'s Items:", false);
  }
  
  for (var i = 0; i < inventory.length; i++) {
    var item = inventory[i];
    var itemName = item ? item.name : "Empty";
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(40, 70 + i * 12, UI_COLOR_WHITE, 0, (i + 1) + ". " + itemName, false);
    }
  }
  
  ShowAlert("Inventory", "Press OK to return.");
}

function UseItemScreen(charIndex) {
  // Use item from inventory
  var itemSlot = ShowPrompt("Use Item", "Enter item number to use:", "");
  var itemIndex = parseInt(itemSlot) - 1;
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var inventory = character.inventory || [];
  
  if (itemIndex >= 0 && itemIndex < inventory.length && inventory[itemIndex]) {
    var item = inventory[itemIndex];
    if (item && item.type === "consumable") {
      // Apply item effects
      if (item.effect === "heal") {
        character.health = Math.min(character.health + item.value, character.maxHealth);
        ShowAlert("Item Used", character.name + " used " + item.name + " and restored " + item.value + " HP.");
        // Remove consumable item
        inventory.splice(itemIndex, 1);
      } else {
        ShowAlert("Item Used", character.name + " used " + item.name + ".");
        inventory.splice(itemIndex, 1);
      }
    } else {
      ShowAlert("Cannot Use", "This item cannot be used directly.");
    }
  } else {
    ShowAlert("Invalid Item", "Item not found in inventory.");
  }
}

function EquipItem(charIndex, itemIndex, slot) {
  // Equip item to slot
  console.log('EquipItem: Equipping item ' + itemIndex + ' to slot ' + slot + ' for character ' + charIndex);
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var inventory = character.inventory || [];
  
  if (itemIndex >= 0 && itemIndex < inventory.length && inventory[itemIndex]) {
    var item = inventory[itemIndex];
    if (item && item.type === "equipment") {
      // Equip item to specified slot
      if (!character.equipment) character.equipment = {};
      character.equipment[slot] = item;
      
      // Remove from inventory
      inventory.splice(itemIndex, 1);
      
      ShowAlert("Item Equipped", character.name + " equipped " + item.name + " to " + slot + ".");
    } else {
      ShowAlert("Cannot Equip", "This item cannot be equipped.");
    }
  } else {
    ShowAlert("Invalid Item", "Item not found in inventory.");
  }
}

function EquipItemScreen(charIndex) {
  // Equip item interface
  var itemSlot = ShowPrompt("Equip Item", "Enter item number to equip:", "");
  var itemIndex = parseInt(itemSlot) - 1;
  
  var slotType = ShowPrompt("Equipment Slot", "Enter slot (head/chest/weapon/shield):", "");
  
  EquipItem(charIndex, itemIndex, slotType);
}

function DropItemScreen(charIndex) {
  // Drop item from inventory
  var itemSlot = ShowPrompt("Drop Item", "Enter item number to drop:", "");
  var itemIndex = parseInt(itemSlot) - 1;
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var inventory = character.inventory || [];
  
  if (itemIndex >= 0 && itemIndex < inventory.length && inventory[itemIndex]) {
    var item = inventory[itemIndex];
    if (ShowConfirm("Drop Item", "Really drop " + item.name + "?")) {
      inventory.splice(itemIndex, 1);
      ShowAlert("Item Dropped", item.name + " has been dropped.");
    }
  } else {
    ShowAlert("Invalid Item", "Item not found in inventory.");
  }
}

// ========================================
// Spell System UI Screens - MISSING
// ========================================

function SpellScreen() {
  // Spell management interface
  console.log('SpellScreen: Showing spell management');
  
  if (!CSB.d || !CSB.d.hero || CSB.d.currentCharacterIndex === undefined) {
    ShowAlert("Error", "No character selected.");
    return;
  }
  
  var charIndex = CSB.d.currentCharacterIndex;
  var character = CSB.d.hero[charIndex];
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(120, 20, UI_COLOR_WHITE, 0, "SPELL BOOK", false);
    CSB.TextOutToScreen(20, 50, UI_COLOR_WHITE, 0, character.name + "'s Spells:", false);
  }
  
  // Display spell list
  DisplaySpellList(charIndex);
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(20, 180, UI_COLOR_WHITE, 0, "1. Cast Spell  2. Learn Spell  3. Back", false);
  }
  
  var choice = ShowPrompt("Spell Book", "Enter choice (1-3):", "");
  
  switch (choice) {
    case '1':
      CastSpellScreen(charIndex);
      break;
    case '2':
      LearnSpellScreen(charIndex);
      break;
    case '3':
      return;
    default:
      ShowAlert("Invalid Choice", "Please enter 1, 2, or 3.");
      return SpellScreen();
  }
}

function DisplaySpellList(charIndex) {
  // Show character spells
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var spells = character.spells || [];
  
  for (var i = 0; i < Math.min(spells.length, 8); i++) {
    var spell = spells[i];
    var spellName = spell ? spell.name : "Empty Slot";
    var manaCost = spell ? spell.manaCost : 0;
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(40, 70 + i * 12, UI_COLOR_WHITE, 0, (i + 1) + ". " + spellName + " (MP: " + manaCost + ")", false);
    }
  }
}

function GetSpellSlots(charIndex) {
  // Get available spell slots
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return 0;
  }
  
  var character = CSB.d.hero[charIndex];
  var level = character.level || 1;
  var intelligence = character.intelligence || 10;
  
  // Spell slots based on level and intelligence
  return Math.floor((level + intelligence) / 5);
}

function GetKnownSpells(charIndex) {
  // Get list of known spells
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return [];
  }
  
  return CSB.d.hero[charIndex].spells || [];
}

function AddKnownSpell(charIndex, spell) {
  // Add spell to known list
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return false;
  }
  
  var character = CSB.d.hero[charIndex];
  if (!character.spells) character.spells = [];
  
  // Check if spell already known
  for (var i = 0; i < character.spells.length; i++) {
    if (character.spells[i] && character.spells[i].name === spell.name) {
      return false; // Already known
    }
  }
  
  // Add to spell list
  character.spells.push({
    name: spell.name,
    manaCost: spell.manaCost || 10,
    level: spell.level || 1,
    effect: spell.effect || "unknown",
    cooldown: 0
  });
  
  return true;
}

function GetSpellManaCost(spell) {
  // Get mana cost for spell
  if (spell && spell.manaCost !== undefined) {
    return spell.manaCost;
  }
  return 10; // Default cost
}

function IsSpellInCooldown(charIndex, spell) {
  // Check spell cooldown
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    return false;
  }
  
  var character = CSB.d.hero[charIndex];
  var spells = character.spells || [];
  
  for (var i = 0; i < spells.length; i++) {
    if (spells[i] && spells[i].name === spell.name && spells[i].cooldown > 0) {
      return true;
    }
  }
  
  return false;
}

function CastSpellScreen(charIndex) {
  // Spell casting interface
  var spellSlot = ShowPrompt("Cast Spell", "Enter spell number:", "");
  var spellIndex = parseInt(spellSlot) - 1;
  
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  var spells = character.spells || [];
  
  if (spellIndex >= 0 && spellIndex < spells.length && spells[spellIndex]) {
    var spell = spells[spellIndex];
    var manaCost = GetSpellManaCost(spell);
    
    if (character.mana < manaCost) {
      ShowAlert("Not Enough Mana", "You need " + manaCost + " MP to cast " + spell.name + ".");
      return;
    }
    
    if (IsSpellInCooldown(charIndex, spell)) {
      ShowAlert("Spell Cooldown", spell.name + " is still cooling down.");
      return;
    }
    
    // Cast the spell
    CastSpell(spellIndex, character);
  } else {
    ShowAlert("Invalid Spell", "Spell not found.");
  }
}

function CastSpell(spellIndex, target) {
  // Cast spell implementation
  console.log('CastSpell: Casting spell ' + spellIndex + ' on target', target);
  
  if (!target || !target.spells || !target.spells[spellIndex]) {
    ShowAlert("Error", "Invalid spell or target.");
    return;
  }
  
  var spell = target.spells[spellIndex];
  var manaCost = GetSpellManaCost(spell);
  
  // Deduct mana
  target.mana = Math.max(0, target.mana - manaCost);
  
  // Set cooldown
  spell.cooldown = 3; // 3 turn cooldown
  
  // Apply spell effect
  switch (spell.effect) {
    case "heal":
      target.health = Math.min(target.health + 20, target.maxHealth);
      ShowAlert("Spell Cast", target.name + " cast " + spell.name + " and restored 20 HP.");
      break;
    case "fireball":
      ShowAlert("Spell Cast", target.name + " cast " + spell.name + " for 30 damage.");
      break;
    case "light":
      ShowAlert("Spell Cast", target.name + " cast " + spell.name + ".");
      break;
    default:
      ShowAlert("Spell Cast", target.name + " cast " + spell.name + ".");
      break;
  }
}

function LearnSpellScreen(charIndex) {
  // Learn new spell interface
  if (!CSB.d || !CSB.d.hero || !CSB.d.hero[charIndex]) {
    ShowAlert("Error", "Character data not found.");
    return;
  }
  
  var character = CSB.d.hero[charIndex];
  
  // Available spells to learn
  var availableSpells = [
    { name: "Heal", manaCost: 5, level: 1, effect: "heal" },
    { name: "Fireball", manaCost: 8, level: 2, effect: "fireball" },
    { name: "Light", manaCost: 3, level: 1, effect: "light" },
    { name: "Shield", manaCost: 6, level: 2, effect: "shield" }
  ];
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 20, UI_COLOR_WHITE, 0, "LEARN SPELL", false);
    CSB.TextOutToScreen(20, 50, UI_COLOR_WHITE, 0, "Available Spells:", false);
  }
  
  for (var i = 0; i < availableSpells.length; i++) {
    var spell = availableSpells[i];
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(40, 70 + i * 12, UI_COLOR_WHITE, 0, (i + 1) + ". " + spell.name + " (MP: " + spell.manaCost + ", Lvl: " + spell.level + ")", false);
    }
  }
  
  var spellSlot = ShowPrompt("Learn Spell", "Enter spell number to learn:", "");
  var spellIndex = parseInt(spellSlot) - 1;
  
  if (spellIndex >= 0 && spellIndex < availableSpells.length) {
    var spell = availableSpells[spellIndex];
    
    if (character.level < spell.level) {
      ShowAlert("Cannot Learn", "You need to be level " + spell.level + " to learn " + spell.name + ".");
      return;
    }
    
    if (AddKnownSpell(charIndex, spell)) {
      ShowAlert("Spell Learned", character.name + " learned " + spell.name + "!");
    } else {
      ShowAlert("Already Known", character.name + " already knows " + spell.name + ".");
    }
  } else {
    ShowAlert("Invalid Spell", "Spell not found.");
  }
}

// ========================================
// Supporting Functions - MISSING
// ========================================

function InitializePresetParty() {
  // Initialize preset party
  console.log('InitializePresetParty: Creating preset party');
  
  if (!CSB.d) CSB.d = {};
  if (!CSB.d.hero) CSB.d.hero = [];
  
  // Create 4 preset characters
  var presetCharacters = [
    {
      name: "Thorin",
      race: "Dwarf",
      class: "Warrior",
      level: 5,
      health: 150,
      maxHealth: 150,
      stamina: 120,
      maxStamina: 120,
      mana: 20,
      maxMana: 20,
      strength: 16,
      dexterity: 12,
      intelligence: 8,
      wisdom: 10,
      vitality: 14,
      luck: 10,
      inventory: [
        { name: "Iron Sword", type: "equipment", slot: "weapon", damage: 15 },
        { name: "Iron Shield", type: "equipment", slot: "shield", defense: 10 },
        { name: "Health Potion", type: "consumable", effect: "heal", value: 50 }
      ],
      equipment: {
        weapon: { name: "Iron Sword", type: "equipment", damage: 15 },
        shield: { name: "Iron Shield", type: "equipment", defense: 10 }
      }
    },
    {
      name: "Elandra",
      race: "Elf",
      class: "Mage",
      level: 4,
      health: 80,
      maxHealth: 80,
      stamina: 80,
      maxStamina: 80,
      mana: 120,
      maxMana: 120,
      strength: 8,
      dexterity: 14,
      intelligence: 18,
      wisdom: 15,
      vitality: 10,
      luck: 12,
      inventory: [
        { name: "Staff of Fire", type: "equipment", slot: "weapon", damage: 8 },
        { name: "Mana Potion", type: "consumable", effect: "mana", value: 30 }
      ],
      equipment: {
        weapon: { name: "Staff of Fire", type: "equipment", damage: 8 }
      },
      spells: [
        { name: "Fireball", manaCost: 8, level: 2, effect: "fireball" },
        { name: "Light", manaCost: 3, level: 1, effect: "light" }
      ]
    },
    {
      name: "Gorath",
      race: "Human",
      class: "Rogue",
      level: 3,
      health: 100,
      maxHealth: 100,
      stamina: 110,
      maxStamina: 110,
      mana: 40,
      maxMana: 40,
      strength: 12,
      dexterity: 16,
      intelligence: 10,
      wisdom: 8,
      vitality: 12,
      luck: 14,
      inventory: [
        { name: "Dagger", type: "equipment", slot: "weapon", damage: 10 },
        { name: "Leather Armor", type: "equipment", slot: "chest", defense: 8 }
      ],
      equipment: {
        weapon: { name: "Dagger", type: "equipment", damage: 10 },
        chest: { name: "Leather Armor", type: "equipment", defense: 8 }
      }
    },
    {
      name: "Lyra",
      race: "Human",
      class: "Cleric",
      level: 4,
      health: 110,
      maxHealth: 110,
      stamina: 90,
      maxStamina: 90,
      mana: 80,
      maxMana: 80,
      strength: 10,
      dexterity: 12,
      intelligence: 12,
      wisdom: 16,
      vitality: 13,
      luck: 11,
      inventory: [
        { name: "Mace", type: "equipment", slot: "weapon", damage: 12 },
        { name: "Heal Potion", type: "consumable", effect: "heal", value: 40 }
      ],
      equipment: {
        weapon: { name: "Mace", type: "equipment", damage: 12 }
      },
      spells: [
        { name: "Heal", manaCost: 5, level: 1, effect: "heal" },
        { name: "Shield", manaCost: 6, level: 2, effect: "shield" }
      ]
    }
  ];
  
  // Copy preset characters to game data
  for (var i = 0; i < presetCharacters.length; i++) {
    CSB.d.hero[i] = presetCharacters[i];
  }
  
  // Set current character to first one
  CSB.d.currentCharacterIndex = 0;
  
  ShowAlert("Party Created", "Preset party has been created successfully!");
}

function ListSaveFiles() {
  // List save files
  console.log('ListSaveFiles: Listing save files');
  
  var saveFiles = [];
  
  // Check localStorage for save files
  for (var i = 0; i < 10; i++) {
    var saveKey = "csb_save_" + i;
    var saveData = localStorage.getItem(saveKey);
    
    if (saveData) {
      try {
        var parsed = JSON.parse(saveData);
        saveFiles.push(parsed.name || "Save " + (i + 1));
      } catch (e) {
        saveFiles.push("Save " + (i + 1));
      }
    } else {
      saveFiles.push("Empty");
    }
  }
  
  return saveFiles;
}

function SoundOptions() {
  // Sound volume options
  console.log('SoundOptions: Showing sound options');
  
  var currentVolume = CSB.d ? (CSB.d.soundVolume || 50) : 50;
  
  var newVolume = ShowPrompt("Sound Options", "Current volume: " + currentVolume + "%\nEnter new volume (0-100):", currentVolume.toString());
  
  var volume = parseInt(newVolume);
  if (!isNaN(volume) && volume >= 0 && volume <= 100) {
    if (!CSB.d) CSB.d = {};
    CSB.d.soundVolume = volume;
    ShowAlert("Sound Settings", "Volume set to " + volume + "%.");
  } else {
    ShowAlert("Invalid Volume", "Please enter a number between 0 and 100.");
  }
}

function GraphicsOptions() {
  // Graphics quality options
  console.log('GraphicsOptions: Showing graphics options');
  
  var qualityOptions = ["Low", "Medium", "High"];
  var currentQuality = CSB.d ? (CSB.d.graphicsQuality || "Medium") : "Medium";
  
  if (CSB.DrawFilledRectangle) {
    CSB.DrawFilledRectangle(0, 0, 320, 200, UI_COLOR_BLACK);
  }
  
  if (CSB.TextOutToScreen) {
    CSB.TextOutToScreen(100, 50, UI_COLOR_WHITE, 0, "GRAPHICS OPTIONS", false);
    CSB.TextOutToScreen(50, 80, UI_COLOR_WHITE, 0, "Current quality: " + currentQuality, false);
    CSB.TextOutToScreen(50, 110, UI_COLOR_WHITE, 0, "1. Low", false);
    CSB.TextOutToScreen(50, 130, UI_COLOR_WHITE, 0, "2. Medium", false);
    CSB.TextOutToScreen(50, 150, UI_COLOR_WHITE, 0, "3. High", false);
  }
  
  var choice = ShowPrompt("Graphics Quality", "Enter choice (1-3):", "");
  var choiceIndex = parseInt(choice) - 1;
  
  if (choiceIndex >= 0 && choiceIndex < qualityOptions.length) {
    if (!CSB.d) CSB.d = {};
    CSB.d.graphicsQuality = qualityOptions[choiceIndex];
    ShowAlert("Graphics Settings", "Graphics quality set to " + qualityOptions[choiceIndex] + ".");
  } else {
    ShowAlert("Invalid Choice", "Please enter 1, 2, or 3.");
  }
}

function ControlOptions() {
  // Control options
  console.log('ControlOptions: Showing control options');
  
  ShowAlert("Controls", "Arrow Keys: Move\nSpace: Action\nI: Inventory\nS: Spells\nESC: Menu");
}

// Export supporting functions
CSB.InitializePresetParty = InitializePresetParty;
CSB.ListSaveFiles = ListSaveFiles;
