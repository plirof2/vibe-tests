// GraphicsItems.js - Corrected graphics item loading for Atari ST/DM format
// NO 2-byte item headers in graphics.dat - data is stored back-to-back
// Based on actual graphics.dat structure and C++ source code
// Version: 2026-01-20-FIX-FORMAT

var CSB = CSB || {};

console.log('GraphicsItems.js: LOADED');
console.log('Version: 2026-01-20-FIX-FORMAT - Corrected for Atari ST/DM format (no 2-byte headers)');

// LoadCharacterBitmapTable - Load character bitmap table from graphic #557
// Graphic #557 (0x022d): 768 bytes
// Used by TextOut functions for character rendering
// Reference: C++ CSBCode.cpp:1820-1821 (d.Pointer12926 = ReadAndExpandGraphic(0x822d, ...))
CSB.LoadCharacterBitmapTable = function() {
  console.log('LoadCharacterBitmapTable: Loading graphic #557 (Character Bitmap Table)...');
  
  if (!CSB.d || !CSB.d.NumGraphic || !CSB.ReadGraphic) {
    console.error('LoadCharacterBitmapTable: Not initialized or ReadGraphic not available');
    return false;
  }
  
  // Read graphic #557 (0x022d = 557)
  // Size: 768 bytes (character bitmap lookup table)
  var charBitmapData = new Uint8Array(768);
  var bytesRead = CSB.ReadGraphic(557, charBitmapData, 768);
  
  if (bytesRead <= 0) {
    console.error('LoadCharacterBitmapTable: Failed to read graphic #557');
    return false;
  }
  
  // Store as CharacterBitmapTable (no header parsing needed)
  CSB.d.CharacterBitmapTable = charBitmapData;
  CSB.d.Pointer12926 = charBitmapData; // Alias for C++ compatibility
  
  console.log('LoadCharacterBitmapTable: Loaded ' + bytesRead + ' bytes as CharacterBitmapTable');
  console.log('LoadCharacterBitmapTable: First 20 bytes: ' + 
    Array.prototype.slice.call(charBitmapData, 0, 20).map(function(b) {
      return '0x' + b.toString(16).padStart(2, '0');
    }).join(' '));
  
  return true;
};

// LoadDoorCharacteristics - Load door characteristics from graphic #559
// Graphic #559 (0x22f): 3086 bytes
// DoorCharacteristics[4] is at offset 3078 (last 8 bytes)
// Note: This is handled by ReadTablesFromGraphicsFile() which loads the entire graphic
// DoorCharacteristics should already be populated by the time this is called
CSB.LoadDoorCharacteristics = function() {
  console.log('LoadDoorCharacteristics: Checking DoorCharacteristics...');
  
  if (CSB.d.DoorCharacteristics && CSB.d.DoorCharacteristics.length === 4) {
    console.log('LoadDoorCharacteristics: DoorCharacteristics already loaded [' + 
      CSB.d.DoorCharacteristics.join(', ') + ']');
    return true;
  }
  
  // If not loaded, try calling ReadTablesFromGraphicsFile()
  // Note: This requires proper initialization order
  if (typeof CSB.ReadTablesFromGraphicsFile === 'function') {
    console.log('LoadDoorCharacteristics: Calling ReadTablesFromGraphicsFile()...');
    CSB.ReadTablesFromGraphicsFile();
    
    // Check again
    if (CSB.d.DoorCharacteristics && CSB.d.DoorCharacteristics.length === 4) {
      console.log('LoadDoorCharacteristics: DoorCharacteristics loaded after ReadTablesFromGraphicsFile() [' + 
        CSB.d.DoorCharacteristics.join(', ') + ']');
      return true;
    }
  }
  
  // If not loaded, just warn but don't fail
  // The door characteristics will be loaded when ReadTablesFromGraphicsFile() is called
  // This is expected initialization order issue
  console.warn('LoadDoorCharacteristics: DoorCharacteristics not available yet');
  console.warn('LoadDoorCharacteristics: Will be loaded when ReadTablesFromGraphicsFile() is called');
  return true;
};

// LoadCriticalGraphicsItems - Load all critical graphics items
// CORRECTED: No 2-byte headers, uses ReadGraphic directly
// Based on actual graphics.dat structure (Atari ST/DM format)
CSB.LoadCriticalGraphicsItems = function() {
  console.log('LoadCriticalGraphicsItems: Loading critical graphics items (corrected format)...');
  
  if (!CSB.d || !CSB.d.NumGraphic || !CSB.ReadGraphic) {
    console.error('LoadCriticalGraphicsItems: Not initialized or ReadGraphic not available');
    return false;
  }
  
  // Load Character Bitmap Table (#557, 768 bytes)
  console.log('LoadCriticalGraphicsItems: Loading Character Bitmap Table (#557)...');
  if (!CSB.LoadCharacterBitmapTable()) {
    console.error('LoadCriticalGraphicsItems: Failed to load character bitmap table');
    return false;
  }
  
  // Load DoorCharacteristics
  console.log('LoadCriticalGraphicsItems: Checking DoorCharacteristics...');
  if (!CSB.LoadDoorCharacteristics()) {
    console.warn('LoadCriticalGraphicsItems: DoorCharacteristics not available, may need ReadTablesFromGraphicsFile()');
    // Don't fail - this is expected if ReadTablesFromGraphicsFile() hasn't been called yet
  }
  
  // Verify what we have loaded
  console.log('LoadCriticalGraphicsItems: Loaded items summary:');
  console.log('  CharacterBitmapTable:', CSB.d.CharacterBitmapTable ? 
    'LOADED (' + CSB.d.CharacterBitmapTable.length + ' bytes)' : 'MISSING');
  console.log('  DoorCharacteristics:', CSB.d.DoorCharacteristics ? 
    'LOADED [' + CSB.d.DoorCharacteristics.join(', ') + ']' : 'MISSING');
  
  console.log('LoadCriticalGraphicsItems: Complete');
  return true;
};

// ReadGraphicsItem - Read a specific graphics item by index
// CORRECTED: No header parsing - returns raw data as-is
// Based on actual graphics.dat structure (no 2-byte headers)
CSB.ReadGraphicsItem = function(graphicNum, maxSize) {
  if (maxSize === undefined) {
    maxSize = 999999;
  }
  
  console.log('ReadGraphicsItem: Reading graphic #' + graphicNum + ' (raw data, no header)');
  
  if (!CSB.d || !CSB.d.GraphicCompressedSizes) {
    console.error('ReadGraphicsItem: Not initialized');
    return null;
  }
  
  if (graphicNum < 0 || graphicNum >= CSB.d.NumGraphic) {
    console.error('ReadGraphicsItem: Invalid graphicNum=' + graphicNum);
    return null;
  }
  
  // Get the size from the size table (not from a 2-byte header)
  var size = CSB.d.GraphicDecompressedSizes[graphicNum];
  
  // Read the data
  var dest = new Uint8Array(maxSize);
  var bytesRead = CSB.ReadGraphic(graphicNum, dest, Math.min(size, maxSize));
  
  if (bytesRead <= 0) {
    console.error('ReadGraphicsItem: Failed to read graphic ' + graphicNum);
    return null;
  }
  
  // Return raw data (no header parsing - there is no 2-byte header)
  return dest.subarray(0, bytesRead);
};

// ParseGraphicsItemHeader - REMOVED
// This function was based on incorrect format assumptions
// Graphics.dat has NO 2-byte item headers
// Use ReadGraphicsItem() which returns raw data as-is
CSB.ParseGraphicsItemHeader = function(data) {
  console.warn('ParseGraphicsItemHeader: DEPRECATED - graphics.dat has no 2-byte headers');
  console.warn('ParseGraphicsItemHeader: Use ReadGraphicsItem() which returns raw data directly');
  
  // Return raw data as-is (no header parsing)
  return {
    size: data.length,
    data: data
  };
};

console.log('GraphicsItems.js loaded (corrected format)');
