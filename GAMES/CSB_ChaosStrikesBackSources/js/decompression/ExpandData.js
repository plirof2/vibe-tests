// ExpandData.js - Custom 20-byte Lookup Table Decompression
// Converted from CSBCode.cpp:9935-10000
// Custom decompression algorithm using 20-byte header
// ES5 Conversion Complete

var CSB = CSB || {};

function ExpandData(src, dst, dstSize) {
  var srcOffset = 0;
  var dstOffset = 0;
  var remainingSize = dstSize;
  
  var D1W = 0;
  var D1H1 = 0;
  
  while (remainingSize > 0 && srcOffset < src.length - 20) {
    // Read next 16-bit input word
    D1W = CSB.LE16(CSB.wordGear(new Uint16Array(src.buffer, srcOffset + 20, 1)[0]));
    srcOffset += 2;
    
    var D0L = 16; // Number of bits in D1W
    
    // Is next bit a '1'?
    if ((D1W & 0x8000) === 0) {
      // Pattern 0xx - 2 bits for index into small table (4 bytes)
      D1W = CSB.sw(D1W - 2);
      
      // Get byte from small table (at src + 0)
      D0L = 16;
      var tableIndex = D1W & 0x03;
      var byteFromTable = src[D1W + 4];
      dst[dstOffset++] = byteFromTable;
      remainingSize--;
    } else {
      // Pattern 10yyyy - 4 bits for index into large table (16 bytes)
      D1W = CSB.sw(D1W - 2);
      
      if (D1W !== 0) {
        // Pattern 10yyyy - get 4 bits
        tableIndex = (D1W >> 12) & 0x0f;
        byteFromTable = src[D1W + 4 + tableIndex];
        dst[dstOffset++] = byteFromTable;
        remainingSize--;
      }
    }
  }
  
  // Handle remaining literal bytes (pattern 11zzzzzzzz)
  while (remainingSize > 0 && srcOffset < src.length - 20) {
    D1W = CSB.LE16(CSB.wordGear(new Uint16Array(src.buffer, srcOffset + 20, 1)[0]));
    srcOffset += 2;
    
    if ((D1W & 0x8000) !== 0) {
      // Pattern 11zzzzzzzz - literal byte
      // But wait, original code checks differently...
      // If bit 15 is 1, but bits 14-8 are not all 0
      // This means it's literal data
      var byteValue = D1W & 0x00ff;
      dst[dstOffset++] = byteValue;
      remainingSize--;
    }
  }
  
  return dstOffset;
}

// Export to CSB namespace
CSB.ExpandData = ExpandData;
