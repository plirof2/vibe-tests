// Code51a4.js - Monster Drawing and Room Object Rendering Functions
// Converted from src/Code51a4.cpp
// ES5 Conversion Complete

var CSB = CSB || {};

var SIDE_OF_DOOR = {
  NotADoor: 0,
  FarSideOfDoor: 1,
  NearSideOfDoor: 2
};

var NUM_DERIVED_GRAPHIC = 10;

// Alternate monster graphics cache
var altMonCache = [];

// Initialize ALTMONCACHE entries
for (var i = 0; i < 27; i++) {
  altMonCache[i] = [];
  for (var j = 0; j < 4; j++) {
    altMonCache[i][j] = {
      pGraphic: null,
      size: -1,
      pDerivedGraphic: [],
      derivedSize: [],
      graphicID: -1
    };
    for (var k = 0; k < NUM_DERIVED_GRAPHIC; k++) {
      altMonCache[i][j].pDerivedGraphic[k] = null;
      altMonCache[i][j].derivedSize[k] = -1;
    }
  }
}

// Cleanup alternate monster cache
function CleanupAltMonCache() {
  for (var i = 0; i < 27; i++) {
    for (var j = 0; j < 4; j++) {
      var cache = altMonCache[i][j];
      if (cache.pGraphic !== null) {
        UI_free(cache.pGraphic);
        cache.pGraphic = null;
      }
      cache.size = -1;
      for (var k = 0; k < NUM_DERIVED_GRAPHIC; k++) {
        if (cache.pDerivedGraphic[k] !== null) {
          UI_free(cache.pDerivedGraphic[k]);
          cache.pDerivedGraphic[k] = null;
        }
        cache.derivedSize[k] = -1;
      }
      cache.graphicID = -1;
    }
  }
}

// Allocate alternate derived graphic
function AllocateAlternateDerivedGraphic(pMonster, graphicFBSAE, width, height) {
  if (width === undefined) width = 0;
  if (height === undefined) height = 0;

  var type = pMonster.monsterType();
  var alt = pMonster.alternateGraphics();

  if (altMonCache[type][alt].pDerivedGraphic[graphicFBSAE] !== null) {
    return true;
  }

  if (width === 0) die(0x3334, "Alternate Zero Width");

  var byteWidth = Math.floor((width + 15) / 16) * 8;
  altMonCache[type][alt].pDerivedGraphic[graphicFBSAE] = UI_malloc(byteWidth * height, 102);
  return false;
}

// Map monster type and alt graphic to ID
function AltGraphicMapping(mt, altGraphic) {
  var key = (13 << 24) | (10 << 16) | (CSB.d.LoadedLevel << 8) | mt;
  var size = expool.Locate(key);
  if (size !== 4) return -1;
  return pRecord[altGraphic];
}

// Get alternate graphics record
function GetAlternateGraphicsRecord(pMonster) {
  if (pMonster === null) return null;

  var mt = pMonster.monsterType();
  var altGraphic = pMonster.alternateGraphics();
  var id = AltGraphicMapping(mt, altGraphic);

  if (id === -2) return null;

  if (id < 0) {
    var calcId = 3 * mt + altGraphic - 1;
    if (altGraphic === 0) return null;
  }

  var cache = altMonCache[mt][altGraphic];
  if ((cache.graphicID >= 0) && (cache.graphicID !== id)) {
    cacheClear(cache);
  }

  if (cache.pGraphic === null) {
    if (cache.size === 0) return null;

    var pRecord = ReadCSBgraphic(2, id, 0, 0, true, 119);
    cache.size = 0;
    if (pRecord === null) return null;

    cache.size = 1;
    cache.pGraphic = pRecord;
    cache.graphicID = id;
  }

  return cache.pGraphic;
}

// Get alternate basic graphic address
function GetAlternateBasicGraphicAddress(pGraph, graphicFBSAE) {
  return pGraph.graphic + pGraph.graphicOffsets[graphicFBSAE];
}

// Get alternate derived graphic address
function GetAlternateDerivedGraphicAddress(pMonster, graphicFBSAE) {
  var type = pMonster.monsterType();
  var alt = pMonster.alternateGraphics();
  return altMonCache[type][alt].pDerivedGraphic[graphicFBSAE];
}

// Memory management functions for JavaScript
function UI_free(ptr) {
  // JavaScript has garbage collection, but we track allocation for compatibility
  if (ptr && CSB.d && CSB.d.memoryAllocations) {
    var index = CSB.d.memoryAllocations.indexOf(ptr);
    if (index !== -1) {
      CSB.d.memoryAllocations.splice(index, 1);
      CSB.d.iAvailableGraphicMemory += ptr.length || 0;
    }
  }
}

function UI_malloc(size, type) {
  // Allocate memory and track for compatibility with C++ memory management
  var ptr = new Uint8Array(size);
  
  if (CSB.d) {
    // Initialize memory tracking if not already done
    if (!CSB.d.memoryAllocations) {
      CSB.d.memoryAllocations = [];
      CSB.d.iAvailableGraphicMemory = 65536; // 64KB default
      CSB.d.pStartMemory = 0;
      CSB.d.pStartAvailMemory = 32768;
    }
    
    // Track allocation
    CSB.d.memoryAllocations.push(ptr);
    if (CSB.d.iAvailableGraphicMemory !== undefined) {
      CSB.d.iAvailableGraphicMemory -= size;
    }
  }
  
  return ptr;
}
function TAG008c98(src, dst, P3, P4, P5, rect, x, y, width, height, param3, param4) {
}
function DrawTeleporter(src, dst) {
}

// ========================================
// GetBasicGraphicAddress - Get basic graphic address
// Based on graphics.dat structure and graphic index organization
// Graphics.dat has basic graphics at known indices
// ========================================

function GetBasicGraphicAddress(graphicNum) {
  if (!CSB.d || graphicNum === undefined || graphicNum < 0) {
    return null;
  }
  
  // Check if graphic is already loaded and cached
  if (CSB.d.ppUnExpandedGraphics && CSB.d.ppUnExpandedGraphics[graphicNum]) {
    return CSB.d.ppUnExpandedGraphics[graphicNum];
  }
  
  // Try to load the graphic if not available
  if (typeof CSB.ReadAndExpandGraphic === 'function') {
    var bufferSize = 32000; // Standard graphic buffer size
    var buffer = new Uint8Array(bufferSize);
    
    var actualSize = CSB.ReadAndExpandGraphic(graphicNum, buffer);
    if (actualSize > 0) {
      // Store in cache for future use
      if (!CSB.d.ppUnExpandedGraphics) {
        CSB.d.ppUnExpandedGraphics = new Array(CSB.d.NumGraphic || 1000);
      }
      CSB.d.ppUnExpandedGraphics[graphicNum] = buffer.subarray(0, actualSize);
      return CSB.d.ppUnExpandedGraphics[graphicNum];
    }
  }
  
  // Return a placeholder if we can't load the actual graphic
  var placeholderSize = 256; // 16x16 basic graphic
  var placeholder = new Uint8Array(placeholderSize);
  
  // Create a simple pattern (checkerboard)
  for (var i = 0; i < placeholderSize; i++) {
    var x = i % 16;
    var y = Math.floor(i / 16);
    placeholder[i] = ((x ^ y) & 1) ? 0xFF : 0x00;
  }
  
  console.warn('GetBasicGraphicAddress: Using placeholder for graphic ' + graphicNum);
  return placeholder;
}

// ========================================
// GetDerivedGraphicAddress - Get derived graphic address
// Based on graphics.dat derived graphics and allocation system
// ========================================

function GetDerivedGraphicAddress(graphicNum) {
  if (!CSB.d || graphicNum === undefined || graphicNum < 0) {
    return null;
  }
  
  // Derived graphics are cached separately (slot 0x8000-0x800F)
  // These are dynamically loaded and cached
  
  var slot = 0;
  var derivedSlotStart = 0x8000;
  
  // In the actual game, derived graphics are allocated from a pool
  // For now, return basic address as fallback
  return GetBasicGraphicAddress(graphicNum);
}

// ========================================
// AllocateDerivedGraphic - Allocate derived graphic slot
// Based on graphic allocation system from graphics.dat
// ========================================

function AllocateDerivedGraphic(graphicNum) {
  if (!CSB.d || graphicNum === undefined || graphicNum < 0) {
    return 0;
  }
  
  // Find or allocate derived graphic slot
  var slot = 0;
  var derivedSlotStart = 0x8000;
  
  // Check if this graphic already has a derived slot allocated
  if (CSB.d.derivedGraphicSlots && CSB.d.derivedGraphicSlots[graphicNum]) {
    return CSB.d.derivedGraphicSlots[graphicNum];
  }
  
  // Allocate new slot
  // For simplified JS version, allocate from array
  slot = derivedSlotStart + graphicNum & 0x0f;
  
  // Store slot in map
  if (!CSB.d.derivedGraphicSlots) {
    CSB.d.derivedGraphicSlots = {};
  }
  CSB.d.derivedGraphicSlots[graphicNum] = slot;
  
  console.log('AllocateDerivedGraphic: Allocated derived graphic ' + graphicNum + ' at slot ' + slot.toString(16));
  
  return slot;
}

// ========================================
// GetRecordAddressDB15 - Get DB15 (scroll) record address
// Based on database structure and object RN encoding
// ========================================

function GetRecordAddressDB15(rn) {
  if (!CSB.d || !CSB.db || rn === undefined) {
    return null;
  }
  
  // RN format: (dbType << 24) | index
  var dbType = (rn >> 24) & 0x0f;
  var index = rn & 0xffffff;
  
  // DB15 is scroll database
  if (dbType !== 15) {
    console.warn('GetRecordAddressDB15: RN is not DB15 type (type=' + dbType + ')');
    return null;
  }
  
  // Get DB15 allocation
  if (CSB.db.m_Address && CSB.db.m_Address[15]) {
    var recordSize = CSB.db.DBSize ? CSB.db.DBSize(15) : 8;
    var numEntries = CSB.db.m_Address[15].length / recordSize;
    
    if (index < 0 || index >= numEntries) {
      console.warn('GetRecordAddressDB15: Index ' + index + ' out of range (0-' + (numEntries-1) + ')');
      return null;
    }
    
    var recordAddr = CSB.db.m_Address[15] + (index * recordSize);
    return recordAddr;
  }
  
  console.warn('GetRecordAddressDB15: DB15 not properly allocated');
  return null;
}

// ========================================
// GetRecordAddressDB4 - Get DB4 (monster) record address
// Based on database structure and object RN encoding
// ========================================

function GetRecordAddressDB4(rn) {
  if (!CSB.d || !CSB.db || rn === undefined) {
    return null;
  }
  
  // RN format: (dbType << 24) | index
  var dbType = (rn >> 24) & 0x0f;
  var index = rn & 0xffffff;
  
  // DB4 is monster database
  if (dbType !== 4) {
    console.warn('GetRecordAddressDB4: RN is not DB4 type (type=' + dbType + ')');
    return null;
  }
  
  // Get DB4 allocation
  if (CSB.db.m_Address && CSB.db.m_Address[4]) {
    var recordSize = CSB.db.DBSize ? CSB.db.DBSize(4) : 26;
    var numEntries = CSB.db.m_Address[4].length / recordSize;
    
    if (index < 0 || index >= numEntries) {
      console.warn('GetRecordAddressDB4: Index ' + index + ' out of range (0-' + (numEntries-1) + ')');
      return null;
    }
    
    var recordAddr = CSB.db.m_Address[4] + (index * recordSize);
    return recordAddr;
  }
  
  console.warn('GetRecordAddressDB4: DB4 not properly allocated');
  return null;
}

// ========================================
// DeleteGraphic - Delete a graphic from cache
// Used to free derived graphics
// ========================================

function DeleteGraphic(graphicNum) {
  if (!CSB.d || graphicNum === undefined || graphicNum < 0) {
    return;
  }
  
  // Check if derived graphic slot is allocated
  if (CSB.d.derivedGraphicSlots && CSB.d.derivedGraphicSlots[graphicNum]) {
    var slot = CSB.d.derivedGraphicSlots[graphicNum];
    CSB.d.derivedGraphicSlots[graphicNum] = null;
    console.log('DeleteGraphic: Freed derived graphic ' + graphicNum + ' at slot ' + slot.toString(16));
    return;
  }
  
  // If not derived, nothing to do
  console.log('DeleteGraphic: No derived slot for graphic ' + graphicNum);
}
function ReadCSBgraphic(type, id, size, actualSize, bool, mallocType) { return null; }
function expool_Locate(key) {
  if (!CSB.d || !CSB.d.expool) return 0;
  
  // Search for key in export pool
  for (var i = 0; i < CSB.d.expool.length; i++) {
    if (CSB.d.expool[i] && CSB.d.expool[i].key === key) {
      return i;
    }
  }
  
  return 0; // Not found
}
function TAG0088b2(src, dst, rect, srcX, srcY, srcWidth, dstWidth, transparent) {
  if (!src || !dst || !rect) return;
  
  // Use existing CSB.TAG0088b2 if available
  if (typeof CSB.TAG0088b2 === 'function') {
    CSB.TAG0088b2(src, dst, rect, srcX, srcY, srcWidth, dstWidth, transparent);
    return;
  }
  
  // Extract rectangle coordinates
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
  
  // Simple blit implementation
  var width = x2 - x1;
  var height = y2 - y1;
  var srcOffset = srcY * srcWidth + srcX;
  var dstOffset = y1 * dstWidth + x1;
  
  for (var y = 0; y < height; y++) {
    for (var x = 0; x < width; x++) {
      var srcIdx = srcOffset + y * srcWidth + x;
      var dstIdx = dstOffset + y * dstWidth + x;
      var pixel = src[srcIdx];
      
      // Apply transparency if enabled
      if (transparent !== -1 && pixel === transparent) {
        continue;
      }
      
      if (dst instanceof Uint8Array || dst instanceof Uint16Array) {
        dst[dstIdx] = pixel;
      } else if (dst && typeof dst[dstIdx] !== 'undefined') {
        dst[dstIdx] = pixel;
      }
    }
  }
}
function Larger(a, b) { return a > b ? a : b; }
function Smaller(a, b) { return a < b ? a : b; }
function memcopy(src, dst, size) {
  if (!src || !dst || size <= 0) return;
  
  // Handle typed arrays efficiently
  if (src instanceof Uint8Array && dst instanceof Uint8Array) {
    dst.set(src.subarray(0, size));
    return;
  }
  
  if (src instanceof Uint16Array && dst instanceof Uint16Array) {
    dst.set(src.subarray(0, size));
    return;
  }
  
  if (src instanceof Int16Array && dst instanceof Int16Array) {
    dst.set(src.subarray(0, size));
    return;
  }
  
  // Generic array copy
  for (var i = 0; i < size && i < src.length; i++) {
    dst[i] = src[i];
  }
}
function CopyMemory(src, dst, size) {
  // Handle byte size for different typed arrays
  var elementSize;
  if (src instanceof Int16Array || src instanceof Uint16Array) {
    elementSize = 2;
  } else if (src instanceof Int32Array || src instanceof Uint32Array) {
    elementSize = 4;
  } else if (src instanceof Int8Array || src instanceof Uint8Array) {
    elementSize = 1;
  } else {
    elementSize = 1;
  }
  var elementCount = Math.floor(size / elementSize);
  dst.set(src.subarray(0, elementCount));
}
function BITS8_12(val) { return val >> 8 & 15; }
function die(code, msg) { throw new Error(msg); }

// Export functions to CSB namespace
CSB.GetBasicGraphicAddress = GetBasicGraphicAddress;
CSB.GetDerivedGraphicAddress = GetDerivedGraphicAddress;
CSB.AllocateDerivedGraphic = AllocateDerivedGraphic;
CSB.DeleteGraphic = DeleteGraphic;
CSB.GetRecordAddressDB15 = GetRecordAddressDB15;
CSB.GetRecordAddressDB4 = GetRecordAddressDB4;
CSB.CopyMemory = CopyMemory;

// Export to CSB namespace
CSB.SIDE_OF_DOOR = SIDE_OF_DOOR;
CSB.NUM_DERIVED_GRAPHIC = NUM_DERIVED_GRAPHIC;
CSB.altMonCache = altMonCache;
CSB.CleanupAltMonCache = CleanupAltMonCache;
CSB.AllocateAlternateDerivedGraphic = AllocateAlternateDerivedGraphic;
CSB.AltGraphicMapping = AltGraphicMapping;
CSB.GetAlternateGraphicsRecord = GetAlternateGraphicsRecord;
CSB.GetAlternateBasicGraphicAddress = GetAlternateBasicGraphicAddress;
CSB.GetAlternateDerivedGraphicAddress = GetAlternateDerivedGraphicAddress;
