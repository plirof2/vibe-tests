// ========================================
// SetDerivedGraphicCacheIndex - Set derived graphic cache index
// From CSBCode.cpp:532
// Phase 86 - Full implementation
// ========================================

function SetDerivedGraphicCacheIndex(graphicNum, index) {
  if (!CSB.d || !CSB.d.pDerivedGraphicCacheIndex) {
    return;
  }
  
  // Check for duplicate definition
  if ((index !== -1) && (CSB.d.pDerivedGraphicCacheIndex[graphicNum] !== -1)) {
    console.warn('WARNING: Doubly defined graphic Index Graphic=0x' + 
      graphicNum.toString(16).toUpperCase());
    // In original, UI_MessageBox would be called here
  }
  
  CSB.d.pDerivedGraphicCacheIndex[graphicNum] = index;
  
  // The sizes of the first four graphics are wired into code
  // We must not forget their sizes even when graphic is deleted
  if ((index === -1) && (graphicNum > 3) && CSB.d.pwDerivedGraphicSizes) {
    CSB.d.pwDerivedGraphicSizes[graphicNum] = 0;
  }
}

// ========================================
// GetDerivedGraphicCacheIndex - Get derived graphic cache index
// From CSBCode.cpp:527
// Phase 86 - Full implementation
// ========================================

function GetDerivedGraphicCacheIndex(graphicNum) {
  if (!CSB.d || !CSB.d.pDerivedGraphicCacheIndex) {
    return -1;
  }
  return CSB.d.pDerivedGraphicCacheIndex[graphicNum] || -1;
}

// ========================================
// GetDerivedGraphicAddress - Get cached derived graphic
// From CSBCode.cpp:11469
// Phase 86 - Full implementation
// ========================================

function GetDerivedGraphicAddress(graphicNum) {
  if (!CSB.d || !CSB.d.pGraphicCachePointers) {
    return null;
  }
  
  var cacheIndex = GetDerivedGraphicCacheIndex(graphicNum);
  
  if (cacheIndex === -1 || cacheIndex === null || cacheIndex === undefined) {
    return null;
  }
  
  var bitmap = CSB.d.pGraphicCachePointers[cacheIndex];
  
  if (!bitmap) {
    return null;
  }
  
  // DECORATION_DESC has 12 byte header, so add offset to get to bitmap data
  if (bitmap.subarray) {
    return bitmap.subarray(12);
  } else if (bitmap.byteOffset !== undefined) {
    return new Uint8Array(bitmap.buffer, bitmap.byteOffset + 12, bitmap.length - 12);
  }
  
  return null;
}

// ========================================
// GetDerivedGraphicSize - Get size of derived graphic
// From CSBCode.cpp:496
// Phase 86 - Full implementation
// ========================================

function GetDerivedGraphicSize(graphicNum) {
  if (!CSB.d || !CSB.d.pwDerivedGraphicSizes) {
    return 0;
  }
  return CSB.d.pwDerivedGraphicSizes[graphicNum] || 0;
}

// ========================================
// SetDerivedGraphicSize - Set size of derived graphic
// From CSBCode.cpp:500
// Phase 86 - Full implementation
// ========================================

function SetDerivedGraphicSize(graphicNum, size) {
  if (!CSB.d || !CSB.d.pwDerivedGraphicSizes) {
    return;
  }
  
  // Check for duplicate definition
  if ((CSB.d.pwDerivedGraphicSizes[graphicNum] !== 0) && 
      (GetDerivedGraphicCacheIndex(graphicNum) !== -1)) {
    var oldSize = CSB.d.pwDerivedGraphicSizes[graphicNum];
    console.warn('WARNING: Doubly defined graphic size Graphic=0x' + 
      graphicNum.toString(16).toUpperCase() + 
      ' oldSize=0x' + oldSize.toString(16) + 
      ' newSize=0x' + size.toString(16));
    // In original, UI_MessageBox would be called here
    if (size <= oldSize) {
      return; // Only increase size if new size is larger
    }
    CSB.d.pwDerivedGraphicSizes[graphicNum] = size;
    return;
  }
  
  CSB.d.pwDerivedGraphicSizes[graphicNum] = size;
}

// ========================================
// DeleteGraphic - Delete graphic from cache
// From Graphics.cpp:2086
// Phase 86 - Full implementation (simplified for JS)
// ========================================

function DeleteGraphic(graphicNum) {
  if (!CSB.d) {
    return;
  }
  
  var graphicIndex = -1;
  
  // Check if it's a basic graphic (not derived)
  if ((graphicNum & 0x8000) === 0) {
    // Not a derived graphic - basic graphics don't need deletion in JS
    return;
  } else {
    // Derived graphic
    graphicNum &= 0x7fff;
    graphicIndex = GetDerivedGraphicCacheIndex(graphicNum);
    if (graphicIndex === -1) {
      SetDerivedGraphicSize(graphicNum, 0);
      return;
    }
    SetDerivedGraphicCacheIndex(graphicNum, -1);
  }
  
  if (!CSB.d.pGraphicCachePointers) {
    return;
  }
  
  // Get pointer to graphic to delete
  var pgThis = CSB.d.pGraphicCachePointers[graphicIndex];
  
  // Clear the cache entry
  CSB.d.pGraphicCachePointers[graphicIndex] = null;
  
  // In original code, there's complex linked list management here
  // For JavaScript, we simply let the garbage collector handle it
  // by setting to null
  
  // Update available memory tracking (simplified for JS)
  if (CSB.d.iAvailableGraphicMemory !== undefined && pgThis) {
    var size = pgThis.length || 0;
    CSB.d.iAvailableGraphicMemory += size;
  }
}

// ========================================
// GetExpandedGraphicBuffer - Get buffer for expanded graphic
// From Graphics.cpp:2282
// Phase 86 - Simplified implementation for JS
// ========================================

function GetExpandedGraphicBuffer(size) {
  // Size must include 4 bytes for length of allocated space
  // Return value points at longword at front containing size
  
  // For JavaScript, we allocate a Uint8Array and store the size
  // This is simplified compared to the complex memory management in C++
  
  var buffer = new Uint8Array(size);
  
  // Create a simple wrapper to store the size
  var wrapper = {
    buffer: buffer,
    size: size
  };
  
  return wrapper;
}

// ========================================
// AllocateDerivedGraphic - Allocate derived graphic for caching
// From CSBCode.cpp:11420
// Phase 86 - Full implementation (simplified for JS)
// ========================================

function AllocateDerivedGraphic(graphicNum) {
  if (!CSB.d) {
    return false;
  }
  
  var cacheIndex = -1;
  var bufferSize = 0;
  var pqA3 = null;
  
  // Check if already allocated
  if (GetDerivedGraphicCacheIndex(graphicNum) !== -1) {
    return true; // Already exists
  }
  
  // Calculate buffer size
  bufferSize = GetDerivedGraphicSize(graphicNum) + 16;
  
  // Get expanded graphic buffer (simplified - just allocates)
  pqA3 = GetExpandedGraphicBuffer(bufferSize);
  
  // Find free cache slot
  var NumExpandedGraphics = 730; // From data.js
  for (cacheIndex = 0; cacheIndex < NumExpandedGraphics; cacheIndex++) {
    if (CSB.d.pGraphicCachePointers && CSB.d.pGraphicCachePointers[cacheIndex] === null) {
      break;
    }
  }
  
  if (cacheIndex >= NumExpandedGraphics) {
    console.error('No space for ExpandedGraphic');
    return false;
  }
  
  SetDerivedGraphicCacheIndex(graphicNum, cacheIndex);
  
  // Store the buffer in cache
  if (CSB.d.pGraphicCachePointers && pqA3 && pqA3.buffer) {
    CSB.d.pGraphicCachePointers[cacheIndex] = pqA3.buffer;
  }
  
  // Set graphic number (with 0x8000 flag for derived graphics)
  if (pqA3.buffer && pqA3.buffer[0] !== undefined) {
    var graphicWithFlag = graphicNum | 0x8000;
    pqA3.buffer[0] = graphicWithFlag & 0xFF;
    pqA3.buffer[1] = (graphicWithFlag >> 8) & 0xFF;
  }
  
  return false; // Newly allocated
}

// Export all new functions
CSB.GetDerivedGraphicCacheIndex = GetDerivedGraphicCacheIndex;
CSB.GetDerivedGraphicAddress = GetDerivedGraphicAddress;
CSB.GetDerivedGraphicSize = GetDerivedGraphicSize;
CSB.SetDerivedGraphicSize = SetDerivedGraphicSize;
CSB.DeleteGraphic = DeleteGraphic;
CSB.GetExpandedGraphicBuffer = GetExpandedGraphicBuffer;
CSB.AllocateDerivedGraphic = AllocateDerivedGraphic;
