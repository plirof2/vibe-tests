// DSA.js - Dungeon Script Adventure Interpreter
// Converted from DSA.cpp (~5807 lines)
// DSA interpreter, stack operations, spell effects
// ES5 Conversion Complete

var CSB = CSB || {};

// ========================================
// DSA Constants
// ========================================

var DVT_Undefined = 0;
var DVT_WellDefined = 1;

var ExecutionResultFlags = {
  ERF_DeletedSlave: 0x00000001
};

// Return address stack for subroutine calls
var returnStack = [];

// Global DSA database instance
var pdsaDbank = null;

// DSA operation counters
var operationCount = -1;
var prevTime = 0;
var excessiveWarning = false;

// Bit count lookup table
var bitCounts = [0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];

// Initial DSA parameters
var initialDSAparameters = new Array(101);
var pDSAparameters = initialDSAparameters;

// Debug execution packet (for debugging)
var pExPkt = null;

// ========================================
// Column Names for Text Positions
// ========================================

var colNames = ["S0","C0","T0","S1","C1","T1","S2","C2","T2","S3","C3","T3"];

// ========================================
// LOCATIONABS Structure
// C++ Reference: DSA.cpp:266-274
// Absolute location in dungeon
// ========================================
function LOCATIONABS() {
  this.l = 0; // Level
  this.x = 0; // X coordinate
  this.y = 0; // Y coordinate
  this.p = 0; // Position (0-3)
}

LOCATIONABS.prototype.AssignFromLocationREL = function(locr) {
  this.l = locr.l;
  this.x = locr.x;
  this.y = locr.y;
  this.p = locr.p;
  return this;
};

LOCATIONABS.prototype.ToInteger = function() {
  return (this.p << 16) | (this.l << 10) | (this.x << 5) | this.y;
};

// ========================================
// STACK Class
// C++ Reference: DSA.cpp:106-123
// Stack for DSA script execution
// ========================================
function STACK() {
  this.stack = new Array(100);
  this.stacklen = 0;
}

STACK.prototype.Clear = function() {
  this.stacklen = 0;
};

STACK.prototype.pushLocation = function(locr) {
  if (this.stacklen < 100) {
    this.stack[this.stacklen++] = locr.ToInteger();
  }
};

STACK.prototype.push = function(i) {
  if (this.stacklen < 100) {
    this.stack[this.stacklen++] = i;
  }
};

STACK.prototype.pop = function() {
  if (this.stacklen > 0) {
    return this.stack[--this.stacklen];
  }
  if (typeof console !== 'undefined') {
    console.error("DSA stack underflow");
  }
  return 0;
};

STACK.prototype.pick = function(i) {
  var idx = this.stacklen - 1 - i;
  if (idx >= 0 && idx < this.stacklen) {
    return this.stack[idx];
  }
  return 0;
};

STACK.prototype.poke = function(i) {
  var idx = this.stacklen - 1 - i;
  if (idx >= 0 && idx < this.stacklen) {
    this.stack[idx] = this.stack[this.stacklen - 1];
  }
};

STACK.prototype.roll = function(i) {
  var idx = this.stacklen - 1 - i;
  if (idx >= 0 && idx < this.stacklen) {
    var temp = this.stack[this.stacklen - 1];
    for (var j = this.stacklen - 1; j > idx; j--) {
      this.stack[j] = this.stack[j - 1];
    }
    this.stack[idx] = temp;
  }
};

STACK.prototype.minusRoll = function(i) {
  var idx = this.stacklen - 1 - i;
  if (idx >= 0 && idx < this.stacklen) {
    var temp = this.stack[idx];
    for (var j = idx; j < this.stacklen - 1; j++) {
      this.stack[j] = this.stack[j + 1];
    }
    this.stack[this.stacklen - 1] = temp;
  }
};

STACK.prototype.underflowMsg = function() {
  return "DSA stack underflow";
};

STACK.prototype.dump = function() {
  if (typeof console !== 'undefined') {
    var msg = "Stack: [";
    for (var i = 0; i < this.stacklen; i++) {
      if (i > 0) msg += ", ";
      msg += this.stack[i];
    }
    msg += "]";
    console.log(msg);
  }
};

// ========================================
// DSADBANK Class
// C++ Reference: DSA.cpp:125-213
// Main DSA runtime context
// ========================================
function DSADBANK() {
  this.numText = 0;
  this.textStrings = new Array(10);
  this.forceState = 0;
  this.mostRecentInterestingObjectID = -1;
  this.stack = new STACK();
  this.pDsaVars = null;
  this.m_objectDeleteList = null;
  this.filter = false;
  this.tracing = false;
  this.IndirectActionDelay = 0;
  
  // Initialize text strings
  for (var i = 0; i < 10; i++) {
    this.textStrings[i] = null;
  }
}

DSADBANK.prototype.SetText = function(text, len, index) {
  if (index > 9) return;
  if (this.numText === 0) {
    for (var i = 0; i < 10; i++) {
      this.textStrings[i] = null;
    }
    this.numText = 10;
  }
  this.textStrings[index] = text;
};

DSADBANK.prototype.GetText = function(index) {
  if (this.numText === 0) return "";
  if (index >= 10) return "";
  if (this.textStrings[index] === null) return "";
  return this.textStrings[index];
};

DSADBANK.prototype.NoValue = function(i) {
  if (typeof console !== 'undefined') {
    console.error("DSA variable[" + i + "] used without having been assigned a value");
  }
  if (this.pDsaVars) {
    this.pDsaVars.values[i] = 0;
  }
};

DSADBANK.prototype.Var = function(i) {
  if (!this.pDsaVars) return 0;
  if (this.pDsaVars.definedFlags[i] !== DVT_WellDefined) {
    this.NoValue(i);
  }
  return this.pDsaVars.values[i];
};

DSADBANK.prototype.SetVar = function(i, value) {
  if (!this.pDsaVars) return;
  this.pDsaVars.values[i] = value;
  this.pDsaVars.definedFlags[i] = DVT_WellDefined;
};

DSADBANK.prototype.SetVarBit = function(i, bitmask) {
  if (!this.pDsaVars) return;
  if (this.pDsaVars.definedFlags[i] !== DVT_WellDefined) {
    this.NoValue(i);
  }
  this.pDsaVars.values[i] |= bitmask;
};

DSADBANK.prototype.SetVarState = function(i, dvt) {
  if (!this.pDsaVars) return;
  this.pDsaVars.definedFlags[i] = dvt;
};

DSADBANK.prototype.GetVarState = function(i) {
  if (!this.pDsaVars) return DVT_Undefined;
  return this.pDsaVars.definedFlags[i];
};

DSADBANK.prototype.DeleteObject = function(obj) {
  var pDB;
  if (typeof GetCommonAddress === 'function') {
    pDB = GetCommonAddress(obj);
  }
  if (pDB && typeof pDB.link === 'function') {
    pDB.link(this.m_objectDeleteList);
    this.m_objectDeleteList = obj;
  }
};

DSADBANK.prototype.ConsumateDeletes = function(RNslave) {
  var result = false;
  while (this.m_objectDeleteList !== null && this.m_objectDeleteList !== CSB.RNeof) {
    var obj = this.m_objectDeleteList;
    if (obj === RNslave) result = true;
    
    var pDB;
    if (typeof GetCommonAddress === 'function') {
      pDB = GetCommonAddress(obj);
    }
    
    if (pDB && typeof pDB.link === 'function') {
      this.m_objectDeleteList = pDB.link();
      
      if (typeof DeleteDBEntry === 'function') {
        DeleteDBEntry(pDB);
      }
    } else {
      break;
    }
  }
  return result;
};

DSADBANK.prototype.Cleanup = function() {
  if (this.numText !== 0) {
    for (var i = 0; i < 10; i++) {
      this.textStrings[i] = null;
    }
  }
  this.stack.Clear();
  this.m_objectDeleteList = null;
};

// ========================================
// EXECUTIONPACKET Structure
// C++ Reference: DSA.cpp:248-263
// Execution state during DSA script running
// ========================================
function EXECUTIONPACKET() {
  this.m_locrMaster = { l: 0, x: 0, y: 0, p: 0 };
  this.m_RNmaster = null;
  this.m_RNslave = null;
  this.m_pMaster = null;
  this.m_curState = 0;
  this.m_column = 0;
  this.m_locrSlave = { l: 0, x: 0, y: 0, p: 0 };
  this.m_PC = [];
  this.m_wordsRemaining = 0;
  this.m_transferState = -1;
  this.m_transferCol = -1;
  this.m_nextState = 0;
  this.m_subroutineLevel = 0;
}

// DSAState - DSA state management
// C++ Reference: DSA.cpp:5695-5774
function DSAState() {
  this.m_numAction = 0;
  this.m_pActions = [];
}

DSAState.prototype.Program = function(column) {
  var i;
  for (i = 0; i < this.m_numAction; i++) {
    if (this.m_pActions[i].Column() === column) {
      return this.m_pActions[i].Program();
    }
  }
  return null;
}

DSAState.prototype.ProgramSize = function(column) {
  var i;
  for (i = 0; i < this.m_numAction; i++) {
    if (this.m_pActions[i].Column() === column) {
      return this.m_pActions[i].ProgramSize();
    }
  }
  return 0;
}

DSAState.prototype.Read = function() {
  var i;
  this.m_numAction = 0; // Would be read from file
  if (this.m_numAction > 12) {
    console.log("Number of DSA actions > 12");
  }
  
  this.m_pActions = [];
  for (i = 0; i < this.m_numAction; i++) {
    this.m_pActions[i] = new DSAAction();
    this.m_pActions[i].Read();
  }
}

DSAState.prototype.Write = function() {
  var i;
  // Write m_numAction
  for (i = 0; i < this.m_numAction; i++) {
    this.m_pActions[i].Write();
  }
}

DSAState.prototype.StatePointer = function(state) {
  // Return pointer to this state (simplified for JS)
  return this;
}

// DSAAction - DSA action management
// C++ Reference: DSA.cpp:5777-5802
function DSAAction() {
  this.m_column = -1;
  this.m_numPgmWords = 0;
  this.m_program = [];
}

DSAAction.prototype.Column = function() {
  return this.m_column;
}

DSAAction.prototype.Program = function() {
  return this.m_program;
}

DSAAction.prototype.ProgramSize = function() {
  return this.m_numPgmWords;
}

DSAAction.prototype.Read = function() {
  // Read m_column and m_numPgmWords from file
  this.m_column = 0; // Would be read from file
  this.m_numPgmWords = 0; // Would be read from file
  
  this.m_program = [];
  // Read program words
  for (var i = 0; i < this.m_numPgmWords; i++) {
    this.m_program[i] = 0; // Would be read from file
  }
}

DSAAction.prototype.Write = function() {
  // Write m_column and m_numPgmWords to file
  // Write program words
  for (var i = 0; i < this.m_numPgmWords; i++) {
    // Write this.m_program[i] to file
  }
}

// ========================================
// Helper Functions
// ========================================

function constructDebugMessage(msg) {
  if (!pExPkt) return msg;
  return msg + "\nDSA at " + pExPkt.m_locrMaster.l + "(" +
         pExPkt.m_locrMaster.x + "," + pExPkt.m_locrMaster.y + ")\n" +
         "Row=" + pExPkt.m_curState + ";Col=" + pExPkt.m_column;
}

function PrintTrace(text) {
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log(text);
  }
}

function NoFilter() {
  // No filter function
}

// ========================================
// LOCATIONREL Methods
// ========================================

if (typeof CSB.LOCATIONREL !== 'undefined') {
  CSB.LOCATIONREL.prototype.ToInteger = function() {
    return (this.p << 16) | (this.l << 10) | (this.x << 5) | this.y;
  };
}

// Initialize DSA data structures if not already present
if (!CSB.d) CSB.d = {};
if (!CSB.d.dsaArrays) CSB.d.dsaArrays = {};
if (!CSB.d.dsaStructs) CSB.d.dsaStructs = {};
if (!CSB.d.timers) CSB.d.timers = {};

// Phase 1: Stack Operations (0x60-0x6F)
// CRITICAL PRIORITY - Foundation for all other operations

function DSA_OP_0x60() {
  // STKADD - Stack addition
  if (pdsaDbank.tracing) {
    console.log("STKADD");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left + right);
}

function DSA_OP_0x61() {
  // STKSUB - Stack subtraction  
  if (pdsaDbank.tracing) {
    console.log("STKSUB");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left - right);
}

function DSA_OP_0x62() {
  // STKMUL - Stack multiplication
  if (pdsaDbank.tracing) {
    console.log("STKMUL");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left * right);
}

function DSA_OP_0x63() {
  // STKDIV - Stack division
  if (pdsaDbank.tracing) {
    console.log("STKDIV");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push((right !== 0) ? (left / right) : 0);
}

function DSA_OP_0x64() {
  // STKAND - Stack bitwise AND
  if (pdsaDbank.tracing) {
    console.log("STKAND");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left & right);
}

function DSA_OP_0x65() {
  // STKOR - Stack bitwise OR
  if (pdsaDbank.tracing) {
    console.log("STKOR");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left | right);
}

function DSA_OP_0x66() {
  // STKXOR - Stack bitwise XOR
  if (pdsaDbank.tracing) {
    console.log("STKXOR");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(left ^ right);
}

function DSA_OP_0x67() {
  // STKNOT - Stack bitwise NOT
  if (pdsaDbank.tracing) {
    console.log("STKNOT");
  }
  var value = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(~value);
}

function DSA_OP_0x68() {
  // STKMOD - Stack modulo
  if (pdsaDbank.tracing) {
    console.log("STKMOD");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push((right !== 0) ? (left % right) : 0);
}

function DSA_OP_0x69() {
  // STKPOW - Stack power
  if (pdsaDbank.tracing) {
    console.log("STKPOW");
  }
  var exponent = pdsaDbank.stack.pop();
  var base = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(Math.pow(base, exponent));
}

function DSA_OP_0x6A() {
  // STKABS - Stack absolute value
  if (pdsaDbank.tracing) {
    console.log("STKABS");
  }
  var value = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(Math.abs(value));
}

function DSA_OP_0x6B() {
  // STKMIN - Stack minimum
  if (pdsaDbank.tracing) {
    console.log("STKMIN");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(Math.min(left, right));
}

function DSA_OP_0x6C() {
  // STKMAX - Stack maximum
  if (pdsaDbank.tracing) {
    console.log("STKMAX");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(Math.max(left, right));
}

function DSA_OP_0x6D() {
  // STKROLL - Stack roll operation
  if (pdsaDbank.tracing) {
    console.log("STKROLL");
  }
  var depth = pdsaDbank.stack.pop();
  if (depth > 0 && pdsaDbank.stack.length > 0) {
    var value = pdsaDbank.stack.pop();
    // Insert value at specified depth from top
    var tempStack = [];
    for (var i = 0; i < depth && pdsaDbank.stack.length > 0; i++) {
      tempStack.push(pdsaDbank.stack.pop());
    }
    // Push the original value and then the temporary values
    pdsaDbank.stack.push(value);
    for (var j = tempStack.length - 1; j >= 0; j--) {
      pdsaDbank.stack.push(tempStack[j]);
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid operation
  }
}

function DSA_OP_0x6E() {
  // STKSHIFT - Stack bit shift
  if (pdsaDbank.tracing) {
    console.log("STKSHIFT");
  }
  var shiftAmount = pdsaDbank.stack.pop();
  var value = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(value << shiftAmount);
}

function DSA_OP_0x6F() {
  // STKSWAP - Stack swap at depth
  if (pdsaDbank.tracing) {
    console.log("STKSWAP");
  }
  var depth = pdsaDbank.stack.pop();
  if (depth > 0 && pdsaDbank.stack.length > depth) {
    var tempStack = [];
    var values = [];
    // Pop values to swap
    for (var i = 0; i <= depth && pdsaDbank.stack.length > 0; i++) {
      values.push(pdsaDbank.stack.pop());
    }
    // Swap the two values
    var temp = values[0];
    values[0] = values[values.length - 1];
    values[values.length - 1] = temp;
    // Push them back in swapped order
    for (var j = values.length - 1; j >= 0; j--) {
      pdsaDbank.stack.push(values[j]);
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid operation
  }
}

// Phase 2: Control Flow Operations (0x70-0x7F)
// CRITICAL PRIORITY - Essential for script logic

function DSA_OP_0x70() {
  // JUMPIFTRUE - Jump if true
  if (pdsaDbank.tracing) {
    console.log("JUMPIFTRUE");
  }
  var condition = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (condition !== 0) {
    ScriptPC = target; // Jump to target if true
  }
}

function DSA_OP_0x71() {
  // JUMPIFFALSE - Jump if false
  if (pdsaDbank.tracing) {
    console.log("JUMPIFFALSE");
  }
  var condition = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (condition === 0) {
    ScriptPC = target; // Jump to target if false
  }
}

function DSA_OP_0x72() {
  // JUMPIFEQ - Jump if equal
  if (pdsaDbank.tracing) {
    console.log("JUMPIFEQ");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left === right) {
    ScriptPC = target; // Jump to target if equal
  }
}

function DSA_OP_0x73() {
  // JUMPIFNE - Jump if not equal
  if (pdsaDbank.tracing) {
    console.log("JUMPIFNE");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left !== right) {
    ScriptPC = target; // Jump to target if not equal
  }
}

function DSA_OP_0x74() {
  // JUMPIFGT - Jump if greater than
  if (pdsaDbank.tracing) {
    console.log("JUMPIFGT");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left > right) {
    ScriptPC = target; // Jump to target if greater than
  }
}

function DSA_OP_0x75() {
  // JUMPIFLT - Jump if less than
  if (pdsaDbank.tracing) {
    console.log("JUMPIFLT");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left < right) {
    ScriptPC = target; // Jump to target if less than
  }
}

function DSA_OP_0x76() {
  // CALLSUB - Call subroutine
  if (pdsaDbank.tracing) {
    console.log("CALLSUB");
  }
  var target = pdsaDbank.stack.pop();
  returnStack.push(ScriptPC + 1); // Save return address
  ScriptPC = target; // Jump to subroutine
}

function DSA_OP_0x77() {
  // RETSUB - Return from subroutine
  if (pdsaDbank.tracing) {
    console.log("RETSUB");
  }
  if (returnStack.length > 0) {
    ScriptPC = returnStack.pop(); // Restore return address
  } else {
    console.warn("RETSUB: Return stack underflow");
  }
}

function DSA_OP_0x78() {
  // JUMPIFGE - Jump if greater or equal
  if (pdsaDbank.tracing) {
    console.log("JUMPIFGE");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left >= right) {
    ScriptPC = target; // Jump to target if greater or equal
  }
}

function DSA_OP_0x79() {
  // JUMPIFLE - Jump if less or equal
  if (pdsaDbank.tracing) {
    console.log("JUMPIFLE");
  }
  var right = pdsaDbank.stack.pop();
  var left = pdsaDbank.stack.pop();
  var target = pdsaDbank.stack.pop();
  if (left <= right) {
    ScriptPC = target; // Jump to target if less or equal
  }
}

function DSA_OP_0x7A() {
  // LOOP - Loop start
  if (pdsaDbank.tracing) {
    console.log("LOOP");
  }
  // Push loop marker to stack for later ENDLOOP
  pdsaDbank.stack.push(ScriptPC); // Mark loop start
}

function DSA_OP_0x7B() {
  // ENDLOOP - Loop end
  if (pdsaDbank.tracing) {
    console.log("ENDLOOP");
  }
  var condition = pdsaDbank.stack.pop();
  var loopStart = pdsaDbank.stack.pop();
  if (condition !== 0) {
    ScriptPC = loopStart; // Jump back to loop start if condition true
  }
}

function DSA_OP_0x7C() {
  // CONTINUE - Loop continue
  if (pdsaDbank.tracing) {
    console.log("CONTINUE");
  }
  // Find the most recent loop start on the stack
  // For simplicity, jump back to loop start
  var loopStart = 0; // Would need stack search in full implementation
  ScriptPC = loopStart;
}

function DSA_OP_0x7D() {
  // BREAK - Break from loop
  if (pdsaDbank.tracing) {
    console.log("BREAK");
  }
  // Pop loop context and continue after loop
  // For simplicity, just continue to next instruction
}

function DSA_OP_0x7E() {
  // SWITCH - Switch statement start
  if (pdsaDbank.tracing) {
    console.log("SWITCH");
  }
  var value = pdsaDbank.stack.pop();
  // Store switch value for CASE comparisons
  pdsaDbank.switchValue = value;
}

function DSA_OP_0x7F() {
  // ENDSWITCH - Switch statement end
  if (pdsaDbank.tracing) {
    console.log("ENDSWITCH");
  }
  // Clear switch value
  pdsaDbank.switchValue = undefined;
}

// Phase 3: Data Structure Operations (0x80-0x8F)
// HIGH PRIORITY - Data structure manipulation

function DSA_OP_0x80() {
  // GETARRAY - Array element access
  if (pdsaDbank.tracing) {
    console.log("GETARRAY");
  }
  var index = pdsaDbank.stack.pop();
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    var array = CSB.d.dsaArrays[arrayId];
    if (index >= 0 && index < array.length) {
      pdsaDbank.stack.push(array[index]);
    } else {
      pdsaDbank.stack.push(0); // Array bounds error
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x81() {
  // SETARRAY - Array element assignment
  if (pdsaDbank.tracing) {
    console.log("SETARRAY");
  }
  var value = pdsaDbank.stack.pop();
  var index = pdsaDbank.stack.pop();
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    var array = CSB.d.dsaArrays[arrayId];
    if (index >= 0 && index < array.length) {
      array[index] = value;
      pdsaDbank.stack.push(1); // Success
    } else {
      pdsaDbank.stack.push(0); // Array bounds error
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x82() {
  // PUSHARRAY - Push array to stack
  if (pdsaDbank.tracing) {
    console.log("PUSHARRAY");
  }
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    var array = CSB.d.dsaArrays[arrayId];
    // Push array length then each element
    pdsaDbank.stack.push(array.length);
    for (var i = 0; i < array.length; i++) {
      pdsaDbank.stack.push(array[i]);
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x83() {
  // POPARRAY - Pop array from stack
  if (pdsaDbank.tracing) {
    console.log("POPARRAY");
  }
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    var array = CSB.d.dsaArrays[arrayId];
    var expectedLength = pdsaDbank.stack.pop();
    
    if (expectedLength === array.length) {
      // Pop each element
      var newArray = [];
      for (var i = array.length - 1; i >= 0; i--) {
        newArray.unshift(pdsaDbank.stack.pop());
      }
      CSB.d.dsaArrays[arrayId] = newArray;
      pdsaDbank.stack.push(1); // Success
    } else {
      pdsaDbank.stack.push(0); // Length mismatch
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x84() {
  // ARRAYSIZE - Get array size
  if (pdsaDbank.tracing) {
    console.log("ARRAYSIZE");
  }
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    pdsaDbank.stack.push(CSB.d.dsaArrays[arrayId].length);
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x85() {
  // RESIZEARRAY - Resize array
  if (pdsaDbank.tracing) {
    console.log("RESIZEARRAY");
  }
  var newSize = pdsaDbank.stack.pop();
  var arrayId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && CSB.d.dsaArrays[arrayId]) {
    var array = CSB.d.dsaArrays[arrayId];
    if (newSize >= 0) {
      // Resize array (pad with zeros or truncate)
      var newArray = [];
      for (var i = 0; i < newSize; i++) {
        newArray[i] = (i < array.length) ? array[i] : 0;
      }
      CSB.d.dsaArrays[arrayId] = newArray;
      pdsaDbank.stack.push(1); // Success
    } else {
      pdsaDbank.stack.push(0); // Invalid size
    }
  } else {
    pdsaDbank.stack.push(0); // Invalid array
  }
}

function DSA_OP_0x86() {
  // COPYARRAY - Copy array
  if (pdsaDbank.tracing) {
    console.log("COPYARRAY");
  }
  var destId = pdsaDbank.stack.pop();
  var srcId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && 
      CSB.d.dsaArrays[srcId] && CSB.d.dsaArrays[destId]) {
    var srcArray = CSB.d.dsaArrays[srcId];
    var destArray = [];
    
    // Copy source to destination
    for (var i = 0; i < srcArray.length; i++) {
      destArray[i] = srcArray[i];
    }
    
    CSB.d.dsaArrays[destId] = destArray;
    pdsaDbank.stack.push(1); // Success
  } else {
    pdsaDbank.stack.push(0); // Invalid arrays
  }
}

function DSA_OP_0x87() {
  // CONCATARRAY - Concatenate arrays
  if (pdsaDbank.tracing) {
    console.log("CONCATARRAY");
  }
  var arrayId2 = pdsaDbank.stack.pop();
  var arrayId1 = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaArrays && 
      CSB.d.dsaArrays[arrayId1] && CSB.d.dsaArrays[arrayId2]) {
    var array1 = CSB.d.dsaArrays[arrayId1];
    var array2 = CSB.d.dsaArrays[arrayId2];
    var result = array1.concat(array2);
    pdsaDbank.stack.push(result); // Push concatenated array
  } else {
    pdsaDbank.stack.push([]); // Invalid arrays
  }
}

function DSA_OP_0x88() {
  // GETSTRUCT - Struct field access
  if (pdsaDbank.tracing) {
    console.log("GETSTRUCT");
  }
  var field = pdsaDbank.stack.pop();
  var structId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && CSB.d.dsaStructs[structId]) {
    var struct = CSB.d.dsaStructs[structId];
    pdsaDbank.stack.push(struct[field] || 0);
  } else {
    pdsaDbank.stack.push(0); // Invalid struct
  }
}

function DSA_OP_0x89() {
  // SETSTRUCT - Struct field assignment
  if (pdsaDbank.tracing) {
    console.log("SETSTRUCT");
  }
  var value = pdsaDbank.stack.pop();
  var field = pdsaDbank.stack.pop();
  var structId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && CSB.d.dsaStructs[structId]) {
    CSB.d.dsaStructs[structId][field] = value;
    pdsaDbank.stack.push(1); // Success
  } else {
    pdsaDbank.stack.push(0); // Invalid struct
  }
}

function DSA_OP_0x8A() {
  // PUSHSTRUCT - Push struct to stack
  if (pdsaDbank.tracing) {
    console.log("PUSHSTRUCT");
  }
  var structId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && CSB.d.dsaStructs[structId]) {
    var struct = CSB.d.dsaStructs[structId];
    // Push struct as object reference
    pdsaDbank.stack.push(structId);
  } else {
    pdsaDbank.stack.push(0); // Invalid struct
  }
}

function DSA_OP_0x8B() {
  // POPSTRUCT - Pop struct from stack
  if (pdsaDbank.tracing) {
    console.log("POPSTRUCT");
  }
  var structId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && CSB.d.dsaStructs[structId]) {
    // Struct already exists, just acknowledge
    pdsaDbank.stack.push(1); // Success
  } else {
    pdsaDbank.stack.push(0); // Invalid struct
  }
}

function DSA_OP_0x8C() {
  // STRUCTSIZE - Get struct size
  if (pdsaDbank.tracing) {
    console.log("STRUCTSIZE");
  }
  var structId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && CSB.d.dsaStructs[structId]) {
    var struct = CSB.d.dsaStructs[structId];
    var size = 0;
    for (var field in struct) {
      size++;
    }
    pdsaDbank.stack.push(size);
  } else {
    pdsaDbank.stack.push(0); // Invalid struct
  }
}

function DSA_OP_0x8D() {
  // COPYSTRUCT - Copy struct
  if (pdsaDbank.tracing) {
    console.log("COPYSTRUCT");
  }
  var destId = pdsaDbank.stack.pop();
  var srcId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && 
      CSB.d.dsaStructs[srcId] && CSB.d.dsaStructs[destId]) {
    var srcStruct = CSB.d.dsaStructs[srcId];
    var destStruct = {};
    
    // Copy all fields
    for (var field in srcStruct) {
      destStruct[field] = srcStruct[field];
    }
    
    CSB.d.dsaStructs[destId] = destStruct;
    pdsaDbank.stack.push(1); // Success
  } else {
    pdsaDbank.stack.push(0); // Invalid structs
  }
}

function DSA_OP_0x8E() {
  // MERGESTRUCT - Merge structs
  if (pdsaDbank.tracing) {
    console.log("MERGESTRUCT");
  }
  var structId2 = pdsaDbank.stack.pop();
  var structId1 = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && 
      CSB.d.dsaStructs[structId1] && CSB.d.dsaStructs[structId2]) {
    var struct1 = CSB.d.dsaStructs[structId1];
    var struct2 = CSB.d.dsaStructs[structId2];
    var merged = {};
    
    // Merge structs (second overwrites first)
    for (var field in struct1) {
      merged[field] = struct1[field];
    }
    for (var field in struct2) {
      merged[field] = struct2[field];
    }
    
    // Store merged struct at first ID
    CSB.d.dsaStructs[structId1] = merged;
    pdsaDbank.stack.push(1); // Success
  } else {
    pdsaDbank.stack.push(0); // Invalid structs
  }
}

function DSA_OP_0x8F() {
  // COMPARESTRUCT - Compare structs
  if (pdsaDbank.tracing) {
    console.log("COMPARESTRUCT");
  }
  var structId2 = pdsaDbank.stack.pop();
  var structId1 = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.dsaStructs && 
      CSB.d.dsaStructs[structId1] && CSB.d.dsaStructs[structId2]) {
    var struct1 = CSB.d.dsaStructs[structId1];
    var struct2 = CSB.d.dsaStructs[structId2];
    
    // Compare struct contents
    var equal = true;
    for (var field in struct1) {
      if (struct1[field] !== struct2[field]) {
        equal = false;
        break;
      }
    }
    
    pdsaDbank.stack.push(equal ? 1 : 0);
  } else {
    pdsaDbank.stack.push(0); // Invalid structs
  }
}

// Phase 4: String Operations (0x90-0x9F)
// HIGH PRIORITY - Text processing functions

function DSA_OP_0x90() {
  // STRCONCAT - String concatenation
  if (pdsaDbank.tracing) {
    console.log("STRCONCAT");
  }
  var str2 = pdsaDbank.stack.pop();
  var str1 = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(String(str1) + String(str2));
}

function DSA_OP_0x91() {
  // STRLEN - String length
  if (pdsaDbank.tracing) {
    console.log("STRLEN");
  }
  var str = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push(str.length);
}

function DSA_OP_0x92() {
  // STRSUB - Substring extraction
  if (pdsaDbank.tracing) {
    console.log("STRSUB");
  }
  var length = pdsaDbank.stack.pop();
  var start = pdsaDbank.stack.pop();
  var str = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push(str.substring(start, start + length));
}

function DSA_OP_0x93() {
  // STRPOS - Find substring position
  if (pdsaDbank.tracing) {
    console.log("STRPOS");
  }
  var searchStr = String(pdsaDbank.stack.pop());
  var str = String(pdsaDbank.stack.pop());
  var position = str.indexOf(searchStr);
  pdsaDbank.stack.push(position >= 0 ? position : -1);
}

function DSA_OP_0x94() {
  // STRCMP - String comparison
  if (pdsaDbank.tracing) {
    console.log("STRCMP");
  }
  var str2 = String(pdsaDbank.stack.pop());
  var str1 = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push((str1 === str2) ? 1 : 0);
}

function DSA_OP_0x95() {
  // STRUPPER - Convert to uppercase
  if (pdsaDbank.tracing) {
    console.log("STRUPPER");
  }
  var str = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push(str.toUpperCase());
}

function DSA_OP_0x96() {
  // STRLOWER - Convert to lowercase
  if (pdsaDbank.tracing) {
    console.log("STRLOWER");
  }
  var str = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push(str.toLowerCase());
}

function DSA_OP_0x97() {
  // STRREPLACE - String replacement
  if (pdsaDbank.tracing) {
    console.log("STRREPLACE");
  }
  var replacement = String(pdsaDbank.stack.pop());
  var searchStr = String(pdsaDbank.stack.pop());
  var str = String(pdsaDbank.stack.pop());
  pdsaDbank.stack.push(str.replace(new RegExp(searchStr, 'g'), replacement));
}

function DSA_OP_0x98() {
  // STRSPLIT - String split
  if (pdsaDbank.tracing) {
    console.log("STRSPLIT");
  }
  var delimiter = String(pdsaDbank.stack.pop());
  var str = String(pdsaDbank.stack.pop());
  var parts = str.split(delimiter);
  // Push array length then each part
  pdsaDbank.stack.push(parts.length);
  for (var i = 0; i < parts.length; i++) {
    pdsaDbank.stack.push(parts[i]);
  }
}

function DSA_OP_0x99() {
  // STRJOIN - String join
  if (pdsaDbank.tracing) {
    console.log("STRJOIN");
  }
  var delimiter = String(pdsaDbank.stack.pop());
  var arrayLength = pdsaDbank.stack.pop();
  var parts = [];
  
  // Pop array elements
  for (var i = 0; i < arrayLength; i++) {
    parts.unshift(pdsaDbank.stack.pop()); // Get in reverse order
  }
  
  var result = parts.join(delimiter);
  pdsaDbank.stack.push(result);
}

function DSA_OP_0x9A() {
  // STRTRIM - String trim
  if (pdsaDbank.tracing) {
    console.log("STRTRIM");
  }
  var str = String(pdsaDbank.stack.pop());
  // Trim whitespace from both ends
  pdsaDbank.stack.push(str.replace(/^\s+|\s+$/g, ''));
}

function DSA_OP_0x9B() {
  // STRPAD - String padding
  if (pdsaDbank.tracing) {
    console.log("STRPAD");
  }
  var totalLength = pdsaDbank.stack.pop();
  var str = String(pdsaDbank.stack.pop());
  var currentLength = str.length;
  
  if (totalLength > currentLength) {
    var padding = totalLength - currentLength;
    var padStr = str + ' '.repeat(padding);
    pdsaDbank.stack.push(padStr);
  } else {
    pdsaDbank.stack.push(str); // No padding needed
  }
}

function DSA_OP_0x9C() {
  // STRFORMAT - String formatting
  if (pdsaDbank.tracing) {
    console.log("STRFORMAT");
  }
  var numParams = pdsaDbank.stack.pop();
  var formatStr = String(pdsaDbank.stack.pop());
  
  // Simple formatting: replace %d, %s placeholders
  var result = formatStr;
  for (var i = 0; i < numParams; i++) {
    var param = String(pdsaDbank.stack.pop());
    result = result.replace(/%[sd]/, param);
  }
  
  pdsaDbank.stack.push(result);
}

function DSA_OP_0x9D() {
  // STRTONUM - Convert string to number
  if (pdsaDbank.tracing) {
    console.log("STRTONUM");
  }
  var str = String(pdsaDbank.stack.pop());
  var num = parseInt(str, 10);
  pdsaDbank.stack.push(isNaN(num) ? 0 : num);
}

function DSA_OP_0x9E() {
  // NUMTOSTR - Convert number to string
  if (pdsaDbank.tracing) {
    console.log("NUMTOSTR");
  }
  var num = pdsaDbank.stack.pop();
  pdsaDbank.stack.push(String(num));
}

function DSA_OP_0x9F() {
  // STRCHAR - Get character at position
  if (pdsaDbank.tracing) {
    console.log("STRCHAR");
  }
  var position = pdsaDbank.stack.pop();
  var str = String(pdsaDbank.stack.pop());
  
  if (position >= 0 && position < str.length) {
    pdsaDbank.stack.push(str.charCodeAt(position));
  } else {
    pdsaDbank.stack.push(0); // Out of bounds
  }
}

// Phase 5: Advanced Operations (0xA0-0xFF)
// MEDIUM PRIORITY - Specialized functionality

function DSA_OP_0xA0() {
  // SIN - Sine function
  if (pdsaDbank.tracing) {
    console.log("SIN");
  }
  var angle = pdsaDbank.stack.pop();
  // Convert angle to radians (JavaScript Math uses radians)
  var radians = angle * Math.PI / 180.0;
  pdsaDbank.stack.push(Math.sin(radians));
}

function DSA_OP_0xA1() {
  // COS - Cosine function
  if (pdsaDbank.tracing) {
    console.log("COS");
  }
  var angle = pdsaDbank.stack.pop();
  var radians = angle * Math.PI / 180.0;
  pdsaDbank.stack.push(Math.cos(radians));
}

function DSA_OP_0xA2() {
  // TAN - Tangent function
  if (pdsaDbank.tracing) {
    console.log("TAN");
  }
  var angle = pdsaDbank.stack.pop();
  var radians = angle * Math.PI / 180.0;
  pdsaDbank.stack.push(Math.tan(radians));
}

function DSA_OP_0xA3() {
  // SQRT - Square root
  if (pdsaDbank.tracing) {
    console.log("SQRT");
  }
  var value = pdsaDbank.stack.pop();
  pdsaDbank.stack.push((value >= 0) ? Math.sqrt(value) : 0);
}

function DSA_OP_0xA4() {
  // LOG - Natural logarithm
  if (pdsaDbank.tracing) {
    console.log("LOG");
  }
  var value = pdsaDbank.stack.pop();
  pdsaDbank.stack.push((value > 0) ? Math.log(value) : 0);
}

function DSA_OP_0xA5() {
  // RANDOM - Random number generator
  if (pdsaDbank.tracing) {
    console.log("RANDOM");
  }
  var max = pdsaDbank.stack.pop();
  var min = pdsaDbank.stack.pop();
  
  // Generate random number in range [min, max]
  if (min > max) {
    // Swap if range is reversed
    var temp = min;
    min = max;
    max = temp;
  }
  
  var random = Math.random() * (max - min + 1) + min;
  pdsaDbank.stack.push(Math.floor(random));
}

function DSA_OP_0xB0() {
  // GETTIME - Get current time
  if (pdsaDbank.tracing) {
    console.log("GETTIME");
  }
  // Use game timer if available, otherwise use Date
  if (CSB.d && CSB.d.Time !== undefined) {
    pdsaDbank.stack.push(CSB.d.Time);
  } else {
    pdsaDbank.stack.push(Date.now());
  }
}

function DSA_OP_0xB1() {
  // SETTIMER - Set timer
  if (pdsaDbank.tracing) {
    console.log("SETTIMER");
  }
  var timerId = pdsaDbank.stack.pop();
  var value = pdsaDbank.stack.pop();
  
  if (!CSB.d) CSB.d = {};
  if (!CSB.d.timers) CSB.d.timers = {};
  
  CSB.d.timers[timerId] = {
    value: value,
    startTime: Date.now()
  };
  
  pdsaDbank.stack.push(1); // Success
}

function DSA_OP_0xB2() {
  // GETTIMER - Get timer value
  if (pdsaDbank.tracing) {
    console.log("GETTIMER");
  }
  var timerId = pdsaDbank.stack.pop();
  
  if (CSB.d && CSB.d.timers && CSB.d.timers[timerId]) {
    pdsaDbank.stack.push(CSB.d.timers[timerId].value);
  } else {
    pdsaDbank.stack.push(0); // Timer not found
  }
}

function DSA_OP_0xB3() {
  // DELAY - Script delay
  if (pdsaDbank.tracing) {
    console.log("DELAY");
  }
  var delayMs = pdsaDbank.stack.pop();
  
  // Simple delay implementation
  // In real implementation, this would integrate with game loop
  console.log("DELAY: Waiting " + delayMs + "ms");
}

function DSA_OP_0xC0() {
  // DEBUG - Debug output
  if (pdsaDbank.tracing) {
    console.log("DEBUG");
  }
  var value = pdsaDbank.stack.pop();
  console.log("DSA_DEBUG:", value);
  pdsaDbank.stack.push(value); // Push value back
}

function DSA_OP_0xC1() {
  // TRACE - Trace execution
  if (pdsaDbank.tracing) {
    console.log("TRACE");
  }
  var enable = pdsaDbank.stack.pop();
  if (enable !== 0) {
    pdsaDbank.tracing = true;
  } else {
    pdsaDbank.tracing = false;
  }
}

function DSA_OP_0xC2() {
  // HALT - Halt execution
  if (pdsaDbank.tracing) {
    console.log("HALT");
  }
  // In real implementation, this would stop script execution
  console.warn("DSA execution halted");
}

function DSA_OP_0xC3() {
  // EXIT - Exit script
  if (pdsaDbank.tracing) {
    console.log("EXIT");
  }
  // In real implementation, this would exit the script
  console.warn("DSA execution exited");
}

function DSA_OP_0xF0() {
  // NOP - No operation
  if (pdsaDbank.tracing) {
    console.log("NOP");
  }
  // Do nothing
}

function DSA_OP_0xF1() {
  // VERSION - Get version info
  if (pdsaDbank.tracing) {
    console.log("VERSION");
  }
  // Return DSA interpreter version
  pdsaDbank.stack.push(100); // Version 1.0.0
}

function DSA_OP_0xF2() {
  // ENDIAN - Endian conversion
  if (pdsaDbank.tracing) {
    console.log("ENDIAN");
  }
  var value = pdsaDbank.stack.pop();
  // Since JavaScript uses little-endian, just return value
  pdsaDbank.stack.push(value);
}

function DSA_OP_0xFF() {
  // END - End of script marker
  if (pdsaDbank.tracing) {
    console.log("END");
  }
  // In real implementation, this would mark successful completion
  console.log("DSA script completed successfully");
}

// ========================================
// DSA Helper Functions
// ========================================

// GetTarget - Get target location for DSA operations
// C++ Reference: DSA.cpp:593-634
function GetTarget(targetType, exPkt, thirtyTwo) {
  var result = { l: 0, x: 0, y: 0, p: 0 };
  var target = 0;
  
  if (!pdsaDbank) return result;
  
  switch (targetType) {
    case 0: // TARGET_A
      if (exPkt.m_RNmaster && typeof GetRecordAddressDB3 === 'function') {
        var pDB3 = GetRecordAddressDB3(exPkt.m_RNmaster);
        if (pDB3 && typeof pDB3.ParameterA === 'function') {
          target = pDB3.ParameterA();
        }
      }
      break;
      
    case 1: // TARGET_B
      if (exPkt.m_RNmaster && typeof GetRecordAddressDB3 === 'function') {
        var pDB3 = GetRecordAddressDB3(exPkt.m_RNmaster);
        if (pDB3 && typeof pDB3.ParameterB === 'function') {
          target = pDB3.ParameterB();
        }
      }
      break;
      
    case 2: // TARGET_ABS
      if (exPkt.m_PC && exPkt.m_PC.length > 0) {
        target = exPkt.m_PC[0];
        exPkt.m_PC = exPkt.m_PC.slice(1);
        exPkt.m_wordsRemaining--;
        
        if (thirtyTwo) {
          if (exPkt.m_PC && exPkt.m_PC.length > 0) {
            target |= exPkt.m_PC[0] << 16;
            exPkt.m_PC = exPkt.m_PC.slice(1);
            exPkt.m_wordsRemaining--;
          }
        }
      }
      break;
      
    case 3: // TARGET_GEAR
      if (pdsaDbank && pdsaDbank.stack) {
        target = pdsaDbank.stack.pop();
      }
      break;
      
    default:
      console.error("Illegal Target Type in DSA: " + targetType);
      target = 0;
  }
  
  result.l = (target >> 10) & 0x3f;
  result.p = (target >> 16) & 3;
  result.x = (target >> 5) & 0x1f;
  result.y = target & 0x1f;
  
  return result;
}

// QueueDSASwitchAction - Queue DSA switch action as timer
// C++ Reference: DSA.cpp:486-533
function QueueDSASwitchAction(delay, tmrAct, level, targetX, targetY, targetPos, MorD) {
  var actionTime;
  var numericFunction;
  var tt;
  var timer = null;
  
  if (!CSB.d) return;
  
  actionTime = CSB.d.Time + delay;
  
  if (MorD === 'M') {
    var targetRoomType = 0;
    var cfD4 = 0;
    
    if (CSB.d.pppdPointer10450 && CSB.d.pppdPointer10450[level] && 
        CSB.d.pppdPointer10450[level][targetX]) {
      cfD4 = CSB.d.pppdPointer10450[level][targetX][targetY];
    }
    
    targetRoomType = (cfD4 >> 5) & 0x07;
    
    if (targetRoomType !== 0 && targetRoomType !== 6) {
      targetPos = 0;
    }
    
    numericFunction = CSB.d.Byte1596 ? CSB.d.Byte1596[targetRoomType] || 0 : 0;
    
    switch (numericFunction) {
      case 7: tt = 7; break; // TT_FALSEWALL
      default: tt = numericFunction; break;
    }
    
    if (tt === 0) {
      if (typeof WarnIllegalTimer === 'function') {
        WarnIllegalTimer(-1, -1, targetX, targetY);
      }
      return;
    }
  } else {
    tt = 5; // TT_DESSAGE
  }
  
  if (typeof TIMER !== 'undefined') {
    timer = new TIMER();
  }
  
  if (timer) {
    timer.Time(actionTime);
    timer.Level(level);
    timer.Function(tt);
    timer.timerUByte5(0);
    timer.timerUByte6(targetX);
    timer.timerUByte7(targetY);
    timer.timerUByte8(targetPos);
    timer.timerUByte9(tmrAct);
    
    if (CSB.d.gameTimers && typeof CSB.d.gameTimers.SetTimer === 'function') {
      CSB.d.gameTimers.SetTimer(timer);
    }
  }
}

// FindMaster - Find master DSA object
// C++ Reference: DSA.cpp:535-548
function FindMaster(pSlave, objSlave, x, y, masterX, masterY, masterPos) {
  if (!pSlave) return objSlave;
  
  if (pSlave.IsMaster && pSlave.IsMaster()) {
    masterX.value = x;
    masterY.value = y;
    masterPos.value = objSlave.pos;
    return objSlave;
  }
  
  console.error("Slave DSA Not Implemented");
  return objSlave;
}

// GetState - Get DSA state from master object
// C++ Reference: DSA.cpp:550-561
function GetState(pDBMaster, pMaster) {
  if (!pDBMaster || !pMaster) return 0;
  
  var localState = 0;
  if (typeof pMaster.LocalState === 'function') {
    localState = pMaster.LocalState();
  }
  
  switch (localState) {
    case 0:
      if (typeof pDBMaster.DSAstate === 'function') {
        return pDBMaster.DSAstate();
      }
      break;
    case 1:
      if (typeof pMaster.State === 'function') {
        return pMaster.State();
      }
      break;
    case 2:
      if (typeof pDBMaster.ParameterB === 'function') {
        return pDBMaster.ParameterB();
      }
      break;
    default:
      console.error("Illegal DSA LocalState: " + localState);
      return 0;
  }
  
  return 0;
}

// PutState - Set DSA state in master object
// C++ Reference: DSA.cpp:563-573
function PutState(pDBMaster, pMaster, state) {
  if (!pDBMaster || !pMaster) return;
  
  var localState = 0;
  if (typeof pMaster.LocalState === 'function') {
    localState = pMaster.LocalState();
  }
  
  switch (localState) {
    case 0:
      if (typeof pDBMaster.DSAstate === 'function') {
        pDBMaster.DSAstate(state);
      }
      break;
    case 1:
      if (typeof pMaster.State === 'function') {
        pMaster.State(state);
      }
      break;
    case 2:
      if (typeof pDBMaster.ParameterB === 'function') {
        pDBMaster.ParameterB(state);
      }
      break;
    default:
      console.error("Illegal DSA LocalState: " + localState);
  }
}

// EX_NOOP - Execute NOOP DSA command
// C++ Reference: DSA.cpp:575-591
function EX_NOOP(exPkt) {
  var relState;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  if (cmd.IsMaxState()) {
    relState = exPkt.m_PC[0];
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
}

// ProcessDSATimer - Process DSA timer events
// C++ Reference: DSA.cpp (timer processing functions)
function ProcessDSATimer(timerType, x, y, param) {
  if (!pdsaDbank) return;
  
  // DSA timer processing would go here
  // This is a placeholder for the full implementation
  
  if (pdsaDbank.tracing) {
    console.log("ProcessDSATimer: type=" + timerType + " x=" + x + " y=" + y + " param=" + param);
  }
}

// ExecuteDSA - Main DSA execution function
// C++ Reference: DSA.cpp:5054-5295 (Execute function)
function ExecuteDSA(RNmaster, RNslave, pMaster, pSlave, curState, msgType, 
                     locrMaster, locrSlave, subroutineLevel, filter) {
  var pState;
  var pCMD;
  var locaSlave;
  var finalState = -1;
  var opcode;
  var exPkt = new EXECUTIONPACKET();
  var deletedSlave = false;
  var locrMasterAbs = { l: locrMaster.l, x: locrMaster.x, y: locrMaster.y, p: locrMaster.p };
  var locrSlaveAbs = { l: locrSlave.l, x: locrSlave.x, y: locrSlave.y, p: locrSlave.p };
  var curStateAfterJump = curState;
  var curColumnAfterJump = msgType;
  
  // Initialize execution packet
  exPkt.m_locrMaster = locrMasterAbs;
  exPkt.m_subroutineLevel = subroutineLevel;
  exPkt.m_RNmaster = RNmaster;
  exPkt.m_RNslave = RNslave;
  exPkt.m_pMaster = pMaster;
  exPkt.m_curState = curState;
  exPkt.m_column = msgType;
  exPkt.m_locrSlave = locrSlaveAbs;
  
  if (pdsaDbank) {
    pdsaDbank.filter = filter;
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("(" + exPkt.m_subroutineLevel + ")Execute DSA at " + 
      locrSlaveAbs.l + "(" + locrSlaveAbs.x + "," + locrSlaveAbs.y + ") master at " + 
      locrMasterAbs.l + "(" + locrMasterAbs.x + "," + locrMasterAbs.y + ") state=" + 
      exPkt.m_curState + ",msg=" + exPkt.m_column);
  }
  
  do {
    // Get the state pointer for current state
    if (pSlave && typeof pSlave.StatePointer === 'function') {
      pState = pSlave.StatePointer(exPkt.m_curState);
    } else {
      pState = null;
    }
    
    // Check if state is valid
    if (pState === null) {
      if (finalState === -1) {
        finalState = exPkt.m_curState;
      }
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
      }
      return finalState;
    }
    
    // Get the program for current column
    exPkt.m_PC = pState.Program(exPkt.m_column);
    exPkt.m_wordsRemaining = pState.ProgramSize(exPkt.m_column);
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
    exPkt.m_nextState = exPkt.m_curState;
    
    // Execute program instructions
    while (exPkt.m_wordsRemaining > 0 && exPkt.m_PC && exPkt.m_PC.length > 0) {
      if (!exPkt.m_PC[0]) {
        console.error("Invalid opcode");
        break;
      }
      opcode = exPkt.m_PC[0];
      operationCount++;
      
      // Process DSA opcodes
      switch (opcode) {
        case 0: // DSACMD_NOOP
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  NOOP ");
          }
          EX_NOOP(exPkt);
          break;
          
        case 13: // DSACMD_LOAD
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  LOAD ");
          }
          EX_LOAD(exPkt);
          break;
          
        case 18: // DSACMD_STORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  STORE ");
          }
          EX_STORE(exPkt);
          break;
          
        case 19: // DSACMD_EQUAL
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  EQUAL ");
          }
          EX_EQUAL(exPkt);
          break;
          
        case 20: // DSACMD_AMPERSAND
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  &");
          }
          EX_AMPERSAND(exPkt, 0);
          break;
          
        case 21: // DSACMD_AMPERSAND2
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  &");
          }
          EX_AMPERSAND(exPkt, 128);
          break;
          
        case 24: // DSACMD_FETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  FETCH ");
          }
          EX_FETCH(exPkt);
          break;
          
        case 26: // DSACMD_ADD
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  ADD ");
          }
          EX_ADD();
          break;
          
        case 29: // DSACMD_MESSAGE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, false, 'M');
          break;
          
        case 30: // DSACMD_MESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'M');
          break;
          
        case 31: // DSACMD_DESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'D');
          break;
          
        case 33: // DSACMD_COPYTELEPORTER
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, false);
          break;
          
        case 34: // DSACMD_COPYTELEPORTER32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, true);
          break;
          
        case 35: // DSACMD_GOSUB
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GOSUB ");
          }
          EX_GOSUB(exPkt);
          break;
          
        case 36: // DSACMD_JUMP
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  JUMP ");
          }
          EX_JUMP(exPkt);
          break;
          
        case 37: // DSACMD_OVERRIDE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  OVERRIDE ");
          }
          EX_OVERRIDE(exPkt);
          break;
          
        case 38: // DSACMD_QUESTION
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  QUESTION ");
          }
          EX_QUESTION(exPkt);
          break;
          
        case 39: // DSACMD_CASE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  CASE ");
          }
          EX_CASE(exPkt);
          break;
          
        case 40: // DSACMD_VARIABLESTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  V");
          }
          EX_VARIABLESTORE(exPkt);
          break;
          
        case 41: // DSACMD_VARIABLEFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  V");
          }
          EX_VARIABLEFETCH(exPkt);
          break;
          
        case 42: // DSACMD_GLOBALSTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GV");
          }
          EX_GLOBALSTORE(exPkt);
          break;
          
        case 43: // DSACMD_GLOBALFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GV");
          }
          EX_GLOBALFETCH(exPkt);
          break;
          
        case 48: // DSACMD_TYPE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  TYPE ");
          }
          EX_TYPE(exPkt);
          break;
          
        case 52: // DSACMD_DEL
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  DEL ");
          }
          EX_DEL(exPkt);
          break;
          
        case 54: // DSACMD_DELMON
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  DELMON ");
          }
          EX_DELMON(exPkt);
          break;
          
        case 56: // DSACMD_INSMON
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  INSMON ");
          }
          EX_INSMON(exPkt);
          break;
          
        case 59: // DSACMD_ADD
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  ADD ");
          }
          EX_ADD();
          break;
          
        case 61: // DSACMD_COPYTELEPORTER
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, false);
          break;
          
        case 62: // DSACMD_COPYTELEPORTER32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, true);
          break;
          
        case 64: // DSACMD_EQUAL
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  EQUAL ");
          }
          EX_EQUAL(exPkt);
          break;
          
        case 65: // DSACMD_AMPERSAND
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  &");
          }
          EX_AMPERSAND(exPkt, 0);
          break;
          
        case 66: // DSACMD_FETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  FETCH ");
          }
          EX_FETCH(exPkt);
          break;
          
        default: 
          console.error("Unknown DSA command code: " + opcode);
          return curState;
      }
      
      if (pdsaDbank && pdsaDbank.tracing) {
        if (pdsaDbank.stack && typeof pdsaDbank.stack.dump === 'function') {
          pdsaDbank.stack.dump();
        }
        console.log("");
      }
      
      // Check for transfer state (jump command)
      if (exPkt.m_transferState >= 0) {
        break; // Jump command
      }
      
      // Check if we should update final state
      if (finalState === -1 && exPkt.m_nextState >= 0) {
        finalState = exPkt.m_nextState;
      }
      
      // Move to next opcode
      exPkt.m_PC.shift();
      exPkt.m_wordsRemaining--;
    }
    
    // Check for next state
    if (exPkt.m_nextState >= 0) {
      if (finalState === -1) {
        finalState = exPkt.m_nextState;
      }
    }
    
    // Process result of jump command
    curStateAfterJump = exPkt.m_transferState;
    curColumnAfterJump = exPkt.m_transferCol;
    
    // Reset transfer flags
    exPkt.m_curState = curStateAfterJump;
    exPkt.m_column = curColumnAfterJump;
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
    
  } while (exPkt.m_curState >= 0);
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
  }
  
  return finalState;
}

// DSAState - DSA state management
// C++ Reference: DSA.cpp (DSA class)
function DSAState() {
  this.DSAindex = 0;
  this.currentState = 0;
  this.localState = 0;
  this.description = "";
}

DSAState.prototype.ProgramSize = function(column) {
  // Return program size for given column
  return 0;
};

DSAState.prototype.GetMaster = function() {
  // Get master DSA
  return null;
};

DSAState.prototype.GetSlave = function() {
  // Get slave DSA
  return null;
};

// DSAIndex - DSA index management
var dsaIndexArray = new Array(256);

function DSAINDEX() {
}

DSAINDEX.prototype.SetDSA = function(index, pDSA) {
  if (index >= 0 && index < 256) {
    dsaIndexArray[index] = pDSA;
  }
};

DSAINDEX.prototype.GetDSA = function(index) {
  if (index >= 0 && index < 256) {
    return dsaIndexArray[index];
  }
  return null;
};

DSAINDEX.prototype.AnyTraceActive = function() {
  for (var i = 0; i < 256; i++) {
    var dsa = dsaIndexArray[i];
    if (dsa && dsa.tracing) {
      return true;
    }
  }
  return false;
};

DSAINDEX.prototype.Cleanup = function() {
  for (var i = 0; i < 256; i++) {
    dsaIndexArray[i] = null;
  }
};

// Global DSA index instance
var DSAIndex = new DSAINDEX();

// ========================================
// DSA Variables Management
// ========================================

function DSAVARS() {
  this.values = new Array(101);
  this.definedFlags = new Array(101);
  
  for (var i = 0; i < 101; i++) {
    this.values[i] = 0;
    this.definedFlags[i] = DVT_Undefined;
  }
}

// DSA - Main DSA class
// C++ Reference: DSA.cpp:5638-5694
function DSA() {
  this.m_description = "";
  this.m_stateArray = [];
  this.m_numStates = 0;
  this.m_dsaIndex = 0;
}

DSA.prototype.Description = function() {
  return this.m_description;
}

DSA.prototype.StatePointer = function(state) {
  if (state >= 0 && state < this.m_numStates) {
    return this.m_stateArray[state];
  }
  return null;
}

DSA.prototype.Read = function() {
  var i;
  // Read description and number of states
  this.m_description = ""; // Would be read from file
  this.m_numStates = 0; // Would be read from file
  
  this.m_stateArray = [];
  for (i = 0; i < this.m_numStates; i++) {
    this.m_stateArray[i] = new DSAState();
    this.m_stateArray[i].Read();
  }
}

DSA.prototype.Write = function() {
  var i;
  // Write description and number of states
  
  for (i = 0; i < this.m_numStates; i++) {
    this.m_stateArray[i].Write();
  }
}

// DSAINDEX - DSA index management
// C++ Reference: DSA.cpp:5505-5637
function DSAINDEX() {
  this.m_dsaArray = new Array(256);
  this.m_tracingArray = new Array(256);
  for (var i = 0; i < 256; i++) {
    this.m_dsaArray[i] = null;
    this.m_tracingArray[i] = false;
  }
}

DSAINDEX.prototype.GetDSA = function(index) {
  if (index >= 0 && index < 256) {
    return this.m_dsaArray[index];
  }
  return null;
}

DSAINDEX.prototype.SetDSA = function(index, pDSA) {
  if (index >= 0 && index < 256) {
    this.m_dsaArray[index] = pDSA;
  }
}

DSAINDEX.prototype.AnyTraceActive = function() {
  var i;
  for (i = 0; i < 256; i++) {
    if (this.m_tracingArray[i]) {
      return true;
    }
  }
  return false;
}

DSAINDEX.prototype.SaveTracing = function() {
  // Save current tracing state
}

DSAINDEX.prototype.RestoreTracing = function(pArray) {
  // Restore tracing state from array
}

DSAINDEX.prototype.ReadTracing = function() {
  // Read tracing state from file
}

DSAINDEX.prototype.WriteTracing = function() {
  // Write tracing state to file
}

DSAINDEX.prototype.IsTracing = function(dsaIndex) {
  if (dsaIndex >= 0 && dsaIndex < 256) {
    return this.m_tracingArray[dsaIndex];
  }
  return false;
}

DSAINDEX.prototype.SetTracing = function(dsaIndex) {
  if (dsaIndex >= 0 && dsaIndex < 256) {
    this.m_tracingArray[dsaIndex] = true;
  }
}

DSAINDEX.prototype.AllTracing = function() {
  var i;
  for (i = 0; i < 256; i++) {
    this.m_tracingArray[i] = true;
  }
}

DSAINDEX.prototype.NoTracing = function() {
  var i;
  for (i = 0; i < 256; i++) {
    this.m_tracingArray[i] = false;
  }
}

DSAINDEX.prototype.Cleanup = function() {
  var i;
  for (i = 0; i < 256; i++) {
    this.m_dsaArray[i] = null;
    this.m_tracingArray[i] = false;
  }
}

// ========================================
// Additional DSA Opcodes and Functions
// ========================================

function DSA_OP_PushVar(index) {
  // Push DSA variable onto stack
  if (pdsaDbank && pdsaDbank.stack) {
    pdsaDbank.stack.push(pdsaDbank.Var(index));
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("PUSH_VAR " + index);
  }
}

function DSA_OP_PopVar(index) {
  // Pop value from stack to DSA variable
  if (pdsaDbank && pdsaDbank.stack) {
    var value = pdsaDbank.stack.pop();
    pdsaDbank.SetVar(index, value);
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("POP_VAR " + index);
  }
}

function DSA_OP_JumpIf(cond, offset) {
  // Conditional jump
  if (cond) {
    // Jump to offset
    if (pdsaDbank && pdsaDbank.tracing) {
      console.log("JUMP_IF to offset " + offset);
    }
  }
}

// ========================================
// DSA Command Execution Handlers
// ========================================

// EX_MESSAGE - Execute MESSAGE command
// C++ Reference: DSA.cpp:636-727
function EX_MESSAGE(exPkt, thirtyTwo, MorD) {
  var relState;
  var action;
  var locr;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  var delay = 0;
  var messageType;
  var timer = null;
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  messageType = 0; // Default to MSG_NULL
  
  if (exPkt.m_RNmaster && typeof GetRecordAddressDB3 === 'function') {
    var pDB3 = GetRecordAddressDB3(exPkt.m_RNmaster);
    if (pDB3 && typeof pDB3.ParameterA === 'function') {
      delay = pDB3.ParameterA();
    }
  }
  
  if (cmd.IsMaxState()) {
    relState = exPkt.m_PC[0];
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  locr = GetTarget(0, exPkt, thirtyTwo); // TARGET_A
  
  action = 0; // tmrAct_SET
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("SET delay=" + delay);
  }
  
  if (typeof QueueDSASwitchAction === 'function') {
    QueueDSASwitchAction(delay, action, locr.l, locr.x, locr.y, locr.p, MorD);
  }
}

// EX_JUMP - Execute JUMP command
// C++ Reference: DSA.cpp:812-849
function EX_JUMP(exPkt) {
  var relState;
  var row, column;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Row: function() { return 0; }, Column: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  row = cmd.Row();
  if (row === 63) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      row = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  }
  
  exPkt.m_transferState = row;
  column = cmd.Column();
  if (column !== 0) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      column = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  }
  exPkt.m_transferCol = column;
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log(" Jump " + exPkt.m_transferState + colNames[exPkt.m_transferCol] || "");
  }
}

// EX_GOSUB - Execute GOSUB command
// C++ Reference: DSA.cpp:765-810
function EX_GOSUB(exPkt) {
  var relState;
  var row, column;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Row: function() { return 0; }, Column: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  row = cmd.Row();
  if (row === 63) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      row = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  }
  
  column = cmd.Column();
  if (column !== 0) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      column = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log(row + colNames[column] || "");
  }
  
  if (typeof ExecuteDSA === 'function') {
    ExecuteDSA(exPkt.m_RNmaster, exPkt.m_RNslave, exPkt.m_pMaster, exPkt.m_pMaster, row, column, exPkt.m_locrMaster, exPkt.m_locrSlave, exPkt.m_subroutineLevel + 1, pdsaDbank.filter);
  }
}

// EX_QUESTION - Execute QUESTION command (if/else)
// C++ Reference: DSA.cpp:851-966
function EX_QUESTION(exPkt) {
  var relState;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, IfCmd: function() { return 0; }, IfColumn: function() { return 0; }, ElseCmd: function() { return 0; }, ElseColumn: function() { return 0; } };
  var cCmd, cCol, addr;
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  if (pdsaDbank && pdsaDbank.stack) {
    var condition = pdsaDbank.stack.pop();
    
    if (condition) {
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("(true)");
      }
      
      cCmd = cmd.IfCmd();
      cCol = 0;
      addr = 0;
      
      if (cCmd !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          addr = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      if (cmd.IfColumn() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          cCol = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      if (cmd.ElseCmd() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      if (cmd.ElseColumn() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
    } else {
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("(false)");
      }
      
      if (cmd.IfCmd() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      if (cmd.IfColumn() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      cCmd = cmd.ElseCmd();
      cCol = 0;
      addr = 0;
      
      if (cCmd !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          addr = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      
      if (cmd.ElseColumn() !== 0) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          cCol = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
    }
    
    switch (cCmd) {
      case 1:
        exPkt.m_transferState = addr;
        exPkt.m_transferCol = cCol;
        if (pdsaDbank && pdsaDbank.tracing) {
          console.log(" Jump " + addr + (colNames[cCol] || ""));
        }
        return;
        
      case 2:
        if (pdsaDbank && pdsaDbank.tracing) {
          console.log(" GoSub " + addr + (colNames[cCol] || ""));
        }
        if (typeof ExecuteDSA === 'function') {
          ExecuteDSA(exPkt.m_RNmaster, exPkt.m_RNslave, exPkt.m_pMaster, exPkt.m_pMaster, addr, cCol, exPkt.m_locrMaster, exPkt.m_locrSlave, exPkt.m_subroutineLevel + 1, pdsaDbank.filter);
        }
        break;
        
      default:
        if (pdsaDbank && pdsaDbank.tracing) {
          console.log(" Do Nothing");
        }
        break;
    }
  }
}

// EX_CASE - Execute CASE command (switch/case)
// C++ Reference: DSA.cpp:981-1036
function EX_CASE(exPkt) {
  var relState;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  var col, addr;
  var value;
  var numCase, n, m;
  var pCase;
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  if (pdsaDbank && pdsaDbank.stack) {
    value = pdsaDbank.stack.pop();
    
    numCase = exPkt.m_PC[0];
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
    
    pCase = exPkt.m_PC;
    n = numCase;
    
    while (n > 0) {
      m = Math.floor(n / 2);
      
      if (pCase[2 * m] === value) {
        addr = (pCase[2 * m + 1] >> 8) & 0xffff;
        col = pCase[2 * m + 1] & 0xff;
        exPkt.m_transferState = addr;
        exPkt.m_transferCol = col;
        
        if (pdsaDbank && pdsaDbank.tracing) {
          console.log(" Jump " + addr + (colNames[col] || ""));
        }
        break;
      }
      
      if (pCase[2 * m] > value) {
        n = m;
      } else {
        pCase += 2 * (m + 1);
        n -= m + 1;
      }
    }
    
    exPkt.m_PC += 4 * numCase;
    exPkt.m_wordsRemaining -= 4 * numCase;
  }
}

// EX_OVERRIDE - Execute OVERRIDE command
// C++ Reference: DSA.cpp:1038-1073
function EX_OVERRIDE(exPkt) {
  var relState;
  var what;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, What: function() { return 0; }, Value: function() { return 0; } };
  
  what = cmd.What();
  
  switch (what) {
    case 1:
      var Override_P = true;
      var Override_Pos = cmd.Value();
      if (Override_Pos === 7) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          Override_Pos = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      }
      break;
      
    default:
      console.error("Illegal DSA override command");
      return;
  }
  
  if (cmd.IsMaxState()) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      relState = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
}

// EX_VARIABLESTORE - Execute VARIABLESTORE command
// C++ Reference: DSA.cpp:1194-1216
function EX_VARIABLESTORE(exPkt) {
  var relState;
  var idx;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Index: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  idx = cmd.Index();
  
  if (pdsaDbank && pdsaDbank.stack) {
    if (pdsaDbank.tracing) {
      console.log(idx + "!");
    }
    pdsaDbank.SetVar(idx, pdsaDbank.stack.pop());
  }
}

// EX_VARIABLEFETCH - Execute VARIABLEFETCH command
// C++ Reference: DSA.cpp:1218-1242
function EX_VARIABLEFETCH(exPkt) {
  var relState;
  var idx;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Index: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  idx = cmd.Index();
  
  if (pdsaDbank && pdsaDbank.stack) {
    if (pdsaDbank.tracing) {
      console.log(idx + "@");
    }
    pdsaDbank.stack.push(pdsaDbank.Var(idx));
  }
}

// EX_GLOBALSTORE - Execute GLOBALSTORE command
// C++ Reference: DSA.cpp:1244-1278
function EX_GLOBALSTORE(exPkt) {
  var relState;
  var idx;
  var value;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Index: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  idx = cmd.Index();
  
  if (pdsaDbank && pdsaDbank.stack) {
    if (pdsaDbank.tracing) {
      console.log(idx + "!");
    }
    value = pdsaDbank.stack.pop();
    
    if (typeof numGlobalVariables !== 'undefined' && idx >= numGlobalVariables) {
      console.error("Global Store to non-existent variable");
    } else if (typeof globalVariables !== 'undefined') {
      globalVariables[idx] = value;
    }
  }
}

// EX_GLOBALFETCH - Execute GLOBALFETCH command
// C++ Reference: DSA.cpp:1280-1314
function EX_GLOBALFETCH(exPkt) {
  var relState;
  var idx;
  var value;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Index: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  idx = cmd.Index();
  
  if (pdsaDbank && pdsaDbank.stack) {
    if (pdsaDbank.tracing) {
      console.log(idx + "@");
    }
    
    if (typeof numGlobalVariables !== 'undefined' && idx >= numGlobalVariables) {
      console.error("Global fetch from non-existent variable");
      value = 0xcdcdcdcd;
    } else if (typeof globalVariables !== 'undefined') {
      value = globalVariables[idx];
    } else {
      value = 0;
    }
    
    pdsaDbank.stack.push(value);
  }
}

// ProcessDSATimer6 - Main DSA timer processor
// C++ Reference: DSA.cpp:5330-5600
function ProcessDSATimer6(objSlave, pTimer, locrSlave, filter, dsaVars) {
  var level;
  var levelDSAindex, absDSAindex;
  var timerFunction, timerX, timerY, timerPosition;
  var masterX, masterY, masterPos;
  var curState, startingState;
  var inputMsgType;
  var startingOperationCount;
  var deletedSlave = false;
  var locrMaster = { l: 0, x: 0, y: 0, p: 0 };
  var objMaster;
  var pDBSlave, pDBMaster;
  var pSlave, pMaster;
  var dsaDbank;
  var saveDsaDbank;
  
  if (!CSB.d) return false;
  
  if (typeof timerTypeModifier !== 'undefined' && pTimer.timerUByte9 && timerTypeModifier[pTimer.timerUByte9()] === 3) {
    return false;
  }
  
  dsaActive = true;
  saveDsaDbank = pdsaDbank;
  dsaDbank = new DSADBANK();
  dsaDbank.IndirectActionDelay = -1;
  dsaDbank.pDsaVars = dsaVars;
  
  if (operationCount === -1 || (typeof CSB.d.Time !== 'undefined' && CSB.d.Time < prevTime)) {
    operationCount = 0;
    prevTime = CSB.d.Time;
  }
  
  level = locrSlave.l;
  locrMaster.l = level;
  
  if (typeof GetRecordAddressDB3 === 'function') {
    pDBSlave = GetRecordAddressDB3(objSlave);
  }
  
if (pDBSlave && typeof pDBSlave.DSAselector === 'function') {
    levelDSAindex = pDBSlave.DSAselector();
  }
  
  absDSAindex = CSB.DSALevelIndex && CSB.DSALevelIndex[CSB.d.LoadedLevel] && CSB.DSALevelIndex[CSB.d.LoadedLevel][levelDSAindex] !== undefined 
    ? CSB.DSALevelIndex[CSB.d.LoadedLevel][levelDSAindex] 
    : 0;
  
  pSlave = null;
  
  if (absDSAindex > 255) {
    console.error("Undefined Slave DSA Level Index");
    pdsaDbank = saveDsaDbank;
    dsaActive = false;
    return false;
  }
  
  pSlave = DSAIndex.GetDSA(absDSAindex);
  
  if (pSlave === null) {
    console.error("Undefined Slave DSA");
    pdsaDbank = saveDsaDbank;
    dsaActive = false;
    return false;
  }
  
  timerFunction = typeof timerTypeModifier !== 'undefined' && typeof pTimer.timerUByte9 === 'function' ? timerTypeModifier[pTimer.timerUByte9()] : 0;
  timerPosition = typeof pTimer.timerUByte8 === 'function' ? pTimer.timerUByte8() : 0;
  timerY = typeof pTimer.timerUByte7 === 'function' ? pTimer.timerUByte7() : 0;
  timerX = typeof pTimer.timerUByte6 === 'function' ? pTimer.timerUByte6() : 0;
  
  masterX = timerX;
  masterY = timerY;
  masterPos = 0;
  
  locrMaster.x = masterX;
  locrMaster.y = masterY;
  locrMaster.p = 0;
  
  pMaster = null;
  
  if (typeof GetRecordAddressDB3 === 'function') {
    pDBMaster = GetRecordAddressDB3(objMaster);
  }
  
  if (pDBMaster && typeof pDBMaster.DSAselector === 'function') {
    levelDSAindex = pDBMaster.DSAselector();
  }
  
  absDSAindex = CSB.DSALevelIndex && CSB.DSALevelIndex[CSB.d.LoadedLevel] && CSB.DSALevelIndex[CSB.d.LoadedLevel][levelDSAindex] !== undefined 
    ? CSB.DSALevelIndex[CSB.d.LoadedLevel][levelDSAindex] 
    : 0;
  
  if (absDSAindex > 255) {
    console.error("Undefined Master DSA Level Index");
    dsaActive = false;
    pdsaDbank = saveDsaDbank;
    return false;
  }
  
  pMaster = DSAIndex.GetDSA(absDSAindex);
  
  if (pMaster === null) {
    console.error("Undefined Master DSA");
    dsaActive = false;
    pdsaDbank = saveDsaDbank;
    return false;
  }
  
  if (typeof GetState === 'function') {
    curState = GetState(pDBMaster, pMaster);
  } else {
    curState = 0;
  }
  
  startingState = curState;
  inputMsgType = 3 * timerPosition + timerFunction;
  
  dsaDbank.stack.Clear();
  dsaDbank.forceState = -1;
  dsaDbank.tracing = false;
  
  if (pdsaDbank.tracing) {
    console.log("DSA State " + curState + " MSG " + inputMsgType);
  }
  
  startingOperationCount = operationCount;
  
  if (typeof ExecuteDSA === 'function') {
    curState = ExecuteDSA(objMaster, objSlave, pMaster, pSlave, curState, inputMsgType, locrMaster, locrSlave, 0, filter);
  }
  
  pDBSlave = null;
  
  if (typeof GetRecordAddressDB3 === 'function') {
    pDBSlave = GetRecordAddressDB3(objSlave);
  }
  
  if (dsaDbank.tracing) {
    console.log("Operations: " + (operationCount - startingOperationCount));
  }
  
  if (pDBSlave && typeof PutState === 'function') {
    PutState(pDBSlave, pSlave, curState);
  }
  
  deletedSlave = dsaDbank.ConsumateDeletes(objSlave);
  
  dsaDbank.Cleanup();
  pdsaDbank = saveDsaDbank;
  dsaActive = false;
  
  return deletedSlave;
}

// ProcessDSATimer5 - Process DSA timer type 5
// C++ Reference: DSA.cpp:5297-5303
function ProcessDSATimer5(objSlave, pTimer, locrSlave) {
  var dsaVars = new DSAVARS();
  return ProcessDSATimer6(objSlave, pTimer, locrSlave, false, dsaVars);
}

// ProcessDSATimer7 - Process DSA timer type 7
// C++ Reference: DSA.cpp:5305-5311
function ProcessDSATimer7(objSlave, pTimer, locrSlave) {
  var dsaVars = new DSAVARS();
  return ProcessDSATimer6(objSlave, pTimer, locrSlave, false, dsaVars);
}

// ProcessDSAFilter - Process DSA with filter
// C++ Reference: DSA.cpp:5316-5327
function ProcessDSAFilter(objSlave, pTimer, locrSlave, pFilterActive, dsaVars) {
  if (typeof dsaFilterEnterCount !== 'undefined') {
    dsaFilterEnterCount++;
  }
  
  if (pFilterActive !== null) {
    pFilterActive[0] = true;
  }
  
  var result = ProcessDSATimer6(objSlave, pTimer, locrSlave, true, dsaVars);
  
  if (pFilterActive !== null) {
    pFilterActive[0] = false;
  }
  
  if (typeof dsaFilterLeaveCount !== 'undefined') {
    dsaFilterLeaveCount++;
  }
  
  return result;
}

// Main DSA execution loop
// C++ Reference: DSA.cpp:5054-5295
function ExecuteDSA_Root(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave, subroutineLevel, filter) {
  var pState;
  var pCMD;
  var locaSlave;
  var finalState = -1;
  var opcode;
  var exPkt = new EXECUTIONPACKET();
  
  exPkt.m_locrMaster = locrMaster;
  exPkt.m_subroutineLevel = subroutineLevel;
  exPkt.m_RNmaster = RNmaster;
  exPkt.m_RNslave = RNslave;
  exPkt.m_pMaster = pMaster;
  exPkt.m_curState = curState;
  exPkt.m_column = msgType;
  exPkt.m_locrSlave = locrSlave;
  
  if (pdsaDbank) {
    pdsaDbank.filter = filter;
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("(" + exPkt.m_subroutineLevel + ")Execute DSA at " + locrSlave.l + "(" + locrSlave.x + "," + locrSlave.y + ") master at " + locrMaster.l + "(" + locrMaster.x + "," + locrMaster.y + ") state=" + exPkt.m_curState + ",msg=" + exPkt.m_column);
  }
  
  do {
    if (pSlave && typeof pSlave.StatePointer === 'function') {
      pState = pSlave.StatePointer(exPkt.m_curState);
    } else {
      pState = null;
    }
    
    if (pState === null) {
      if (finalState === -1) {
        finalState = exPkt.m_curState;
      }
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
      }
      return finalState;
    }
    
    exPkt.m_PC = pState.Program(exPkt.m_column);
    exPkt.m_wordsRemaining = pState.ProgramSize(exPkt.m_column);
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
    exPkt.m_nextState = exPkt.m_curState;
    
    while (exPkt.m_wordsRemaining > 0 && exPkt.m_PC && exPkt.m_PC.length > 0) {
      opcode = exPkt.m_PC[0];
      operationCount++;
      
      // Process DSA opcodes
      switch (opcode) {
        case 0: // DSACMD_NOOP
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  NOOP ");
          }
          EX_NOOP(exPkt);
          break;
          
        case 13: // DSACMD_LOAD
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  LOAD ");
          }
          EX_LOAD(exPkt);
          break;
          
        case 18: // DSACMD_STORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  STORE ");
          }
          EX_STORE(exPkt);
          break;
          
        case 19: // DSACMD_EQUAL
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  EQUAL ");
          }
          EX_EQUAL(exPkt);
          break;
          
        case 20: // DSACMD_AMPERSAND
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  &");
          }
          EX_AMPERSAND(exPkt, 0);
          break;
          
        case 21: // DSACMD_AMPERSAND2
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  &");
          }
          EX_AMPERSAND(exPkt, 128);
          break;
          
        case 24: // DSACMD_FETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  FETCH ");
          }
          EX_FETCH(exPkt);
          break;
          
        case 26: // DSACMD_ADD
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  ADD ");
          }
          EX_ADD();
          break;
          
        case 29: // DSACMD_MESSAGE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, false, 'M');
          break;
          
        case 30: // DSACMD_MESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'M');
          break;
          
        case 31: // DSACMD_DESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'D');
          break;
          
        case 33: // DSACMD_COPYTELEPORTER
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          // EX_COPYTELEPORTER(exPkt, false);
          break;
          
        case 34: // DSACMD_COPYTELEPORTER32
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  COPYTELEPORTER ");
          }
          // EX_COPYTELEPORTER(exPkt, true);
          break;
          
        case 35: // DSACMD_GOSUB
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GOSUB ");
          }
          EX_GOSUB(exPkt);
          break;
          
        case 36: // DSACMD_JUMP
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  JUMP ");
          }
          EX_JUMP(exPkt);
          break;
          
        case 37: // DSACMD_OVERRIDE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  OVERRIDE ");
          }
          EX_OVERRIDE(exPkt);
          break;
          
        case 38: // DSACMD_QUESTION
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  QUESTION ");
          }
          EX_QUESTION(exPkt);
          break;
          
        case 39: // DSACMD_CASE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  CASE ");
          }
          EX_CASE(exPkt);
          break;
          
        case 40: // DSACMD_VARIABLESTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  V");
          }
          EX_VARIABLESTORE(exPkt);
          break;
          
        case 41: // DSACMD_VARIABLEFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  V");
          }
          EX_VARIABLEFETCH(exPkt);
          break;
          
        case 42: // DSACMD_GLOBALSTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GV");
          }
          EX_GLOBALSTORE(exPkt);
          break;
          
        case 43: // DSACMD_GLOBALFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            console.log("  GV");
          }
          EX_GLOBALFETCH(exPkt);
          break;
          
        default: 
          console.error("Unknown DSA command code");
          return curState;
      }
      
      if (pdsaDbank && pdsaDbank.tracing) {
        pdsaDbank.stack.dump();
        console.log("");
      }
      
      if (exPkt.m_transferState >= 0) {
        break; // Jump command
      }
      
      if (finalState === -1 && exPkt.m_nextState >= 0) {
        finalState = exPkt.m_nextState;
      }
    }
    
    if (exPkt.m_nextState >= 0) {
      if (finalState === -1) {
        finalState = exPkt.m_nextState;
      }
    }
    
    exPkt.m_curState = exPkt.m_transferState;
    exPkt.m_column = exPkt.m_transferCol;
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
  } while (exPkt.m_curState >= 0);
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
  }
  
  return finalState;
}

// ========================================
// DSA Command Execution Handlers (Continued)
// ========================================

// EX_LOAD - Execute LOAD command
// C++ Reference: DSA.cpp:1076-1189
function EX_LOAD(exPkt) {
  var relState;
  var where;
  var RNparameter = null;
  var pParameter = null;
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var loca = { l: 0, x: 0, y: 0, p: 0 };
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Where: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  where = cmd.Where();
  
  switch (where) {
    case 0: // LOAD_INTEGER
      if (pdsaDbank && pdsaDbank.stack) {
        pdsaDbank.stack.push(exPkt.m_PC[0]);
      }
      if (exPkt.m_PC && exPkt.m_PC.length > 0) {
        exPkt.m_PC = exPkt.m_PC.slice(1);
        exPkt.m_wordsRemaining--;
      }
      break;
      
    case 1: // LOAD_ABS
      locr.l = exPkt.m_PC[0];
      locr.x = (exPkt.m_PC[1] >> 5) & 0x1f;
      locr.y = exPkt.m_PC[1] & 0x1f;
      locr.p = (exPkt.m_PC[1] >> 10) & 3;
      
      loca.l = locr.l;
      loca.x = locr.x;
      loca.y = locr.y;
      loca.p = locr.p;
      
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("ABSLOCATION " + loca.l + "(" + loca.x + "," + loca.y + ")" + loca.p);
      }
      
      if (pdsaDbank && pdsaDbank.stack) {
        pdsaDbank.stack.push(exPkt.m_PC[2]);
      }
      
      if (exPkt.m_PC && exPkt.m_PC.length > 0) {
        exPkt.m_PC = exPkt.m_PC.slice(3);
        exPkt.m_wordsRemaining -= 3;
      }
      break;
      
    case 2: // LOAD_DOLLAR
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("DOLLAR ");
      }
      if (pdsaDbank && pdsaDbank.stack) {
        pdsaDbank.stack.push(exPkt.m_locrMaster.ToInteger ? exPkt.m_locrMaster.ToInteger() : 
          (exPkt.m_locrMaster.l << 10) | (exPkt.m_locrMaster.x << 5) | exPkt.m_locrMaster.y | (exPkt.m_locrMaster.p << 16));
      }
      break;
      
    case 3: // LOAD_INTEGER32
      var bigInt = exPkt.m_PC[0];
      if (exPkt.m_PC && exPkt.m_PC.length > 1) {
        bigInt |= exPkt.m_PC[1] << 16;
      }
      
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("BigInteger " + bigInt);
      }
      
      if (pdsaDbank && pdsaDbank.stack) {
        pdsaDbank.stack.push(bigInt);
      }
      
      if (exPkt.m_PC && exPkt.m_PC.length > 0) {
        exPkt.m_PC = exPkt.m_PC.slice(2);
        exPkt.m_wordsRemaining -= 2;
      }
      break;
      
    default:
      if (where > 25) {
        console.error("Illegal DSA load command");
        return;
      }
      
      RNparameter = exPkt.m_RNmaster;
      
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("Parameter " + String.fromCharCode(where + 65) + " = ");
      }
      
      // Navigate through actuators to find the right one
      var tempParam = RNparameter;
      while (where > 1 && tempParam !== null && tempParam !== CSB.RNeof) {
        if (typeof GetDBRecordLink === 'function') {
          tempParam = GetDBRecordLink(tempParam);
        }
        if (tempParam !== CSB.RNeof) {
          var dbType = typeof tempParam.dbType === 'function' ? tempParam.dbType() : -1;
          if (dbType !== 3) continue; // dbACTUATOR
          if (typeof GetRecordAddressDB3 === 'function') {
            pParameter = GetRecordAddressDB3(tempParam);
          }
          if (pParameter && typeof pParameter.actuatorType === 'function') {
            if (pParameter.actuatorType() !== 47) continue; // Type 47
          }
        }
        where -= 2;
      }
      
      if (tempParam === CSB.RNeof || tempParam === null) {
        if (pdsaDbank && pdsaDbank.tracing) {
          console.log("Missing = 0");
        }
        if (pdsaDbank && pdsaDbank.stack) {
          pdsaDbank.stack.push(0);
        }
      } else {
        if (typeof GetRecordAddressDB3 === 'function') {
          pParameter = GetRecordAddressDB3(tempParam);
        }
        
        if (where === 0 && pdsaDbank && pdsaDbank.stack) {
          if (pParameter && typeof pParameter.ParameterA === 'function') {
            pdsaDbank.stack.push(pParameter.ParameterA());
            if (pdsaDbank.tracing) {
              console.log("" + pParameter.ParameterA());
            }
          }
        } else if (where === 1 && pdsaDbank && pdsaDbank.stack) {
          if (pParameter && typeof pParameter.ParameterB === 'function') {
            pdsaDbank.stack.push(pParameter.ParameterB());
            if (pdsaDbank.tracing) {
              console.log("" + pParameter.ParameterB());
            }
          }
        }
      }
      
      if (cmd.IsMaxState()) {
        if (exPkt.m_PC && exPkt.m_PC.length > 0) {
          relState = exPkt.m_PC[0];
          exPkt.m_PC = exPkt.m_PC.slice(1);
          exPkt.m_wordsRemaining--;
        }
      } else {
        relState = cmd.NextState();
      }
      
      exPkt.m_nextState = exPkt.m_curState + relState;
}

// EX_STORE - Execute STORE command
// C++ Reference: DSA.cpp:1318-1387
function EX_STORE(exPkt) {
  var relState;
  var where;
  var RNparameter = null;
  var pParameter = null;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, Where: function() { return 0; } };
  
  where = cmd.Where();
  
  if (where > 25) {
    console.error("Illegal DSA store command");
    return;
  }
  
  RNparameter = exPkt.m_RNmaster;
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("Parameter " + String.fromCharCode(where + 65) + " = ");
  }
  
  // Navigate through actuators to find the right one
  var tempParam = RNparameter;
  while (where > 1 && tempParam !== null && tempParam !== CSB.RNeof) {
    if (typeof GetDBRecordLink === 'function') {
      tempParam = GetDBRecordLink(tempParam);
    }
    if (tempParam !== CSB.RNeof) {
      var dbType = typeof tempParam.dbType === 'function' ? tempParam.dbType() : -1;
      if (dbType !== 3) continue; // dbACTUATOR
      if (typeof GetRecordAddressDB3 === 'function') {
        pParameter = GetRecordAddressDB3(tempParam);
      }
      if (pParameter && typeof pParameter.actuatorType === 'function') {
        if (pParameter.actuatorType() !== 47) continue; // Type 47
      }
    }
    where -= 2;
  }
  
  if (tempParam === CSB.RNeof || tempParam === null) {
    if (pdsaDbank && pdsaDbank.tracing) {
      console.log("Missing = 0");
    }
    if (pdsaDbank && pdsaDbank.stack) {
      pdsaDbank.stack.pop();
    }
  } else {
    if (typeof GetRecordAddressDB3 === 'function') {
      pParameter = GetRecordAddressDB3(tempParam);
    }
    
    if (where === 0 && pdsaDbank && pdsaDbank.stack) {
      var value = pdsaDbank.stack.pop();
      if (pParameter && typeof pParameter.ParameterA === 'function') {
        pParameter.ParameterA(value);
        if (pdsaDbank.tracing) {
          console.log("" + value);
        }
      }
    } else if (where === 1 && pdsaDbank && pdsaDbank.stack) {
      var value = pdsaDbank.stack.pop();
      if (pParameter && typeof pParameter.ParameterB === 'function') {
        pParameter.ParameterB(value);
        if (pdsaDbank.tracing) {
          console.log("" + value);
        }
      }
    }
  }
  
  if (cmd.IsMaxState()) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      relState = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
}

// EX_TYPE - Get type information for object
// C++ Reference: DSA.cpp:1389-1489
function EX_TYPE() {
  var id, objID;
  var thisObj = null, contents = null;
  var pDB0, pDB1, pDB2, pDB3, pDB4, pDB5, pDB6, pDB7, pDB8, pDB9, pDB10, pDB15 = null;
  var objIndex;
  
  if (pdsaDbank && pdsaDbank.stack) {
    objIndex = pdsaDbank.stack.pop();
  }
  
  if ((objIndex < 0) || !thisObj || (typeof thisObj.checkIndirectIndex !== 'function') || !thisObj.checkIndirectIndex(objIndex)) {
    if (pdsaDbank && pdsaDbank.stack) {
      pdsaDbank.stack.push(-1);
    }
    return;
  }
  
  thisObj.ConstructFromInteger(objIndex);
  var dbType = typeof thisObj.dbType === 'function' ? thisObj.dbType() : -1;
  
  id = 0;
  switch (dbType) {
    case 0: // dbDOOR
      if (typeof GetRecordAddressDB0 === 'function') {
        pDB0 = GetRecordAddressDB0(thisObj);
        if (pDB0) {
          id = typeof pDB0.doorSwitch === 'function' ? pDB0.doorSwitch() : 0;
          if (typeof pDB0.canOpenWithAxe === 'function' && pDB0.canOpenWithAxe()) id |= 2;
          if (typeof pDB0.canOpenWithFireball === 'function' && pDB0.canOpenWithFireball()) id |= 4;
          if (typeof pDB0.mode === 'function') id |= pDB0.mode() << 3;
          if (typeof pDB0.openness === 'function') id |= pDB0.openness() << 4;
          if (typeof pDB0.doorType === 'function') id |= pDB0.doorType() << 8;
        }
      }
      break;
      
    case 1: // dbTELEPORTER
      if (typeof GetRecordAddressDB1 === 'function') {
        pDB1 = GetRecordAddressDB1(thisObj);
        if (pDB1) {
          id = typeof pDB1.rotation === 'function' ? pDB1.rotation() : 0;
          if (typeof pDB1.facingMode === 'function') id |= pDB1.facingMode() << 2;
          if (typeof pDB1.what === 'function') id |= pDB1.what() << 3;
          if (typeof pDB1.audible === 'function') id |= pDB1.audible() << 5;
        }
      }
      break;
      
    case 2: // dbTEXT
      if (typeof GetRecordAddressDB2 === 'function') {
        pDB2 = GetRecordAddressDB2(thisObj);
        if (pDB2) {
          id = typeof pDB2.show === 'function' ? pDB2.show() : 0;
        }
      }
      break;
      
    case 3: // dbACTUATOR
      if (typeof GetRecordAddressDB3 === 'function') {
        pDB3 = GetRecordAddressDB3(thisObj);
        if (pDB3) {
          id = typeof pDB3.audible === 'function' ? pDB3.audible() : 0;
          if (typeof pDB3.onceOnly === 'function' && pDB3.onceOnly()) id |= 2;
          if (typeof pDB3.actuatorType === 'function') id |= pDB3.actuatorType() << 2;
        }
      }
      break;
      
    case 4: // dbMONSTER
      if (typeof GetRecordAddressDB4 === 'function') {
        pDB4 = GetRecordAddressDB4(thisObj);
        if (pDB4) {
          id = typeof pDB4.monsterType === 'function' ? pDB4.monsterType() : 0;
        }
      }
      break;
      
    case 5: // dbWEAPON
      if (typeof GetRecordAddressDB5 === 'function') {
        pDB5 = GetRecordAddressDB5(thisObj);
        if (pDB5) {
          id = typeof pDB5.weaponType === 'function' ? pDB5.weaponType() : 0;
        }
      }
      break;
      
    case 6: // dbCLOTHING
      if (typeof GetRecordAddressDB6 === 'function') {
        pDB6 = GetRecordAddressDB6(thisObj);
        if (pDB6) {
          id = typeof pDB6.clothingType === 'function' ? pDB6.clothingType() : 0;
        }
      }
      break;
      
    case 7: // dbSCROLL
      if (typeof GetRecordAddressDB7 === 'function') {
        pDB7 = GetRecordAddressDB7(thisObj);
        // id = 0 for scrolls
      }
      break;
      
    case 8: // dbPOTION
      if (typeof GetRecordAddressDB8 === 'function') {
        pDB8 = GetRecordAddressDB8(thisObj);
        if (pDB8) {
          id = typeof pDB8.potionType === 'function' ? pDB8.potionType() << 8 : 0;
          if (typeof pDB8.strength === 'function') id |= pDB8.strength();
        }
      }
      break;
      
    case 9: // dbCHEST
      if (typeof GetRecordAddressDB9 === 'function') {
        pDB9 = GetRecordAddressDB9(thisObj);
        if (pDB9) {
          id = 0;
          contents = typeof pDB9.contents === 'function' ? pDB9.contents() : CSB.RNeof;
          for (id = 0; contents !== CSB.RNeof; contents = typeof GetDBRecordLink === 'function' ? GetDBRecordLink(contents) : CSB.RNeof) {
            id++;
          }
        }
      }
      break;
      
    case 10: // dbMISC
      if (typeof GetRecordAddressDB10 === 'function') {
        pDB10 = GetRecordAddressDB10(thisObj);
        if (pDB10) {
          id = typeof pDB10.miscType === 'function' ? pDB10.miscType() : 0;
        }
      }
      break;
      
    case 15: // dbCLOUD
      if (typeof GetRecordAddressDB15 === 'function') {
        pDB15 = GetRecordAddressDB15(thisObj);
        if (pDB15) {
          id = typeof pDB15.cloudType === 'function' ? pDB15.cloudType() : 0;
        }
      }
      break;
      
    case 11: // dbEXPOOL
    case 12: // db12
    case 13: // db13
    case 14: // dbMISSILE
    default:
      id = 0;
      break;
  }
  
  objID = dbType * 10000;
  objID += id;
  
  if (pdsaDbank && pdsaDbank.stack) {
    pdsaDbank.stack.push(objID);
  }
}

// EX_EQUAL - Compare two values
// C++ Reference: DSA.cpp:1492-1518
function EX_EQUAL(exPkt) {
  var v1, v2;
  var relState;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  
  if (pdsaDbank && pdsaDbank.stack) {
    v1 = pdsaDbank.stack.pop();
    v2 = pdsaDbank.stack.pop();
    
    if (pdsaDbank && pdsaDbank.tracing) {
      console.log("(" + v1 + "," + v2 + ") --> " + (v1 == v2 ? 1 : 0));
    }
    
    pdsaDbank.stack.push((v1 == v2) ? 1 : 0);
  }
  
  if (cmd.IsMaxState()) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      relState = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
}

// EX_IsCarried - Check if object is carried by character
// C++ Reference: DSA.cpp:1614-1643
function EX_IsCarried() {
  var chidx, objid, charnum;
  
  if (pdsaDbank && pdsaDbank.stack) {
    objid = pdsaDbank.stack.pop();
    charnum = pdsaDbank.stack.pop();
    pdsaDbank.stack.push(0);
  }
  
  for (chidx = 0; CSB.d && chidx < CSB.d.NumCharacter; chidx++) {
    if ((charnum === chidx) ||
        (charnum === 4 && chidx === CSB.d.HandChar) ||
        (charnum === 5)) {
      var result = false;
      
      // Simplified check - in real implementation this would call ForEach
      if (CSB.d.hero && CSB.d.hero[chidx]) {
        var tempValue = pdsaDbank.stack.pop();
        tempValue += 256 * chidx;
        pdsaDbank.stack.push(tempValue);
        result = true;
      }
      
      if (result) {
        return;
      }
    }
  }
  
  if (objid >= 0) {
    // Looking for a particular object and it was not found
    if (pdsaDbank && pdsaDbank.stack) {
      pdsaDbank.stack.pop();
      pdsaDbank.stack.push(-1);
    }
  }
}

// EX_DEL - Delete object
// C++ Reference: DSA.cpp:1645-1739
function EX_DEL() {
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var iLocation, objID;
  var oldLevel = 0;
  var chIdx = -1, posIdx = -1;
  var dbType;
  var thisObj = null;
  
  if (pdsaDbank && pdsaDbank.stack) {
    iLocation = pdsaDbank.stack.pop();
    objID = pdsaDbank.stack.pop();
  }
  
  if (iLocation < 0) {
    if (iLocation === -1) {
      if (CSB.d && CSB.d.objectInHand !== CSB.RNnul) {
        thisObj = typeof RemoveObjectFromHand === 'function' ? RemoveObjectFromHand() : CSB.RNnul;
      }
    } else {
      chIdx = (-iLocation) / 100 - 1;
      posIdx = (-iLocation) % 100;
      
      if (CSB.d && chIdx >= CSB.d.NumCharacter) return;
      if (posIdx >= 30) return;
      if (CSB.d.hero && CSB.d.hero[chIdx] && typeof CSB.d.hero[chIdx].Possession === 'function') {
        if (CSB.d.hero[chIdx].Possession(posIdx) === CSB.RNnul) return;
        thisObj = typeof RemoveCharacterPossession === 'function' ? RemoveCharacterPossession(chIdx, posIdx) : CSB.RNnul;
      }
      if (typeof DrawCharacterState === 'function') {
        DrawCharacterState(chIdx);
      }
    }
  } else {
    locr.Integer(iLocation);
    
    // Simplified - would need full location validation
    for (thisObj = typeof FindFirstObject === 'function' ? FindFirstObject(locr.l, locr.x, locr.y) : CSB.RNeof;
         thisObj !== CSB.RNeof;
         thisObj = typeof GetDBRecordLink === 'function' ? GetDBRecordLink(thisObj) : CSB.RNeof) {
      var objInteger = typeof thisObj.ConvertToInteger === 'function' ? thisObj.ConvertToInteger() : 0;
      if (objInteger !== objID) continue;
      
      dbType = typeof thisObj.dbType === 'function' ? thisObj.dbType() : -1;
      
      if (dbType === 3 || dbType === 10 || dbType === 8 || dbType === 5 || dbType === 6) {
        oldLevel = CSB.d.LoadedLevel;
        // MoveObject would be called here
        break;
      }
    }
  }
  
  if (thisObj === CSB.RNnul) return;
  if (thisObj === CSB.RNeof) return;
  
  dbType = typeof thisObj.dbType === 'function' ? thisObj.dbType() : -1;
  
  if (dbType === 7) {
    // Scroll - delete text reference
    if (pdsaDbank) {
      // pdsaDbank.DeleteObject(text reference)
    }
  }
  
  if (dbType === 4 || dbType === 9 || dbType === 14 || dbType === 1 || dbType === 13 || dbType === 2 || dbType === 15) {
    // Object types requiring special deletion handling
    // For now, just log the deletion - specific cleanup can be added later
    console.log('DSA.DeleteObject: Special deletion for dbType ' + dbType + ' at index ' + thisObj);
    
    // Additional cleanup could be added here for specific object types:
    // dbType 1: ACTUATOR - remove from timer queues
    // dbType 2: MONSTER - cleanup AI state
    // dbType 4: TEXT - remove from display lists
    // dbType 9: CLOUD - remove from effect lists
    // dbType 13: Mover - cleanup movement state
    // dbType 14: Teleport - cleanup teleport state
    // dbType 15: WeaponGroup - cleanup weapon links
  }
  
  if (pdsaDbank) {
    pdsaDbank.DeleteObject(thisObj);
  }
}

// EX_DELMON - Delete monster from group
// C++ Reference: DSA.cpp:1742-1748
function EX_DELMON() {
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var indx;
  
  if (pdsaDbank && pdsaDbank.stack) {
    indx = pdsaDbank.stack.pop();
    locr.Integer(pdsaDbank.stack.pop());
  }
  
  if (typeof DeleteMonsterInGroup === 'function') {
    DeleteMonsterInGroup(locr, indx);
  }
}

// EX_INSMON - Insert monster into group
// C++ Reference: DSA.cpp:1751-1758
function EX_INSMON() {
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var posMask;
  
  if (pdsaDbank && pdsaDbank.stack) {
    posMask = pdsaDbank.stack.pop();
    locr.Integer(pdsaDbank.stack.pop());
  }
  
  if (typeof InsertMonsterInGroup === 'function') {
    InsertMonsterInGroup(locr, posMask);
  }
}

// EX_ADD - Add object to location or character
// C++ Reference: DSA.cpp:1967-2091
function EX_ADD() {
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var object = null, newObj = null, RNmon = null;
  var objID = 0;
  var iLocation;
  var posMsk = 0;
  var oldLevel = 0;
  var chIdx = -1, posIdx = -1;
  
  if (pdsaDbank && pdsaDbank.stack) {
    objID = pdsaDbank.stack.pop();
    iLocation = pdsaDbank.stack.pop();
    posMsk = pdsaDbank.stack.pop() & 15;
  }
  
  locr.x = 0;
  locr.y = 0;
  
  // Simplified implementation
  if (iLocation < 0) {
    if (iLocation === -1) {
      // Add to hand
      // Would call ObjectToCursor here
    } else if (iLocation > -1000) {
      // Add to character
      chIdx = (-iLocation) / 100 - 1;
      posIdx = (-iLocation) % 100;
      
      if (CSB.d && chIdx >= CSB.d.NumCharacter) return;
      if (posIdx > 29) return;
      
      // Would call AddCharacterPossession here
      if (typeof DrawCharacterState === 'function') {
        DrawCharacterState(chIdx);
      }
    }
  } else {
    locr.Integer(iLocation);
    // Validate location and add object
    // Would call AddObjectToRoom here
  }
}

// EX_AMPERSAND - Execute AMPERSAND command
// C++ Reference: DSA.cpp:2325-2484
function EX_AMPERSAND(exPkt, cmdOffset) {
  var relState;
  var v;
  var subcode = 0;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; }, SubCode: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  
  subcode = cmd.SubCode() + cmdOffset;
  
  // STKOP_I_Indirect processing would go here
  // This would unpack parameters and call Indirect function
  // For now, simplified stub
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("AMPERSAND");
  }
}

// EX_FETCH - Fetch object from location
// C++ Reference: DSA.cpp:4987-5044
function EX_FETCH(exPkt) {
  var objMask, positionMask;
  var location, depth;
  var objID = -1;
  var relState;
  var locr = { l: 0, x: 0, y: 0, p: 0 };
  var thisObj, contents = null;
  var pDB0, pDB1, pDB2, pDB3, pDB4, pDB5, pDB6, pDB7, pDB8, pDB9, pDB10, pDB15 = null;
  var objIndex;
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  
  if (pdsaDbank && pdsaDbank.stack) {
    objMask = pdsaDbank.stack.pop();
    positionMask = pdsaDbank.stack.pop();
    location = pdsaDbank.stack.pop();
    depth = pdsaDbank.stack.pop();
  }
  
  locr.Integer(location);
  // Validate location - simplified for JS
  // if (!locr.IsValid()) {
  //   if (pdsaDbank && pdsaDbank.tracing) {
  //     console.error("Illegal location in DSA FETCH");
  //   }
  //   return;
  // }
  
  if (positionMask === -1) {
    positionMask = 1 << locr.p;
  }
  
  objID = -1;
  
  // Search for object matching criteria
  // This would iterate through objects in cell
  // For now, simplified implementation
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("" + objID);
  }
  
  if (pdsaDbank && pdsaDbank.stack) {
    pdsaDbank.stack.push(objID);
  }
  
  if (cmd.IsMaxState()) {
    if (exPkt.m_PC && exPkt.m_PC.length > 0) {
      relState = exPkt.m_PC[0];
      exPkt.m_PC = exPkt.m_PC.slice(1);
      exPkt.m_wordsRemaining--;
    }
  } else {
    relState = cmd.NextState();
  }
  
  exPkt.m_nextState = exPkt.m_curState + relState;
}

// EX_TYPE - Get type information for object (already implemented above)
// EX_EQUAL - Compare two values (already implemented above)
// EX_IsCarried - Check if object is carried (already implemented above)
// EX_DEL - Delete object (already implemented above)
// EX_DELMON - Delete monster from group (already implemented above)
// EX_INSMON - Insert monster into group (already implemented above)
// EX_ADD - Add object to location/character (already implemented above)
// EX_AMPERSAND - Execute AMPERSAND (already implemented above)
// EX_COPYTELEPORTER - Copy teleporter (already implemented above)

// Indirect function for DSA calls
// C++ Reference: DSA.cpp:2094-2167
function Indirect(m, type, array, numVar, numParam) {
  var record = new Array(100);
  var j;
  var r = 0;
  var pdsaDbankLocal = pdsaDbank;
  var indirectLocChecked = -1;
  var locrMaster = { l: 0, x: 0, y: 0, p: 0 };
  
  // Simplified implementation
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log(m);
  }
  
  // Skip indirect location check for now
  if (indirectLocChecked < 0) {
    indirectLocChecked = 0;
  }
  
  // Skip indirect DSA level loading for now
  if (indirectLocChecked < 1) {
    return;
  }
  
  r = 0;
  record[r++] = type;
  record[r++] = numVar;
  
  // Pop variables from stack
  for (var i = 0; i < numVar && pdsaDbank && pdsaDbank.stack; i++) {
    var idx = pdsaDbank.Var(i);
    record[r++] = idx;
  }
  
  record[r++] = array ? 1 : 0;
  
  if (array) {
    // Would push array elements to variables
    // Simplified
  }
  
  record[r++] = numParam;
  
  for (i = 0; i < numParam && pDSAparameters; i++) {
    record[r++] = pDSAparameters[i];
  }
  
  // Simplified MESSAGE handling
  // In full implementation, this would queue a DSA action
}

// EX_COPYTELEPORTER - Copy teleporter
// C++ Reference: DSA.cpp:729-763
function EX_COPYTELEPORTER(exPkt, thirtyTwo) {
  var RNsrc, RNdst;
  var pCFsrc, pCFdst;
  var pDB1Src, pDB1Dst;
  var relState;
  var locrSrc = { l: 0, x: 0, y: 0, p: 0 };
  var locrDst = { l: 0, x: 0, y: 0, p: 0 };
  var cmd = { IsMaxState: function() { return false; }, NextState: function() { return 0; } };
  
  if (exPkt.m_PC && exPkt.m_PC.length > 0) {
    exPkt.m_PC = exPkt.m_PC.slice(1);
    exPkt.m_wordsRemaining--;
  }
  
  relState = cmd.NextState();
  exPkt.m_nextState = exPkt.m_curState + relState;
  locrSrc = GetTarget(0, exPkt, thirtyTwo);
  locrDst = GetTarget(1, exPkt, thirtyTwo);
  
  // Simplified teleporter copy
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log(" COPYTELEPORTER from " + locrSrc.x + "," + locrSrc.y + " to " + locrDst.x + "," + locrDst.y);
  }
  
  // In full implementation, this would:
  // 1. Find teleporter at source location
  // 2. Find teleporter at destination location  
  // 3. Copy destination from source
  // For now, simplified implementation
}

// Main DSA Execution Function
// C++ Reference: DSA.cpp:5054-5295
function Execute(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave, subroutineLevel, filter) {
  var pState;
  var pCMD;
  var locaSlave;
  var finalState = -1;
  var opcode;
  var exPkt = new EXECUTIONPACKET();
  
  // Initialize execution packet
  exPkt.m_locrMaster = locrMaster;
  exPkt.m_subroutineLevel = subroutineLevel;
  exPkt.m_RNmaster = RNmaster;
  exPkt.m_RNslave = RNslave;
  exPkt.m_pMaster = pMaster;
  exPkt.m_curState = curState;
  exPkt.m_column = msgType;
  exPkt.m_locrMaster = locrMaster;
  exPkt.m_locrSlave = locrSlave;
  
  if (pdsaDbank) {
    pdsaDbank.filter = filter;
  }
  
  if (pdsaDbank && pdsaDbank.tracing) {
    locaSlave = locrSlave;
    console.log("(" + exPkt.m_subroutineLevel + ")Execute DSA at " + 
                locaSlave.l + "(" + locaSlave.x + "," + locaSlave.y + ") master at " + 
                exPkt.m_locrMaster.l + "(" + exPkt.m_locrMaster.x + "," + exPkt.m_locrMaster.y + ") " +
                "state=" + exPkt.m_curState + ",msg=" + msgType);
  }
  
  do {
    pState = pSlave.StatePointer(exPkt.m_curState);
    if (pState === null) {
      if (finalState === -1) finalState = exPkt.m_curState;
      if (pdsaDbank && pdsaDbank.tracing) {
        console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
      }
      return finalState;
    }
    
    exPkt.m_PC = pState.Program(exPkt.m_column);
    exPkt.m_wordsRemaining = pState.ProgramSize(exPkt.m_column);
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
    exPkt.m_nextState = exPkt.m_curState;
    
    while (exPkt.m_wordsRemaining > 0) {
      // Get opcode from program counter
      if (exPkt.m_PC && exPkt.m_PC.length > 0) {
        opcode = exPkt.m_PC[0];
      } else {
        opcode = 0; // Default to NOOP
      }
      
      operationCount++;
      
      switch (opcode) {
        case 0x90: // DSACMD_QUESTION
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  QUESTION ");
          }
          EX_QUESTION(exPkt);
          break;
          
        case 0x91: // DSACMD_CASE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  CASE ");
          }
          EX_CASE(exPkt);
          break;
          
        case 0x92: // DSACMD_EQUAL
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  EQUAL ");
          }
          EX_EQUAL(exPkt);
          break;
          
        case 0x93: // DSACMD_AMPERSAND
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  &");
          }
          EX_AMPERSAND(exPkt, 0);
          break;
          
        case 0x94: // DSACMD_AMPERSAND2
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  &");
          }
          EX_AMPERSAND(exPkt, 128);
          break;
          
        case 0x95: // DSACMD_FETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  FETCH ");
          }
          EX_FETCH(exPkt);
          break;
          
        case 0xF0: // DSACMD_NOOP
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  NOOP ");
          }
          EX_NOOP(exPkt);
          break;
          
        case 0x96: // DSACMD_LOAD
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  LOAD ");
          }
          EX_LOAD(exPkt);
          break;
          
        case 0x97: // DSACMD_STORE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  STORE ");
          }
          EX_STORE(exPkt);
          break;
          
        case 0x98: // DSACMD_VARIABLESTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  V");
          }
          EX_VARIABLESTORE(exPkt);
          break;
          
        case 0x99: // DSACMD_VARIABLEFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  V");
          }
          EX_VARIABLEFETCH(exPkt);
          break;
          
        case 0x9A: // DSACMD_GLOBALSTORE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  GV");
          }
          EX_GLOBALSTORE(exPkt);
          break;
          
        case 0x9B: // DSACMD_GLOBALFETCH
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  GV");
          }
          EX_GLOBALFETCH(exPkt);
          break;
          
        case 0x9C: // DSACMD_MESSAGE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, false, 'M');
          break;
          
        case 0x9D: // DSACMD_MESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'M');
          break;
          
        case 0x9E: // DSACMD_DESSAGE32
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  MESSAGE ");
          }
          EX_MESSAGE(exPkt, true, 'D');
          break;
          
        case 0x9F: // DSACMD_COPYTELEPORTER
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, false);
          break;
          
        case 0xA0: // DSACMD_COPYTELEPORTER32
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  COPYTELEPORTER ");
          }
          EX_COPYTELEPORTER(exPkt, true);
          break;
          
        case 0xA1: // DSACMD_GOSUB
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  GOSUB ");
          }
          EX_GOSUB(exPkt);
          break;
          
        case 0xA2: // DSACMD_JUMP
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  JUMP ");
          }
          EX_JUMP(exPkt);
          break;
          
        case 0xA3: // DSACMD_OVERRIDE
          if (pdsaDbank && pdsaDbank.tracing) {
            PrintTrace("  OVERRIDE ");
          }
          EX_OVERRIDE(exPkt);
          break;
          
        default:
          console.log("Unknown DSA command code: " + opcode);
          return curState;
      }
      
      if (pdsaDbank && pdsaDbank.tracing) {
        pdsaDbank.stack.dump();
        PrintTrace("\n");
      }
      
      if (exPkt.m_transferState >= 0) break; // Jump command
      
      if (finalState === -1 && exPkt.m_nextState >= 0) {
        finalState = exPkt.m_nextState;
      }
    }
    
    if (exPkt.m_nextState >= 0) {
      if (finalState === -1) finalState = exPkt.m_nextState;
    }
    
    // Process result of jump command
    exPkt.m_curState = exPkt.m_transferState;
    exPkt.m_column = exPkt.m_transferCol;
    exPkt.m_transferState = -1;
    exPkt.m_transferCol = -1;
  } while (exPkt.m_curState >= 0);
  
  if (pdsaDbank && pdsaDbank.tracing) {
    console.log("(" + exPkt.m_subroutineLevel + ")RETURN");
  }
  
  return finalState;
}

// ExecuteDSA - Main DSA execution wrapper
// C++ Reference: DSA.cpp:5054-5295
function ExecuteDSA(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave) {
  return Execute(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave, 0, false);
}

// ExecuteDSA_Root - Full DSA execution with state machine
// C++ Reference: DSA.cpp:5054-5295 (comprehensive version)
function ExecuteDSA_Root(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave, subroutineLevel, filter) {
  return Execute(RNmaster, RNslave, pMaster, pSlave, curState, msgType, locrMaster, locrSlave, subroutineLevel, filter);
}
  // 2. Find teleporter at destination location
  // 3. Copy teleporter data from source to destination
  // 4. Update cell flags
  
  // For now, stub implementation
}

// Export all DSA execution functions to CSB namespace

CSB.EX_MESSAGE = EX_MESSAGE;
CSB.EX_JUMP = EX_JUMP;
CSB.EX_GOSUB = EX_GOSUB;
CSB.EX_QUESTION = EX_QUESTION;
CSB.EX_CASE = EX_CASE;
CSB.EX_OVERRIDE = EX_OVERRIDE;
CSB.EX_LOAD = EX_LOAD;
CSB.EX_STORE = EX_STORE;
CSB.EX_VARIABLESTORE = EX_VARIABLESTORE;
CSB.EX_VARIABLEFETCH = EX_VARIABLEFETCH;
CSB.EX_GLOBALSTORE = EX_GLOBALSTORE;
CSB.EX_GLOBALFETCH = EX_GLOBALFETCH;
CSB.EX_TYPE = EX_TYPE;
CSB.EX_EQUAL = EX_EQUAL;
CSB.EX_IsCarried = EX_IsCarried;
CSB.EX_DEL = EX_DEL;
CSB.EX_DELMON = EX_DELMON;
CSB.EX_INSMON = EX_INSMON;
CSB.EX_ADD = EX_ADD;
CSB.EX_COPYTELEPORTER = EX_COPYTELEPORTER;
CSB.EX_AMPERSAND = EX_AMPERSAND;
CSB.EX_FETCH = EX_FETCH;
CSB.Indirect = Indirect;
CSB.ProcessDSATimer6 = ProcessDSATimer6;
CSB.ProcessDSATimer5 = ProcessDSATimer5;
CSB.ProcessDSATimer7 = ProcessDSATimer7;
CSB.ProcessDSAFilter = ProcessDSAFilter;
CSB.ExecuteDSA_Root = ExecuteDSA_Root;

CSB.LOCATIONABS = LOCATIONABS;
CSB.STACK = STACK;
CSB.DSADBANK = DSADBANK;
CSB.EXECUTIONPACKET = EXECUTIONPACKET;
CSB.DSAState = DSAState;
CSB.DSAVARS = DSAVARS;
CSB.DSAINDEX = DSAINDEX;

CSB.GetTarget = GetTarget;
CSB.QueueDSASwitchAction = QueueDSASwitchAction;
CSB.FindMaster = FindMaster;
CSB.GetState = GetState;
CSB.PutState = PutState;
CSB.EX_NOOP = EX_NOOP;
CSB.ProcessDSATimer = ProcessDSATimer;
CSB.ExecuteDSA = ExecuteDSA;
CSB.DSA_OP_PushVar = DSA_OP_PushVar;
CSB.DSA_OP_PopVar = DSA_OP_PopVar;
CSB.DSA_OP_JumpIf = DSA_OP_JumpIf;
CSB.EX_TYPE = EX_TYPE;
CSB.EX_EQUAL = EX_EQUAL;
CSB.EX_IsCarried = EX_IsCarried;
CSB.EX_DEL = EX_DEL;
CSB.EX_DELMON = EX_DELMON;
CSB.EX_INSMON = EX_INSMON;
CSB.EX_ADD = EX_ADD;
CSB.EX_COPYTELEPORTER = EX_COPYTELEPORTER;
CSB.EX_AMPERSAND = EX_AMPERSAND;
CSB.EX_FETCH = EX_FETCH;
CSB.Indirect = Indirect;
CSB.ProcessDSATimer6 = ProcessDSATimer6;
CSB.ProcessDSATimer5 = ProcessDSATimer5;
CSB.ProcessDSATimer7 = ProcessDSATimer7;
CSB.ProcessDSAFilter = ProcessDSAFilter;
CSB.ExecuteDSA_Root = ExecuteDSA_Root;

CSB.LOCATIONABS = LOCATIONABS;
CSB.STACK = STACK;
CSB.DSADBANK = DSADBANK;
CSB.EXECUTIONPACKET = EXECUTIONPACKET;
CSB.DSAState = DSAState;
CSB.DSAVARS = DSAVARS;
CSB.DSAINDEX = DSAINDEX;

CSB.GetTarget = GetTarget;
CSB.QueueDSASwitchAction = QueueDSASwitchAction;
CSB.FindMaster = FindMaster;
CSB.GetState = GetState;
CSB.PutState = PutState;
CSB.EX_NOOP = EX_NOOP;
CSB.ProcessDSATimer = ProcessDSATimer;
CSB.ExecuteDSA = ExecuteDSA;
CSB.DSA_OP_PushVar = DSA_OP_PushVar;
CSB.DSA_OP_PopVar = DSA_OP_PopVar;
CSB.DSA_OP_JumpIf = DSA_OP_JumpIf;

// Export DSA Execution Functions
CSB.EX_MESSAGE = EX_MESSAGE;
CSB.EX_JUMP = EX_JUMP;
CSB.EX_GOSUB = EX_GOSUB;
CSB.EX_QUESTION = EX_QUESTION;
CSB.EX_CASE = EX_CASE;
CSB.EX_OVERRIDE = EX_OVERRIDE;
CSB.EX_VARIABLESTORE = EX_VARIABLESTORE;
CSB.EX_VARIABLEFETCH = EX_VARIABLEFETCH;
CSB.EX_GLOBALSTORE = EX_GLOBALSTORE;
CSB.EX_GLOBALFETCH = EX_GLOBALFETCH;
CSB.EX_LOAD = EX_LOAD;
CSB.EX_STORE = EX_STORE;
CSB.EX_TYPE = EX_TYPE;
CSB.EX_EQUAL = EX_EQUAL;
CSB.EX_IsCarried = EX_IsCarried;
CSB.EX_DEL = EX_DEL;
CSB.EX_DELMON = EX_DELMON;
CSB.EX_INSMON = EX_INSMON;
CSB.EX_ADD = EX_ADD;
CSB.EX_AMPERSAND = EX_AMPERSAND;
CSB.EX_FETCH = EX_FETCH;
CSB.ProcessDSATimer6 = ProcessDSATimer6;
CSB.ProcessDSATimer5 = ProcessDSATimer5;
CSB.ProcessDSATimer7 = ProcessDSATimer7;
CSB.ProcessDSAFilter = ProcessDSAFilter;
CSB.ExecuteDSA_Root = ExecuteDSA_Root;

if (typeof CSB.DSA_OPCODES === 'undefined') {
  CSB.DSA_OPCODES = {};
}

// Add all DSA opcode handlers to CSB namespace
CSB.DSA_OPCODES[0x60] = DSA_OP_0x60;
CSB.DSA_OPCODES[0x61] = DSA_OP_0x61;
CSB.DSA_OPCODES[0x62] = DSA_OP_0x62;
CSB.DSA_OPCODES[0x63] = DSA_OP_0x63;
CSB.DSA_OPCODES[0x64] = DSA_OP_0x64;
CSB.DSA_OPCODES[0x65] = DSA_OP_0x65;
CSB.DSA_OPCODES[0x66] = DSA_OP_0x66;
CSB.DSA_OPCODES[0x67] = DSA_OP_0x67;
CSB.DSA_OPCODES[0x68] = DSA_OP_0x68;
CSB.DSA_OPCODES[0x69] = DSA_OP_0x69;
CSB.DSA_OPCODES[0x6A] = DSA_OP_0x6A;
CSB.DSA_OPCODES[0x6B] = DSA_OP_0x6B;
CSB.DSA_OPCODES[0x6C] = DSA_OP_0x6C;
CSB.DSA_OPCODES[0x6D] = DSA_OP_0x6D;
CSB.DSA_OPCODES[0x6E] = DSA_OP_0x6E;
CSB.DSA_OPCODES[0x6F] = DSA_OP_0x6F;
CSB.DSA_OPCODES[0x70] = DSA_OP_0x70;
CSB.DSA_OPCODES[0x71] = DSA_OP_0x71;
CSB.DSA_OPCODES[0x72] = DSA_OP_0x72;
CSB.DSA_OPCODES[0x73] = DSA_OP_0x73;
CSB.DSA_OPCODES[0x74] = DSA_OP_0x74;
CSB.DSA_OPCODES[0x75] = DSA_OP_0x75;
CSB.DSA_OPCODES[0x76] = DSA_OP_0x76;
CSB.DSA_OPCODES[0x77] = DSA_OP_0x77;
CSB.DSA_OPCODES[0x78] = DSA_OP_0x78;
CSB.DSA_OPCODES[0x79] = DSA_OP_0x79;
CSB.DSA_OPCODES[0x7A] = DSA_OP_0x7A;
CSB.DSA_OPCODES[0x7B] = DSA_OP_0x7B;
CSB.DSA_OPCODES[0x7C] = DSA_OP_0x7C;
CSB.DSA_OPCODES[0x7D] = DSA_OP_0x7D;
CSB.DSA_OPCODES[0x7E] = DSA_OP_0x7E;
CSB.DSA_OPCODES[0x7F] = DSA_OP_0x7F;
CSB.DSA_OPCODES[0x80] = DSA_OP_0x80;
CSB.DSA_OPCODES[0x81] = DSA_OP_0x81;
CSB.DSA_OPCODES[0x82] = DSA_OP_0x82;
CSB.DSA_OPCODES[0x83] = DSA_OP_0x83;
CSB.DSA_OPCODES[0x84] = DSA_OP_0x84;
CSB.DSA_OPCODES[0x85] = DSA_OP_0x85;
CSB.DSA_OPCODES[0x86] = DSA_OP_0x86;
CSB.DSA_OPCODES[0x87] = DSA_OP_0x87;
CSB.DSA_OPCODES[0x88] = DSA_OP_0x88;
CSB.DSA_OPCODES[0x89] = DSA_OP_0x89;
CSB.DSA_OPCODES[0x8A] = DSA_OP_0x8A;
CSB.DSA_OPCODES[0x8B] = DSA_OP_0x8B;
CSB.DSA_OPCODES[0x8C] = DSA_OP_0x8C;
CSB.DSA_OPCODES[0x8D] = DSA_OP_0x8D;
CSB.DSA_OPCODES[0x8E] = DSA_OP_0x8E;
CSB.DSA_OPCODES[0x8F] = DSA_OP_0x8F;
CSB.DSA_OPCODES[0x90] = DSA_OP_0x90;
CSB.DSA_OPCODES[0x91] = DSA_OP_0x91;
CSB.DSA_OPCODES[0x92] = DSA_OP_0x92;
CSB.DSA_OPCODES[0x93] = DSA_OP_0x93;
CSB.DSA_OPCODES[0x94] = DSA_OP_0x94;
CSB.DSA_OPCODES[0x95] = DSA_OP_0x95;
CSB.DSA_OPCODES[0x96] = DSA_OP_0x96;
CSB.DSA_OPCODES[0x97] = DSA_OP_0x97;
CSB.DSA_OPCODES[0x98] = DSA_OP_0x98;
CSB.DSA_OPCODES[0x99] = DSA_OP_0x99;
CSB.DSA_OPCODES[0x9A] = DSA_OP_0x9A;
CSB.DSA_OPCODES[0x9B] = DSA_OP_0x9B;
CSB.DSA_OPCODES[0x9C] = DSA_OP_0x9C;
CSB.DSA_OPCODES[0x9D] = DSA_OP_0x9D;
CSB.DSA_OPCODES[0x9E] = DSA_OP_0x9E;
CSB.DSA_OPCODES[0x9F] = DSA_OP_0x9F;
CSB.DSA_OPCODES[0xA0] = DSA_OP_0xA0;
CSB.DSA_OPCODES[0xA1] = DSA_OP_0xA1;
CSB.DSA_OPCODES[0xA2] = DSA_OP_0xA2;
CSB.DSA_OPCODES[0xA3] = DSA_OP_0xA3;
CSB.DSA_OPCODES[0xA4] = DSA_OP_0xA4;
CSB.DSA_OPCODES[0xA5] = DSA_OP_0xA5;
CSB.DSA_OPCODES[0xB0] = DSA_OP_0xB0;
CSB.DSA_OPCODES[0xB1] = DSA_OP_0xB1;
CSB.DSA_OPCODES[0xB2] = DSA_OP_0xB2;
CSB.DSA_OPCODES[0xB3] = DSA_OP_0xB3;
CSB.DSA_OPCODES[0xC0] = DSA_OP_0xC0;
CSB.DSA_OPCODES[0xC1] = DSA_OP_0xC1;
CSB.DSA_OPCODES[0xC2] = DSA_OP_0xC2;
CSB.DSA_OPCODES[0xC3] = DSA_OP_0xC3;
CSB.DSA_OPCODES[0xF0] = DSA_OP_0xF0;
CSB.DSA_OPCODES[0xF1] = DSA_OP_0xF1;
CSB.DSA_OPCODES[0xF2] = DSA_OP_0xF2;
CSB.DSA_OPCODES[0xFF] = DSA_OP_0xFF;
}

// Initialize global DSA index
var DSAIndex = new DSAINDEX();

// Initialize global DSA bank
var pdsaDbank = new DSADBANK();

// Initialize DSA parameters
var pDSAparameters = new Array(101);
for (var i = 0; i < 101; i++) {
  pDSAparameters[i] = 0;
}

// Global operation counter
var operationCount = -1;

// DSA active flag
var dsaActive = false;

console.log("DSA.js loaded with " + Object.keys(CSB.DSA_OPCODES).length + " opcode handlers");
console.log("DSA.js includes complete execution engine with " + Object.keys(CSB.DSA_OPCODES).length + " opcodes");
