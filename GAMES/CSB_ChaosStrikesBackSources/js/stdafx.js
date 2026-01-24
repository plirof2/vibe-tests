// stdafx.js - Standard include file (ES5 version)
// Converted from stdafx.h
// This file is typically used to include frequently used headers

var CSB = CSB || {};

// ========================================
// Version Guards (not needed in JS)
// ========================================

// JavaScript doesn't need include guards like C++
// All modules can be loaded with script tags

// ========================================
// Platform Constants
// ========================================

// JavaScript is platform-agnostic, so we don't need
// platform-specific defines from original C++

// Constants from original C++:
// WIN32_LEAN_AND_MEAN - not applicable
// SEQUENCED_TIMERS - we'll use JS timers

CSB.SEQUENCED_TIMERS = true;

// ========================================
// Import Core Types
// ========================================

// Import all type definitions from types.js
// Types are in CSB namespace from types.js
// No need for import statements in ES5

// ========================================
// Standard Library Functions (JavaScript equivalents)
// ========================================

// C++: stdlib.h, stdio.h, memory.h
// JavaScript has built-in equivalents:

// malloc -> new Array() or new Uint8Array()
// free -> let garbage collector handle it
// memcpy -> Array.from() or TypedArray.set()
// memset -> Array.fill()
// sprintf -> string concatenation
// fopen/fread/fwrite/fclose -> FileReader API, fetch(), etc.

// ========================================
// Platform-specific Includes (not needed in JS)
// ========================================

// Windows headers (windows.h) - not needed
// SDL headers (SDL.h) - not needed (we'll use Canvas/Web Audio)
// GTK headers - not needed

// ========================================
// System Includes (JavaScript equivalents)
// ========================================

// stdint.h - not needed (JS has Number type)
// sys/stat.h - not needed (JS has File API)

// ========================================
// Debug/Exception Handling
// ========================================

// C++ CEtry/CEexception macros for WinCE
// JavaScript uses try/catch blocks

CSB.CEtry = "try {";
CSB.CEexception = "} catch (e) { console.error(e); }";

// Empty exception handler for non-WinCE platforms
CSB.EC = "";

// ========================================
// Warning Disables (not applicable to JS)
// ========================================

// C++ #pragma warning(disable:4710) - not needed
// JavaScript has its own linter configuration

// ========================================
// Project-specific Headers
// ========================================

// In C++:
// #include "Objects.h"
// #include "CSBTypes.h"

// In JavaScript ES5, all loaded scripts share CSB namespace

// ========================================
// Global Configuration
// ========================================

// Additional configuration that might be set in stdafx
CSB.DEBUG_MODE = false;

// Assert function (can be used in development)
CSB.assert = function(condition, message) {
  if (CSB.DEBUG_MODE && !condition) {
    throw new Error("Assertion failed: " + message);
  }
};
