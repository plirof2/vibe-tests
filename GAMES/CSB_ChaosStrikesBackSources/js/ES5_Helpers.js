// ES5 Helper Functions
// Provides polyfills for ES6 features not available in ES5
// This file should be loaded first in the HTML

var CSB = CSB || {};

// ========================================
// Array Helper Functions
// ========================================

// Array.from replacement: CSB.arrayFrom(length, callback)
// Creates array of given length, calling callback(i) for each index
CSB.arrayFrom = function(length, callback) {
  var arr = [];
  for (var i = 0; i < length; i++) {
    arr.push(callback(i));
  }
  return arr;
};

// Array.fill replacement: CSB.arrayFill(length, value)
// Creates array of given length filled with value
CSB.arrayFill = function(length, value) {
  var arr = [];
  for (var i = 0; i < length; i++) {
    arr.push(value);
  }
  return arr;
};

// Array.forEach replacement for older browsers
CSB.forEach = function(arr, callback) {
  for (var i = 0; i < arr.length; i++) {
    callback(arr[i], i, arr);
  }
};

// Array.map replacement
CSB.map = function(arr, callback) {
  var result = [];
  for (var i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
};

// Array.filter replacement
CSB.filter = function(arr, callback) {
  var result = [];
  for (var i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      result.push(arr[i]);
    }
  }
  return result;
};

// Array.reduce replacement
CSB.reduce = function(arr, callback, initialValue) {
  var result = initialValue;
  var startIndex = 0;
  if (initialValue === undefined) {
    result = arr[0];
    startIndex = 1;
  }
  for (var i = startIndex; i < arr.length; i++) {
    result = callback(result, arr[i], i, arr);
  }
  return result;
};

// ========================================
// String Helper Functions
// ========================================

// String.padStart replacement: CSB.padStart(str, targetLength, padString)
CSB.padStart = function(str, targetLength, padString) {
  str = String(str);
  padString = padString || '0';
  while (str.length < targetLength) {
    str = padString + str;
  }
  return str;
};

// String.padEnd replacement: CSB.padEnd(str, targetLength, padString)
CSB.padEnd = function(str, targetLength, padString) {
  str = String(str);
  padString = padString || '0';
  while (str.length < targetLength) {
    str = str + padString;
  }
  return str;
};

// String.trim replacement
CSB.trim = function(str) {
  return str.replace(/^\s+|\s+$/g, '');
};

// ========================================
// Object Helper Functions
// ========================================

// Object.assign replacement: CSB.extend(target, source1, source2, ...)
// Copies properties from sources to target
CSB.extend = function(target) {
  for (var i = 1; i < arguments.length; i++) {
    var source = arguments[i];
    for (var key in source) {
      if (source.hasOwnProperty(key)) {
        target[key] = source[key];
      }
    }
  }
  return target;
};

// Create empty object without prototype: CSB.createEmpty()
CSB.createEmpty = function() {
  if (Object.create) {
    return Object.create(null);
  }
  var obj = {};
  obj.__proto__ = null;
  return obj;
};

// Get all object keys (polyfill for Object.keys)
CSB.keys = function(obj) {
  if (Object.keys) {
    return Object.keys(obj);
  }
  var keys = [];
  for (var key in obj) {
    if (obj.hasOwnProperty(key)) {
      keys.push(key);
    }
  }
  return keys;
};

// ========================================
// Function Helper Functions
// ========================================

// Bind function to context: CSB.bind(fn, context)
// Creates new function with fixed 'this'
CSB.bind = function(fn, context) {
  if (fn.bind) {
    return fn.bind(context);
  }
  var boundArgs = Array.prototype.slice.call(arguments, 2);
  return function() {
    var args = Array.prototype.slice.call(arguments);
    return fn.apply(context, boundArgs.concat(args));
  };
};

// Create partial application
CSB.partial = function(fn) {
  var boundArgs = Array.prototype.slice.call(arguments, 1);
  return function() {
    var args = Array.prototype.slice.call(arguments);
    return fn.apply(this, boundArgs.concat(args));
  };
};

// ========================================
// Type Checking Helpers
// ========================================

// Check if value is array
CSB.isArray = function(value) {
  return Object.prototype.toString.call(value) === '[object Array]';
};

// Check if value is object
CSB.isObject = function(value) {
  return value !== null && typeof value === 'object';
};

// Check if value is function
CSB.isFunction = function(value) {
  return typeof value === 'function';
};

// Check if value is string
CSB.isString = function(value) {
  return typeof value === 'string';
};

// Check if value is number
CSB.isNumber = function(value) {
  return typeof value === 'number' && !isNaN(value);
};

// ========================================
// Constants (use instead of ES6 const)
// ========================================

CSB.TRUE = true;
CSB.FALSE = false;
CSB.NULL = null;
CSB.UNDEFINED = void 0;

// ========================================
// Debug Helper
// ========================================

// Safe console.log (doesn't break if console not available)
CSB.log = function() {
  if (typeof console !== 'undefined' && console.log) {
    console.log.apply(console, arguments);
  }
};

CSB.error = function() {
  if (typeof console !== 'undefined' && console.error) {
    console.error.apply(console, arguments);
  }
};

CSB.warn = function() {
  if (typeof console !== 'undefined' && console.warn) {
    console.warn.apply(console, arguments);
  }
};
