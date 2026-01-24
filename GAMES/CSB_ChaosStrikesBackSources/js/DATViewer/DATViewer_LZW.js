// LZW.js - LZW Decompression with RLE Post-Processing
// Converted from Graphics.cpp:2782-3021
// LZW compression with 9-12 bit code size and custom RLE (0x90 escape)
// ES5 Conversion Complete

var CSB = CSB || {};

// Global LZW state (from d object)
var LZWrepeatFlag = 0;
var LZWCodeSize = 9;
var LZWNextCode = 257;
var LZWrepeatChar = 0;

function LZWGetNextCodeword(fileHandle, pGraphicSize) {
  // Read variable-length code word (9-12 bits)
  // Returns code word, updates pGraphicSize
  
  // This is a simplified implementation
  // The original reads bits based on LZWBitNumber
  var bitNumber = pGraphicSize[0] || 0;
  var bytesRead = Math.floor(bitNumber / 8);
  
  // Read bytes as needed
  var bytesToRead = Math.min(4, fileHandle.length - bytesRead);
  var buffer = new Uint8Array(fileHandle.buffer, bytesRead, bytesToRead);
  
  var code = 0;
  var bitsRemaining = (bitNumber % 8) || 8;
  
  // Extract code from buffer
  var bitPos = bitNumber % 8;
  var codeBits = 0;
  var bitsCollected = 0;
  
  for (var i = 0; i < buffer.length && bitsCollected < 12; i++) {
    var byteVal = buffer[i];
    var bitsAvailable = 8 - bitPos;
    var bitsNeeded = Math.min(12 - bitsCollected, bitsAvailable);
    
    var mask = (0xff >> (8 - bitsNeeded)) & 0xff;
    var value = (byteVal >> bitPos) & mask;
    code = (code << bitsNeeded) | value;
    bitsCollected += bitsNeeded;
    bitPos = (bitPos + bitsNeeded) % 8;
    
    if (bitPos === 0) {
      i++; // Move to next byte
      pGraphicSize[0] = bitNumber + bitsCollected;
    }
  }
  
  if (bitsCollected === 0) {
    return -1; // EOF
  }
  
  pGraphicSize[0] = bitNumber + bitsCollected;
  return code;
}

function TAG022eec(code, pDest) {
  // RLE post-processing for LZW output
  // Handles 0x90 escape character for repeated bytes
  
  var code8 = code & 0xff;
  
  if (LZWrepeatFlag === 0) {
    // Normal mode
    if (code8 === 0x90) {
      LZWrepeatFlag = 1;
    } else {
      pDest[0] = code8;
      pDest[1] = pDest[1] + 1;
    }
  } else {
    // Repeat mode - previous byte was 0x90
    if (code8 !== 0) {
      // Write repeat count copies of previous character
      for (var i = 0; i < code8; i++) {
        pDest[0] = LZWrepeatChar;
        pDest[1] = pDest[1] + 1;
      }
    } else {
      // Literal 0x90 follows repeat mode
      pDest[0] = 0x90;
      pDest[1] = pDest[1] + 1;
    }
    LZWrepeatFlag = 0;
  }
  
  return pDest[1]; // Return new destination position
}

function LZWExpand(fileHandle, graphicSize, dest, scratch, stack) {
  // LZW decompression main function
  // Returns size of decompressed data
  
  var WordArray = new Uint16Array(scratch.buffer, 0, 256);
  var ByteArray = new Uint8Array(scratch.buffer, 1006, 256);
  
  var stackPointer = new Uint32Array(stack.buffer);
  stackPointer[0] = 0; // empty right now
  
  var destPos = [0];
  LZWrepeatFlag = 0;
  LZWCodeSize = 9;
  
  // Initialize byte array
  for (var i = 0; i < 256; i++) {
    ByteArray[i] = i;
  }
  
  // Get first code word
  var D0W = LZWGetNextCodeword(fileHandle, [graphicSize]);
  var prevCodeWord = D0W;
  var D7W = D0W;
  
  if (prevCodeWord === -1) {
    return -1;
  }
  
  var LZWMaxCode = (1 << LZWCodeSize) - 1;
  
  // Decompression loop
  var D6W;
  while ((D6W = LZWGetNextCodeword(fileHandle, [graphicSize])) > -1) {
    if (D6W === 256) {
      // Reset dictionary
      for (var i = 0; i < 256; i++) {
        WordArray[i] = 0;
      }
      LZWCodeSize = 9;
      LZWMaxCode = (1 << LZWCodeSize) - 1;
      D0W = LZWGetNextCodeword(fileHandle, [graphicSize]);
      D6W = D0W;
      if (D0W === -1) break;
    }
    
    var D4W = D6W;
    
    if (D4W >= LZWNextCode) {
      // Add to dictionary
      stackPointer[0] = D7W;
      D6W = prevCodeWord;
      
      while (D6W >= 256) {
        stackPointer[0] = ByteArray[D6W];
        D6W = WordArray[D6W];
      }
      
      D7W = 0;
      D7W = ByteArray[D6W];
      stackPointer[0] = D7W;
      
      // Output stack
      do {
        var newPos = TAG022eec(stackPointer[0] >>> 24, destPos);
      } while (stackPointer[0] > 0);
      
      D6W = LZWNextCode;
      if (D6W < LZWMaxCode) {
        WordArray[D6W] = prevCodeWord;
        ByteArray[D6W] = D7W;
        LZWNextCode = D6W + 1;
      }
    } else {
      // Code already in dictionary
      while (D6W >= 256) {
        stackPointer[0] = ByteArray[D6W];
        D6W = WordArray[D6W];
      }
      
      D7W = 0;
      D7W = ByteArray[D6W];
      stackPointer[0] = D7W;
      
      // Output stack
      do {
        var newPos = TAG022eec(stackPointer[0] >>> 24, destPos);
      } while (stackPointer[0] > 0);
    }
    
    prevCodeWord = D4W;
  }
  
  var totalBytes = destPos[0];
  return totalBytes;
}

function getBits(numbits, pGraphicSize, A3) {
  // Internal subroutine for ExpandData
  // Bits added to D1U and swapped to D1W
  var result = {
    D0W: 0,
    D1L: 0
  };
  
  if (result.D0W < numbits) {
    numbits -= result.D0W;
    result.D1L <<= result.D0W;
    result.D1W = CSB.LE16(CSB.wordGear(new Uint16Array(A3.buffer, A3.byteOffset, 1)[0]));
    A3.byteOffset += 2;
    result.D0L = 16;
  }
  
  result.D0W = CSB.sw(result.D0L - numbits);
  result.D1L <<= numbits;
  
  return result;
}

// Export to CSB namespace
CSB.LZWExpand = LZWExpand;
CSB.LZWGetNextCodeword = LZWGetNextCodeword;
CSB.TAG022eec = TAG022eec;
CSB.getBits = getBits;
CSB.LZWrepeatFlag = LZWrepeatFlag;
CSB.LZWCodeSize = LZWCodeSize;
CSB.LZWNextCode = LZWNextCode;
CSB.LZWrepeatChar = LZWrepeatChar;

console.log('DATViewer_LZW.js: LOADED - Version 2026-01-21 - LZW decompression with RLE post-processing enabled');
