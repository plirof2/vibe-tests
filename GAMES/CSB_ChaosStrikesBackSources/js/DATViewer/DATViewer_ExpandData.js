// ExpandData.js - Custom 20-byte Lookup Table Decompression
// Converted from CSBCode.cpp:9917-10000
// Custom decompression algorithm using 20-byte header
// ES5 Conversion Complete

var CSB = CSB || {};

// Internal subroutine for ExpandData - TAG0206f8
// Bits added to D1 and swapped to D1W
// D0 keeps track of number of bits remaining in D1W
function getBitsInternal(numbits, D0, D1, srcArray, srcOffset) {
  var result = 0;
  
  // Get bits from MSB to LSB
  while (numbits > 0) {
    if (D0.bitIndex === 0) {
      // Need to fetch new 16-bit word from source
      if (srcOffset + 1 >= srcArray.length) {
        D0.validBits = 0;
        return result;
      }
      
      // Read 16-bit word and swap bytes (LE16)
      var lowByte = srcArray[srcOffset];
      var highByte = srcArray[srcOffset + 1];
      D1.bits = lowByte | (highByte << 8);
      srcOffset += 2;
      D0.bitIndex = 16;
    }
    
    // Extract MSB and shift
    var bit = (D1.bits & 0x8000) ? 1 : 0;
    result = (result << 1) | bit;
    
    // Shift accumulator left
    D1.bits = (D1.bits << 1) & 0xFFFF;
    D0.bitIndex--;
    numbits--;
  }
  
  return result;
}

// ExpandData - Custom 20-byte lookup table decompression
// Header structure:
// - Table 1: 4 bytes (at offset 0) - decodes pattern 0xx
// - Table 2: 16 bytes (at offset 4) - decodes pattern 10yyyy
// Remaining data:
// - 0xx -> index into Table 1 (3 bits after leading 0)
// - 10yyyy -> index into Table 2 (4 bits)
// - 11zzzzzzzz -> literal byte (complex case, usually followed by zeros)
//
// Algorithm processes 16-bit words and decodes bits MSB to LSB:
// - For each bit, checks MSB of current 16-bit word
// - If MSB is 0: pattern 0xx - read 3 bits, use table1
// - If MSB is 1: pattern 10yyyy or 11zzzzzzzz
//   - Read 2 more bits
//   - If value is 00: pattern 11000000... (special case)
//   - If value is non-zero: pattern 10yyyy - read 4 more bits, use table2
//   - If value is non-zero: pattern 11zzzzzzzz - literal byte
//
// Based on CSBCode.cpp:9935-10000
function ExpandData(src, dst, dstSize) {
  console.log('ExpandData: dstSize=' + dstSize);
  
  var srcArray = new Uint8Array(src);
  var dstArray = new Uint8Array(dst);
  
  // Initialize registers
  var A0 = 0;  // Source start (for table1 reference)
  var A2 = 0;  // Destination pointer
  var A3 = 0;  // Source pointer (after 20-byte header)
  var D0 = {bitIndex: 0};  // Bit tracking for D1
  var D1 = {bits: 0};  // Current 16-bit accumulator
  var D7 = dstSize;  // Bytes remaining to decode
  
  // Save source start
  A0 = 0;
  
  // Skip 20-byte header
  A3 = 20;
  
  // Read lookup tables
  var table1 = srcArray.subarray(0, 4);   // 4 bytes at offset 0
  var table2 = srcArray.subarray(4, 20);  // 16 bytes at offset 4
  
  // Main decode loop
  while (D7 > 0 && A3 + 1 < srcArray.length) {
    // tag020714: Start new 16-bit input word
    if (D0.bitIndex === 0) {
      // Read 16-bit word from source and swap bytes (LE16)
      if (A3 + 1 >= srcArray.length) break;
      
      var lowByte = srcArray[A3];
      var highByte = srcArray[A3 + 1];
      D1.bits = lowByte | (highByte << 8);
      A3 += 2;
      D0.bitIndex = 16;
    }
    
    // tag020718: Is MSB a '1'?
    if ((D1.bits & 0x8000) === 0) {
      // MSB is 0 - pattern 0xxx
      // Need 3 more bits for table1 index
      var table1Idx = getBitsInternal(3, D0, D1, srcArray, A3);
      D1.bits = (D1.bits << 3) & 0xFFFF;
      
      // Write byte from table1
      dstArray[A2++] = table1[table1Idx & 0x03];
      D7--;
    } else {
      // MSB is 1 - pattern 10yyyy or 11zzzzzzzz
      // Get 2 more bits
      var twoBits = getBitsInternal(2, D0, D1, srcArray, A3);
      D1.bits = (D1.bits << 2) & 0xFFFF;
      
      // Subtract 2 to check value
      var checkValue = twoBits;
      
      if (checkValue !== 0) {
        // Pattern 10yyyy - get 4 more bits
        var table2Idx = getBitsInternal(4, D0, D1, srcArray, A3);
        D1.bits = (D1.bits << 4) & 0xFFFF;
        
        // Write byte from table2
        dstArray[A2++] = table2[table2Idx & 0x0F];
        D7--;
      } else {
        // Pattern 11zzzzzzzz - check if literal
        D1.bits = (D1.bits << 14) & 0xFFFF;
        
        if (D1.bits !== 0) {
          // Not all zeros - literal byte pattern 11zzzzzzzz
          // The lower 8 bits contain the literal
          var literal = (D1.bits >> 8) & 0xFF;
          dstArray[A2++] = literal;
          D7--;
        } else {
          // Pattern 11000000... - special case
          // Get 3 more bits for table1 index
          var table1IdxSpecial = getBitsInternal(3, D0, D1, srcArray, A3);
          D1.bits = (D1.bits << 3) & 0xFFFF;
          
          // Write byte from table1
          dstArray[A2++] = table1[table1IdxSpecial & 0x03];
          D7--;
        }
      }
    }
  }
  
  console.log('ExpandData: decoded ' + (dstSize - D7) + ' bytes');
  return dstSize - D7;
}

// Export to CSB namespace
CSB.ExpandData = ExpandData;

console.log('DATViewer_ExpandData.js: LOADED - Version 2026-01-21 - Custom 20-byte lookup table decompression enabled');
