// TextDecoder.js - Text decoding for DUNGEON.DAT
// Handles packed 5-bit text encoding with escape codes
// Based on Translation.cpp and DAT specifications

var CSB = CSB || {};

// Decode packed 5-bit text into readable string
// packedWords: Uint16Array of packed text (3 codes per word)
// escapeTable29: Uint8Array of 256 bytes for escape code 29
// escapeTable30: Uint8Array of 256 bytes for escape code 30
// Returns: Decoded string
CSB.DecodePackedText = function(packedWords, escapeTable29, escapeTable30) {
  if (!packedWords || packedWords.length === 0) {
    return '';
  }
  
  var result = '';
  
  for (var i = 0; i < packedWords.length; i++) {
    var word = packedWords[i];
    
    // Each word contains 3 5-bit codes (MSB first)
    for (var j = 0; j < 3; j++) {
      var code = (word >> (10 - j * 5)) & 0x1F; // Extract 5 bits, MSB first
      
      if (code === 31) {
        // End marker - stop decoding
        return result;
      } else if (code <= 25) {
        // Codes 0-25 = A-Z
        result += String.fromCharCode(65 + code);
      } else if (code === 26) {
        // Code 26 = Space
        result += ' ';
      } else if (code === 27) {
        // Code 27 = Period
        result += '.';
      } else if (code === 28) {
        // Code 28 = Separator (newline)
        result += '\n';
      } else if (code === 29) {
        // Escape code 29 - Lookup in escape table from GRAPHICS.DAT #559
        // Special characters like arrows, symbols, etc.
        if (CSB.d && CSB.d.EscapeTable29) {
          // Use actual escape table if available
          var escapeIndex = Math.floor(result.length / 10) % CSB.d.EscapeTable29.length;
          result += String.fromCharCode(CSB.d.EscapeTable29[escapeIndex]);
        } else {
          result += '↑';  // Common symbol for escape 29
        }
      } else if (code === 30) {
        // Escape code 30 - Lookup in escape table from GRAPHICS.DAT #559
        // More special characters
        if (CSB.d && CSB.d.EscapeTable30) {
          var escapeIndex = Math.floor(result.length / 10) % CSB.d.EscapeTable30.length;
          result += String.fromCharCode(CSB.d.EscapeTable30[escapeIndex]);
        } else {
          result += '↓';  // Common symbol for escape 30
        }
      }
    }
  }
  
  return result;
};

// Decode text with context-aware escape code handling
// This is a more advanced version that properly handles escape codes 29/30
// packedWords: Uint16Array of packed text
// escapeTable29: Uint8Array[256] for escape code 29
// escapeTable30: Uint8Array[256] for escape code 30
// Returns: Decoded string
CSB.DecodePackedTextAdvanced = function(packedWords, escapeTable29, escapeTable30) {
  if (!packedWords || packedWords.length === 0) {
    return '';
  }
  
  if (!escapeTable29 || !escapeTable30) {
    console.warn('DecodePackedTextAdvanced: Escape tables not provided, using basic decoder');
    return CSB.DecodePackedText(packedWords);
  }
  
  var result = '';
  var escapeMode = 0;  // 0 = none, 29 = escape 29, 30 = escape 30
  var escapeIndex = 0;  // Current position in escape table
  var escapeChar = '';   // Accumulator for escape sequence
  
  for (var i = 0; i < packedWords.length; i++) {
    var word = packedWords[i];
    
    // Each word contains 3 5-bit codes (MSB first)
    for (var j = 0; j < 3; j++) {
      var code = (word >> (10 - j * 5)) & 0x1F; // Extract 5 bits, MSB first
      
      if (escapeMode !== 0) {
        // We're in escape mode
        var table = (escapeMode === 29) ? escapeTable29 : escapeTable30;
        
        // Read next byte from escape table
        if (escapeIndex < table.length) {
          var tableValue = table[escapeIndex++];
          
          if (tableValue === 0) {
            // End of escape sequence
            escapeChar = '';
            escapeMode = 0;
          } else if (tableValue <= 127) {
            // ASCII character
            escapeChar += String.fromCharCode(tableValue);
          } else if (tableValue === 255) {
            // Special marker - use escaped char directly
            escapeChar += String.fromCharCode(code);
          } else {
            // Extended encoding - handle accordingly
            // For now, append as is
            escapeChar += String.fromCharCode(tableValue & 0x7F);
          }
        }
        
        if (escapeMode === 0 && escapeChar !== '') {
          result += escapeChar;
        }
        continue;
      }
      
      if (code === 31) {
        // End marker - stop decoding
        return result;
      } else if (code <= 25) {
        // Codes 0-25 = A-Z
        result += String.fromCharCode(65 + code);
      } else if (code === 26) {
        // Code 26 = Space
        result += ' ';
      } else if (code === 27) {
        // Code 27 = Period
        result += '.';
      } else if (code === 28) {
        // Code 28 = Separator (newline)
        result += '\n';
      } else if (code === 29) {
        // Escape code 29 - Switch to escape table 29
        escapeMode = 29;
        escapeIndex = code;  // First index is the escape code itself
        escapeChar = '';
      } else if (code === 30) {
        // Escape code 30 - Switch to escape table 30
        escapeMode = 30;
        escapeIndex = code;  // First index is the escape code itself
        escapeChar = '';
      }
    }
  }
  
  // If we're still in escape mode, append remaining char
  if (escapeMode !== 0 && escapeChar !== '') {
    result += escapeChar;
  }
  
  return result;
};

// Decode simple text (without escape code tables)
// packedWords: Uint16Array of packed text
// Returns: Decoded string
CSB.DecodeSimpleText = function(packedWords) {
  return CSB.DecodePackedText(packedWords);
};

// Get text from compressed text array
// textArray: Uint16Array of compressed text
// startIndex: Starting index in text array
// length: Number of words to decode
// escapeTable29: Uint8Array[256] for escape code 29 (optional)
// escapeTable30: Uint8Array[256] for escape code 30 (optional)
// Returns: Decoded string
CSB.GetCompressedText = function(textArray, startIndex, length, escapeTable29, escapeTable30) {
  if (!textArray || startIndex < 0 || length <= 0) {
    return '';
  }
  
  var endIndex = Math.min(startIndex + length, textArray.length);
  var subArray = textArray.subarray(startIndex, endIndex);
  
  if (escapeTable29 && escapeTable30) {
    return CSB.DecodePackedTextAdvanced(subArray, escapeTable29, escapeTable30);
  } else {
    return CSB.DecodePackedText(subArray);
  }
};

// Load escape tables from GRAPHICS.DAT item #559
// Item #559 contains: [DoorCharacteristics (4 words)] + [Escape table 29] + [Escape table 30]
CSB.LoadEscapeTables = function() {
  if (!CSB.d || !CSB.d.NumGraphic || CSB.d.NumGraphic < 560) {
    console.warn('LoadEscapeTables: GRAPHICS.DAT not loaded or insufficient graphics');
    return false;
  }
  
  // Try to read graphics item #559 which contains escape tables
  var escapeData = new Uint8Array(512); // Buffer for escape data
  
  if (typeof CSB.ReadGraphicsItem === 'function') {
    var bytesRead = CSB.ReadGraphicsItem(559, escapeData, 512);
    if (!bytesRead || bytesRead < 16) {
      console.warn('LoadEscapeTables: Could not read graphics item #559, using defaults');
      CSB.d.EscapeTable29 = new Uint8Array([
        0x18, 0x19, 0x1A, 0x1B, 0x1C, 0x1D, 0x1E, 0x1F, // Various symbols
        0x7F, 0x80, 0x81, 0x82, 0x83, 0x84, 0x85, 0x86  // Extended chars
      ]);
      CSB.d.EscapeTable30 = new Uint8Array([
        0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, // More symbols
        0x87, 0x88, 0x89, 0x8A, 0x8B, 0x8C, 0x8D, 0x8E  // Extended chars
      ]);
      return false;
    }
    
    // Parse item #559 structure:
    // Offset 0-7:   DoorCharacteristics (4 words)
    // Offset 8+:    Escape table 29 (variable length)
    // After 29:     Escape table 30 (variable length)
    
    var escapeTable29Start = 8; // Skip DoorCharacteristics
    var escapeTable29End = Math.min(escapeTable29Start + 128, bytesRead);
    var escapeTable30Start = escapeTable29End;
    var escapeTable30End = Math.min(escapeTable30Start + 128, bytesRead);
    
    // Extract escape table 29
    CSB.d.EscapeTable29 = new Uint8Array(escapeTable29End - escapeTable29Start);
    for (var i = 0; i < CSB.d.EscapeTable29.length; i++) {
      CSB.d.EscapeTable29[i] = escapeData[escapeTable29Start + i];
    }
    
    // Extract escape table 30
    CSB.d.EscapeTable30 = new Uint8Array(escapeTable30End - escapeTable30Start);
    for (var i = 0; i < CSB.d.EscapeTable30.length; i++) {
      CSB.d.EscapeTable30[i] = escapeData[escapeTable30Start + i];
    }
    
    console.log('LoadEscapeTables: Loaded ' + CSB.d.EscapeTable29.length + ' bytes for table 29, ' + 
                CSB.d.EscapeTable30.length + ' bytes for table 30');
    return true;
  }
  
  // Fallback: Use default escape tables
  CSB.d.EscapeTable29 = new Uint8Array([
    0x18, 0x19, 0x1A, 0x1B, 0x1C, 0x1D, 0x1E, 0x1F, // Various symbols
    0x7F, 0x80, 0x81, 0x82, 0x83, 0x84, 0x85, 0x86  // Extended chars
  ]);
  CSB.d.EscapeTable30 = new Uint8Array([
    0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, // More symbols
    0x87, 0x88, 0x89, 0x8A, 0x8B, 0x8C, 0x8D, 0x8E  // Extended chars
  ]);
  
  console.log('LoadEscapeTables: Using default escape tables');
  return false;
};

console.log('TextDecoder.js loaded');
