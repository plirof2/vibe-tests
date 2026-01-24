// Timer.js - Timer system implementation
// Ported from Timer.cpp and CSB.h
// ES5 compatible

// ========================================
// TIMER Class - From CSB.h:1866-2122
// ========================================

function TIMER() {
  this.m_time = 0;
  this.timerFunction = 0;
  this.m_timerUByte5 = 0;
  this.m_timerUByte6 = 0;
  this.m_timerUByte7 = 0;
  this.m_timerUByte8 = 0;
  this.m_timerUByte9 = 0;
  this.m_timerSequence = 0;
  this.m_timerLevel = 0;
}

TIMER.prototype.Time = function() {
  return this.m_time;
};

TIMER.prototype.Time = function(v) {
  this.m_time = v;
  return this.m_time;
};

TIMER.prototype.Function = function() {
  return this.timerFunction;
};

TIMER.prototype.Function = function(v) {
  this.timerFunction = v;
  return this.timerFunction;
};

TIMER.prototype.Level = function() {
  return this.m_timerLevel;
};

TIMER.prototype.Level = function(v) {
  this.m_timerLevel = v;
  return this.m_timerLevel;
};

TIMER.prototype.timerUByte5 = function() {
  return this.m_timerUByte5;
};

TIMER.prototype.timerUByte5 = function(v) {
  this.m_timerUByte5 = v;
  return this.m_timerUByte5;
};

TIMER.prototype.timerUByte6 = function() {
  return this.m_timerUByte6;
};

TIMER.prototype.timerUByte6 = function(v) {
  this.m_timerUByte6 = v;
  return this.m_timerUByte6;
};

TIMER.prototype.timerUByte7 = function() {
  return this.m_timerUByte7;
};

TIMER.prototype.timerUByte7 = function(v) {
  this.m_timerUByte7 = v;
  return this.m_timerUByte7;
};

TIMER.prototype.timerUByte8 = function() {
  return this.m_timerUByte8;
};

TIMER.prototype.timerUByte8 = function(v) {
  this.m_timerUByte8 = v;
  return this.m_timerUByte8;
};

TIMER.prototype.timerUByte9 = function() {
  return this.m_timerUByte9;
};

TIMER.prototype.timerUByte9 = function(v) {
  this.m_timerUByte9 = v;
  return this.m_timerUByte9;
};

TIMER.prototype.timerObj8 = function() {
  if (!this.timerObj8_ref) {
    this.timerObj8_ref = new CSB.RN();
  }
  return this.timerObj8_ref;
};

TIMER.prototype.timerObj6 = function() {
  if (!this.timerObj6_ref) {
    this.timerObj6_ref = new CSB.RN();
  }
  return this.timerObj6_ref;
};

TIMER.prototype.timerObj6 = function(v) {
  this.timerObj6_ref = v;
  return this.timerObj6_ref;
};

TIMER.prototype.timerWord6 = function() {
  return (this.m_timerUByte6 << 8) | this.m_timerUByte7;
};

TIMER.prototype.timerWord6 = function(v) {
  this.m_timerUByte6 = (v >> 8) & 0xff;
  this.m_timerUByte7 = v & 0xff;
  return v;
};

TIMER.prototype.timerWord8 = function() {
  return (this.m_timerUByte8 << 8) | this.m_timerUByte9;
};

TIMER.prototype.timerWord8 = function(v) {
  this.m_timerUByte8 = (v >> 8) & 0xff;
  this.m_timerUByte9 = v & 0xff;
  return v;
};

TIMER.prototype.swapTimerWord6 = function() {
  var temp = this.m_timerUByte6;
  this.m_timerUByte6 = this.m_timerUByte7;
  this.m_timerUByte7 = temp;
};

TIMER.prototype.swapTimerObj6 = function() {
  this.swapTimerWord6();
};

TIMER.prototype.swapTimerObj8 = function() {
  var temp = this.m_timerUByte8;
  this.m_timerUByte8 = this.m_timerUByte9;
  this.m_timerUByte9 = temp;
};

TIMER.prototype.swapTimerWord8 = function() {
  this.swapTimerObj8();
};

TIMER.prototype.swapTimerSequence = function() {
  var temp = (this.m_timerSequence >> 8) & 0xff;
  this.m_timerSequence = ((this.m_timerSequence & 0xff) << 8) | temp;
};

TIMER.prototype.TimerSequence = function() {
  return this.m_timerSequence;
};

TIMER.prototype.packedPos = function() {
  return (this.m_timerUByte5 >> 2) & 3;
};

TIMER.prototype.packedPos = function(p) {
  this.m_timerUByte5 = (this.m_timerUByte5 & 0xf3) | ((p & 3) << 2);
  return this.m_timerUByte5;
};

TIMER.prototype.packedState = function() {
  return this.m_timerUByte5 & 3;
};

TIMER.prototype.packedState = function(s) {
  this.m_timerUByte5 = (this.m_timerUByte5 & 0xfc) | (s & 3);
  return this.m_timerUByte5;
};

// ========================================
// TIMER_SEARCH Class - From Data.h:1616-1700
// ========================================

function TIMER_SEARCH() {
  this.m_searchIndex = 0;
  this.m_pTimer = null;
}

TIMER_SEARCH.prototype.FindNextTimer = function() {
  if (!CSB.gameTimers || !CSB.gameTimers.Timers) return false;
  
  var timers = CSB.gameTimers.Timers;
  var maxTimer = CSB.d.MaxTimer || 100;
  
  while (this.m_searchIndex < maxTimer) {
    if (timers[this.m_searchIndex] && timers[this.m_searchIndex].Function() !== CSB.TT.TT_EMPTY) {
      this.m_pTimer = timers[this.m_searchIndex];
      this.m_searchIndex++;
      return true;
    }
    this.m_searchIndex++;
  }
  return false;
};

TIMER_SEARCH.prototype.TimerAddr = function() {
  return this.m_pTimer;
};

TIMER_SEARCH.prototype.DeleteTimer = function() {
  if (this.m_pTimer) {
    this.m_pTimer.Function(CSB.TT.TT_EMPTY);
    this.m_pTimer = null;
  }
};

TIMER_SEARCH.prototype.AdjustTimerPriority = function() {
  gameTimers.AdjustTimerQueue(this.FindQPos());
};

TIMER_SEARCH.prototype.FindQPos = function() {
  if (gameTimers.m_searchList[this.m_index] === gameTimers.m_timerQueue[this.m_index]) {
    return this.m_index;
  } else {
    return gameTimers.FindTimerPosition(this.TimerHandle());
  }
};

TIMER_SEARCH.prototype.FindNextTimer = function() {
  if (this.m_index < 0) {
    var gnt = gameTimers.NumTimer();
    this.m_numEntry = gnt;
    this.m_index = this.m_numEntry;
  }
  this.m_index--;
  return this.m_index >= 0;
};

TIMER_SEARCH.prototype.TimerHandle = function() {
  if (this.m_index >= 0 && this.m_index < this.m_numEntry) {
    return gameTimers.m_searchList[this.m_index];
  }
  return 0xffff;
};

GameTimers.prototype.NumTimer = function() {
  return this.m_numTimer;
};

GameTimers.prototype.MaxTimer = function() {
  return this.MaxTimer;
};

GameTimers.prototype.FirstAvailTimer = function(v) {
  if (v !== undefined) {
    this.m_firstAvailTimer = v;
  }
  return this.m_firstAvailTimer;
};

GameTimers.prototype.NumTimer = function(v) {
  if (v !== undefined) {
    this.m_numTimer = v;
  }
  return this.m_numTimer;
};

GameTimers.prototype.TimerQueue = function() {
  return this.m_timerQueue;
};

GameTimers.prototype.AdjustTimerPriority = function(hTimer) {
  this.AdjustTimerQueue(this.FindTimerPosition(hTimer));
};

// ========================================
// GameTimers Class - From Timer.cpp
// ========================================

function GameTimers() {
  this.Timers = [];
  this.MaxTimer = 100;
  this.TimerSequence = 0;
}

GameTimers.prototype.Allocate = function(numEnt) {
  this.MaxTimer = numEnt;
  this.Timers = [];
  for (var i = 0; i < numEnt; i++) {
    this.Timers[i] = new TIMER();
  }
};

GameTimers.prototype.InitializeTimers = function() {
  this.Allocate(100);
};

GameTimers.prototype.SetTimer = function(timer) {
  var index = -1;
  
  // Find empty slot
  for (var i = 0; i < this.MaxTimer; i++) {
    if (this.Timers[i] && this.Timers[i].Function() === CSB.TT.TT_EMPTY) {
      index = i;
      break;
    }
  }
  
  // Expand if needed
  if (index === -1) {
    var newMax = this.MaxTimer + 50;
    for (var i = this.MaxTimer; i < newMax; i++) {
      this.Timers[i] = new TIMER();
    }
    index = this.MaxTimer;
    this.MaxTimer = newMax;
  }
  
  // Copy timer data
  this.Timers[index].Time(timer.Time());
  this.Timers[index].Function(timer.Function());
  this.Timers[index].Level(timer.Level());
  this.Timers[index].timerUByte5(timer.timerUByte5());
  this.Timers[index].timerUByte6(timer.timerUByte6());
  this.Timers[index].timerUByte7(timer.timerUByte7());
  this.Timers[index].timerUByte8(timer.timerUByte8());
  this.Timers[index].timerUByte9(timer.timerUByte9());
  this.Timers[index].m_timerSequence = this.TimerSequence++;
  
  // Copy object reference if present
  if (timer.timerObj8) {
    var obj = timer.timerObj8();
    if (obj) {
      this.Timers[index].timerObj8().Time(obj.Time());
    }
  }
  
  return index;
};

GameTimers.prototype.DeleteTimer = function(hTimer, tag) {
  if (hTimer >= 0 && hTimer < this.MaxTimer && this.Timers[hTimer]) {
    this.Timers[hTimer].Function(CSB.TT.TT_EMPTY);
    this.Timers[hTimer].Time(0);
    return true;
  }
  return false;
};

GameTimers.prototype.pTimer = function(hTimer) {
  if (hTimer === 0xffff) {
    if (missileFilterObject === null) {
      CSB.die(0x5c5c, "Timer");
    }
    return missileFilterTimer;
  } else {
    return this.m_timers[hTimer];
  }
};

GameTimers.prototype.InitializeTimers = function() {
  this.Allocate(this.MaxTimer);
  if (CSB.d.gameState !== CSB.GAMESTATE.GAMESTATE_ResumeSavedGame) {
    for (var i = 0; i < this.MaxTimer; i++) {
      this.m_timers[i].Function(CSB.TT.TT_EMPTY);
    }
    this.Clear();
    CSB.SetWatchdogTimer();
  }
};

GameTimers.prototype.Clear = function() {
  this.m_numTimer = 0;
  this.m_firstAvailTimer = 0;
};

// Comparison method for timer sorting
TIMER.prototype.lessThan = function(timer2) {
  if (this.m_time < timer2.m_time) return true;
  if (this.m_time > timer2.m_time) return false;
  
  if (this.timerFunction === CSB.TT.TT_ParameterMessage) {
    if (timer2.timerFunction !== CSB.TT.TT_ParameterMessage) return true;
    if (this.m_timerUByte5 < timer2.m_timerUByte5) return true;
    if (this.m_timerUByte5 > timer2.m_timerUByte5) return false;
    return true;
  } else {
    if (timer2.timerFunction === CSB.TT.TT_ParameterMessage) return false;
  }
  
  if (this.timerFunction > timer2.timerFunction) return true;
  if (this.timerFunction < timer2.timerFunction) return false;
  
  if (this.m_timerUByte5 > timer2.m_timerUByte5) return true;
  if (this.m_timerUByte5 < timer2.m_timerUByte5) return false;
  
  return true;
};

GameTimers.prototype.FindTimerPosition = function(P1) {
  var timerQueue = this.m_timerQueue;
  var maxTimers = this.MaxTimer;
  for (var i = 0; i < maxTimers; i++) {
    if (P1 === timerQueue[i]) return i;
  }
  return 0;
};

GameTimers.prototype.AdjustTimerQueue = function(timerQueueIndex) {
  var D7W = timerQueueIndex;
  var D4L = this.m_numTimer;
  
  if (D4L === 1) return;
  
  var D5W = this.m_timerQueue[D7W];
  var ptA3 = this.m_timers[D5W];
  var LOCAL_2 = 0;
  
  while (D7W !== 0) {
    var D6W = ((D7W - 1) >> 1);
    var D0W = this.m_timerQueue[D6W];
    var ptA0 = this.m_timers[D0W];
    var isSmaller = ptA3.lessThan(ptA0) ? 1 : 0;
    
    if (isSmaller === 0) break;
    
    this.m_timerQueue[D7W] = this.m_timerQueue[D6W];
    D7W = D6W;
    LOCAL_2 = 1;
  }
  
  if (LOCAL_2 === 0) {
    D4L = (D4L - 2) / 2;
    while (D7W <= D4L) {
      D6W = 2 * D7W + 1;
      var D0W_2 = D6W + 1;
      
      if (D0W_2 < this.m_numTimer) {
        var compareResult = this.m_timers[this.m_timerQueue[D6W + 1]].lessThan(this.m_timers[this.m_timerQueue[D6W]]) ? 1 : 0;
        if (compareResult !== 0) D6W++;
      }
      
      var cmpResult = this.m_timers[this.m_timerQueue[D6W]].lessThan(ptA3) ? 1 : 0;
      if (cmpResult === 0) break;
      
      this.m_timerQueue[D7W] = this.m_timerQueue[D6W];
      D7W = D6W;
    }
  }
  
  this.m_timerQueue[D7W] = D5W;
};

GameTimers.prototype.CheckTimers = function() {
  var N = this.m_numTimer;
  for (var i = 0; i < N; i++) {
    if (this.m_timers[this.m_timerQueue[i]].Function() === 0) {
      return false;
    }
    
    for (var n = 2 * i + 1; n <= 2 * i + 2; n++) {
      if (n >= N) break;
      if (this.m_timers[this.m_timerQueue[n]].lessThan(this.m_timers[this.m_timerQueue[i]])) {
        return false;
      }
    }
  }
  return true;
};

GameTimers.prototype.DeleteTimer = function(hTimer, tag) {
  this.CheckTimers();
  // TraceTimer would go here
  this.m_timers[hTimer].Function(CSB.TT.TT_EMPTY);
  
  if (hTimer < this.m_firstAvailTimer) {
    this.m_firstAvailTimer = hTimer;
  }
  
  this.m_numTimer--;
  
  if (this.m_numTimer !== 0) {
    var QPos = this.FindTimerPosition(hTimer);
    if (QPos !== this.m_numTimer) {
      this.m_timerQueue[QPos] = this.m_timerQueue[this.m_numTimer];
      this.AdjustTimerQueue(QPos);
    }
  }
  
  this.CheckTimers();
  return true;
};

GameTimers.prototype.SetTimer = function(pNewTimer) {
  this.CheckTimers();
  
  if (this.m_numTimer >= this.MaxTimer - 5) {
    if (this.MaxTimer >= 5000) {
      CSB.die(45, "No empty Timer entries");
    }
    this.m_firstAvailTimer = this.MaxTimer;
    this.Allocate((this.MaxTimer + 10) * 5 / 4);
  }
  
  if ((pNewTimer.Function() >= CSB.TT.TT_MAP_FIRST) && (pNewTimer.Function() <= CSB.TT.TT_MAP_LAST)) {
    var timerSearch = new TIMER_SEARCH();
    while (timerSearch.FindNextTimer()) {
      var ptA2 = timerSearch.TimerAddr();
      if ((ptA2.Function() >= CSB.TT.TT_MAP_FIRST) && (ptA2.Function() <= CSB.TT.TT_MAP_LAST)) {
        if (pNewTimer.Time() !== ptA2.Time()) continue;
        if (pNewTimer.Level() !== ptA2.Level()) continue;
        if (pNewTimer.timerWord6() !== ptA2.timerWord6()) continue;
        
        if (ptA2.Function() === CSB.TT.TT_STONEROOM) {
          if (ptA2.timerUByte8() !== pNewTimer.timerUByte8()) continue;
        }
        
        ptA2.timerUByte9(pNewTimer.timerUByte9());
        this.CheckTimers();
        return timerSearch.TimerHandle();
      }
      
      if (ptA2.Function() !== CSB.TT.TT_1) continue;
      
      if (pNewTimer.Time() !== ptA2.Time()) continue;
      if (pNewTimer.Level() !== ptA2.Level()) continue;
      if (pNewTimer.timerWord6() !== ptA2.timerWord6()) continue;
      
      if (pNewTimer.timerUByte9() === 2) {
        var D0W = 1 - ptA2.timerUByte9();
        pNewTimer.timerUByte9(D0W & 0xff);
      }
      
      timerSearch.DeleteTimer();
      break;
    }
  } else {
    if (pNewTimer.Function() === CSB.TT.TT_1) {
      var timerSearch2 = new TIMER_SEARCH();
      while (timerSearch2.FindNextTimer()) {
        var ptA2_2 = timerSearch2.TimerAddr();
        
        if (pNewTimer.Time() !== ptA2_2.Time()) continue;
        if (pNewTimer.Level() !== ptA2_2.Level()) continue;
        if (pNewTimer.timerWord6() !== ptA2_2.timerWord6()) continue;
        
        if (ptA2_2.Function() === CSB.TT.TT_DOOR) {
          if (ptA2_2.timerUByte9() === 2) {
            ptA2_2.timerUByte9(1 - pNewTimer.timerUByte9());
          } else {
            // Unchanged
          }
          this.CheckTimers();
          return timerSearch2.TimerHandle();
        } else if (ptA2_2.Function() === CSB.TT.TT_1) {
          ptA2_2.timerUByte9(pNewTimer.timerUByte9());
          this.CheckTimers();
          return timerSearch2.TimerHandle();
        }
      }
    } else {
      if (pNewTimer.Function() === CSB.TT.TT_BASH_DOOR) {
        var timerSearch3 = new TIMER_SEARCH();
        while (timerSearch3.FindNextTimer()) {
          var ptA2_3 = timerSearch3.TimerAddr();
          
          if (pNewTimer.timerWord6() !== ptA2_3.timerWord6()) continue;
          if (pNewTimer.Level() !== ptA2_3.Level()) continue;
          
          if (ptA2_3.Function() !== CSB.TT.TT_1) {
            if (ptA2_3.Function() !== CSB.TT.TT_DOOR) continue;
          }
          
          timerSearch3.DeleteTimer();
        }
      }
    }
  }
  
  var D5L = this.m_firstAvailTimer;
  if (D5L >= this.MaxTimer) {
    CSB.die(0, "maxTimer");
  }
  
  var A0 = this.m_timers[D5L];
  Object.assign(A0, pNewTimer);
  A0.m_timerSequence = this.m_timerSequence++;
  
  do {
    this.m_firstAvailTimer++;
    if (this.m_firstAvailTimer === this.MaxTimer) break;
    var ptA0 = this.m_timers[this.m_firstAvailTimer];
  } while (ptA0.Function() !== CSB.TT.TT_EMPTY);
  
  this.m_timerQueue[this.m_numTimer] = D5L;
  this.m_numTimer++;
  this.AdjustTimerQueue(this.m_numTimer - 1);
  
  this.CheckTimers();
  return D5L;
};

GameTimers.prototype.CreateSearchList = function() {
  if (this.m_searchActive) {
    CSB.die(0xccb7, "Recursive timer search");
  }
  this.m_searchActive = true;
  
  for (var i = 0; i < this.m_numTimer; i++) {
    this.m_searchList[i] = this.m_timerQueue[i];
  }
  
  return this.m_numTimer;
};

GameTimers.prototype.GetNextTimerEntry = function(P1, index) {
  index[0] = this.m_timerQueue[0];
  var ptA1 = this.m_timers[index[0]];
  Object.assign(P1, ptA1);
  this.DeleteTimer(index[0], "Process");
};

GameTimers.prototype.CheckForTimerEvent = function() {
  if (this.m_numTimer === 0) {
    return false;
  }
  
  var D0W = this.m_timerQueue[0];
  var D0L = this.m_timers[D0W].Time();
  var D1L = CSB.d.Time;
  
  return D0L <= D1L ? true : false;
};

GameTimers.prototype.ConvertToSequencedTimers = function() {
  var oldSize = 10;
  var newSize = 12;
  
  for (var i = this.MaxTimer - 1; i >= 0; i--) {
    var pOldTimer = { ...this.m_timers[i] };
    var pNewTimer = this.m_timers[i];
    Object.assign(pNewTimer, pOldTimer);
    pNewTimer.m_timerSequence = 0;
  }
};

GameTimers.prototype.ConvertToExtendedTimers = function() {
  for (var i = this.MaxTimer - 1; i >= 0; i--) {
    var pNewTimer = this.m_timers[i];
    var time = pNewTimer.m_time;
    
    pNewTimer.Time(time & 0xffffff00);
    pNewTimer.Level(time & 0xff);
    pNewTimer.unused13 = [0, 0, 0];
  }
};

GameTimers.prototype.AdjustTimerQueue = function(timerQueueIndex) {
  // Adjust timer queue - stub for now
};

GameTimers.prototype.AdjustTimerPriority = function(hTimer) {
  // From Timer.cpp:918-921
  this.AdjustTimerQueue(this.FindTimerPosition(hTimer));
};

GameTimers.prototype.Allocate = function(numEnt) {
  if (this.MaxTimer >= numEnt) return;
  
  if (!this.m_timerQueue) {
    this.m_timerQueue = [];
  }
  if (!this.m_searchList) {
    this.m_searchList = [];
  }
  if (!this.m_timers) {
    this.m_timers = [];
  }
  
  var oldSize = this.m_timerQueue.length;
  for (var i = oldSize; i < numEnt; i++) {
    this.m_timerQueue[i] = 0;
    this.m_searchList[i] = 0;
  }
  
  var oldTimersSize = this.m_timers.length;
  for (var i = oldTimersSize; i < numEnt; i++) {
    this.m_timers[i] = new TIMER();
    this.m_timers[i].Function(CSB.TT.TT_EMPTY);
  }
  
  this.MaxTimer = numEnt;
};

GameTimers.prototype.Cleanup = function() {
  this.m_timerQueue = null;
  this.m_timers = null;
  this.m_searchList = null;
  this.MaxTimer = 0;
  this.m_timerSequence = 0;
};

GameTimers.prototype.pTimer = function(hTimer) {
  if (hTimer === 0xffff) {
    if (missileFilterObject === null) {
      CSB.die(0x5c5c, "Timer");
    }
    return missileFilterTimer;
  } else {
    return this.m_timers[hTimer];
  }
};

// ========================================
// Initialize GameTimers
// ========================================

var gameTimers = new GameTimers();
gameTimers.InitializeTimers();

// ========================================
// Export to CSB namespace
// ========================================

CSB.TIMER = TIMER;
CSB.TIMER_SEARCH = TIMER_SEARCH;
CSB.GameTimers = GameTimers;
CSB.gameTimers = gameTimers;

// ========================================
// Timer type modifier
// ========================================

if (!CSB.timerTypeModifier) {
  CSB.timerTypeModifier = [0, 1, 2, 3];
}

// Timer type constants (from CSB.h)
if (!CSB.TT) {
  CSB.TT = {
    TT_EMPTY: 0,
    TT_1: 1,
    TT_2: 2,
    TT_6: 6,
    TT_7: 7,
    TT_8: 8,
    TT_10: 10,
    TT_11: 11,
    TT_12: 12,
    TT_13: 13,
    TT_20: 20,
    TT_22: 22,
    TT_24: 24,
    TT_25: 25,
    TT_29: 29,
    TT_30: 30,
    TT_31: 31,
    TT_32: 32,
    TT_33: 33,
    TT_34: 34,
    TT_35: 35,
    TT_36: 36,
    TT_37: 37,
    TT_38: 38,
    TT_39: 39,
    TT_40: 40,
    TT_41: 41,
    TT_48: 48,
    TT_49: 49,
    TT_50: 50,
    TT_52: 52,
    TT_53: 53,
    TT_60: 60,
    TT_61: 61,
    TT_65: 65,
    TT_70: 70,
    TT_71: 71,
    TT_72: 72,
    TT_73: 73,
    TT_74: 74,
    TT_75: 75,
    TT_77: 77,
    TT_78: 78,
    TT_79: 79,
    TT_M1: 1,
    TT_M2: 2,
    TT_M3: 3,
    TT_FIRST_MONSTER_AI: 29,
    TT_MONSTER_Agroup: 32,
    TT_MONSTER_A0: 33,
    TT_MONSTER_A1: 34,
    TT_MONSTER_A2: 35,
    TT_MONSTER_A3: 36,
    TT_MONSTER_Bgroup: 37,
    TT_MONSTER_B0: 38,
    TT_MONSTER_B1: 39,
    TT_MONSTER_B2: 40,
    TT_MONSTER_B3: 41,
    TT_LAST_MONSTER_AI: 41,
    TT_FALSEWALL: 7,
    TT_BASH_DOOR: 10,
    TT_DOOR: 41,
    TT_PITROOM: 50,
    TT_TELEPORTER: 8,
    TT_ViAltar: 13,
    TT_ReactivateGenerator: 65,
    TT_Missile0: 48,
    TT_Missile: 49,
    TT_LIGHT: 52,
    TT_STONEROOM: 6,
    TT_OPENROOM: 6,
    TT_DESSAGE: 70,
    TT_ParameterMessage: 71,
    TT_MAP_FIRST: 6,
    TT_MAP_LAST: 41
  };
}

// ========================================
// Global variables from Timer.cpp
// ========================================

var missileFilterObject = null;
var missileFilterTimer = null;

// ========================================
// Helper functions
// ========================================

function BITS0_4(w) {
  return w & 0x1f;
}

function BITS5_9(w) {
  return (w >> 5) & 0x1f;
}

function BITS10_11(w) {
  return (w >> 10) & 0x3;
}

function BITS12_15(w) {
  return (w >> 12) & 0xf;
}

function BITS4_7(w) {
  return (w >> 4) & 0xf;
}

function SETWBITS0_4(w, v) {
  return (w & 0xffe0) | (v & 0x1f);
}

function SETWBITS5_9(w, v) {
  return (w & 0xfc1f) | ((v & 0x1f) << 5);
}

function SETWBITS10_11(w, v) {
  return (w & 0xf3ff) | ((v & 0x3) << 10);
}

// ========================================
// Timer processing functions
// ========================================

// TAG00e17a
function ProcessObjectFromMissile(missile, pDest, mapX, mapY) {
  var DB14A3;
  var objD6;
  var objD7;
  var pdb_4;
  
  DB14A3 = CSB.GetRecordAddressDB14(missile);
  objD6 = DB14A3.flyingObject();
  if (!objD6.IsMagicSpell() && objD6.dbType() !== CSB.db.dbCLOUD) {
    if (pDest !== null) {
      objD7 = pDest[0];
      if (objD7.IsRNeof()) {
        pdb_4 = CSB.GetCommonAddress(objD6);
        pdb_4.link(CSB.RN.RNnul);
        pDest[0] = objD6;
      } else {
        CSB.AddObjectToRoom(objD6, objD7, -1, 0, null);
      }
    } else {
      CSB.MoveObject(
        new CSB.RN(objD6).pos(missile.pos()),
        -2,
        0,
        mapX,
        mapY,
        null,
        null
      );
    }
  }
  CSB.DeleteDBEntry(DB14A3);
}

// TAG00e962
function MissileTimer(pTimer) {
  var objD0;
  var missileDirection;
  var newMissileDirection;
  var pDBMissile;
  var origMapY = -999;
  var origMapX = -999;
  var curMapY;
  var curMapX;
  var curPos;
  var leavingThisCell;
  var deltaEnergy;
  var newX, newY, newDir;
  var saveTimerIndex;
  
  if (missileFilterObject !== null) {
    CSB.die(0x567c, "MissileFilter");
  }
  
  missileFilterTimer = new CSB.TIMER();
  Object.assign(missileFilterTimer, pTimer);
  missileFilterObject = missileFilterTimer.timerObj6();
  if (missileFilterObject.dbType() !== CSB.db.dbMISSILE) {
    CSB.die(0, "missile");
  }
  
  pDBMissile = CSB.GetRecordAddressDB14(missileFilterObject);
  saveTimerIndex = pDBMissile.timerIndex();
  pDBMissile.timerIndex(0xffff);
  
  origMapX = BITS0_4(missileFilterTimer.timerWord8());
  origMapY = BITS5_9(missileFilterTimer.timerWord8());
  curMapX = origMapX;
  curMapY = origMapY;
  
  if (missileFilterTimer.Function() === CSB.TT.TT_Missile0) {
    missileFilterTimer.Function(CSB.TT.TT_Missile);
  } else {
    curPos = missileFilterObject.pos();
    if (CSB.d.LoadedLevel === CSB.d.partyLevel && curMapX === CSB.d.partyX && curMapY === CSB.d.partyY) {
      var result = CSB.ProcessMissileEncounter(-2, curMapX, curMapY, curMapX, curMapY, curPos, missileFilterObject, null);
      if (result !== 0) {
        missileFilterObject = null;
        return;
      }
    }
    
    objD0 = CSB.FindFirstMonster(curMapX, curMapY);
    if (!objD0.IsRNeof()) {
      result = CSB.ProcessMissileEncounter(-1, curMapX, curMapY, curMapX, curMapY, curPos, missileFilterObject, null);
      if (result !== 0) {
        missileFilterObject = null;
        return;
      }
    }
    
    deltaEnergy = BITS12_15(missileFilterTimer.timerWord8());
    if (pDBMissile.rangeRemaining() <= deltaEnergy) {
      var missileLocr = { l: CSB.d.LoadedLevel, x: curMapX, y: curMapY, p: curPos };
      CSB.MissileEncounterFilter(5, missileLocr, missileFilterObject, pDBMissile.flyingObject(), -1);
      CSB.RemoveObjectFromRoom(missileFilterObject, curMapX, curMapY, null);
      ProcessObjectFromMissile(missileFilterObject, null, curMapX, curMapY);
      missileFilterObject = null;
      return;
    }
    
    pDBMissile.rangeRemaining(pDBMissile.rangeRemaining() - deltaEnergy);
    if (pDBMissile.damageRemaining() < deltaEnergy) {
      pDBMissile.damageRemaining(0);
    } else {
      pDBMissile.damageRemaining(pDBMissile.damageRemaining() - deltaEnergy);
    }
  }
  
  do {
    missileDirection = BITS10_11(missileFilterTimer.timerWord8());
    curPos = missileFilterObject.pos();
    leavingThisCell = (missileDirection === curPos) || (((missileDirection + 1) & 3) === curPos);
    curMapX = origMapX;
    curMapY = origMapY;
    
    if (leavingThisCell) {
      var nextIsStairs, origIsStairs;
      var nextIsStoneWall;
      var nextIsFalseWall;
      var falseWallIsSolid;
      var origCellFlags, nextCellFlags;
      var nextRoomType;
      
      curMapX += CSB.d.DeltaX[missileDirection];
      curMapY += CSB.d.DeltaY[missileDirection];
      
      if (curMapX < 0 || curMapX >= CSB.d.width || curMapY < 0 || curMapY >= CSB.d.height) {
        nextRoomType = CSB.ROOMTYPE.roomEXTERIOR;
      } else {
        nextCellFlags = CSB.GetCellFlags(curMapX, curMapY);
        nextRoomType = (nextCellFlags >> 5);
      }
      
      origCellFlags = CSB.d.LevelCellFlags[origMapX][origMapY];
      nextIsStoneWall = (nextRoomType === CSB.ROOMTYPE.roomSTONE) || (nextRoomType === CSB.ROOMTYPE.roomEXTERIOR);
      nextIsStairs = nextRoomType === CSB.ROOMTYPE.roomSTAIRS;
      origIsStairs = (origCellFlags >> 5) === CSB.ROOMTYPE.roomSTAIRS;
      nextIsFalseWall = nextRoomType === CSB.ROOMTYPE.roomFALSEWALL;
      falseWallIsSolid = (nextCellFlags & 5) === 0;
      
      if (nextIsStoneWall || (nextIsFalseWall && falseWallIsSolid) || (nextIsStairs && origIsStairs)) {
        result = CSB.ProcessMissileEncounter(nextRoomType, origMapX, origMapY, origMapX, origMapY, curPos, missileFilterObject, null);
        if (result !== 0) {
          missileFilterObject = null;
          return;
        }
      }
    }
    
    newMissileDirection = BITS10_11(missileFilterTimer.timerWord8());
  } while (newMissileDirection !== missileDirection);
  
  if ((missileDirection & 1) === (curPos & 1)) {
    curPos -= 1;
  } else {
    curPos += 1;
  }
  
  if (leavingThisCell) {
    missileFilterObject.pos(curPos);
    CSB.MoveObject(missileFilterObject, origMapX, origMapY, curMapX, curMapY, null, null);
    newX = CSB.d.NewX & 31;
    missileFilterTimer.timerWord8(missileFilterTimer.timerWord8() & 0xffe0 | newX);
    newY = CSB.d.NewY & 31;
    missileFilterTimer.timerWord8((missileFilterTimer.timerWord8() & 0xfc1f) | (newY << 5));
    newDir = CSB.d.NewDir & 3;
    missileFilterTimer.timerWord8((missileFilterTimer.timerWord8() & 0xf3ff) | (newDir << 10));
    missileFilterObject.pos(CSB.d.NewPos);
    missileFilterTimer.Level(CSB.d.NewLevel);
  } else {
    var cellFlags = CSB.GetCellFlags(curMapX, curMapY);
    if ((cellFlags >> 5) === CSB.ROOMTYPE.roomDOOR) {
      result = CSB.ProcessMissileEncounter(4, curMapX, curMapY, curMapX, curMapY, curPos, missileFilterObject, null);
      if (result !== 0) {
        missileFilterObject = null;
        return;
      }
    }
    missileFilterObject.pos(curPos);
    CSB.RemoveObjectFromRoom(missileFilterObject, curMapX, curMapY, null);
    CSB.AddObjectToRoom(missileFilterObject, new CSB.RN(CSB.RN.RNempty), curMapX, curMapY, null);
  }
  
  missileFilterTimer.Time(missileFilterTimer.Time() + 1);
  missileFilterTimer.timerObj6(missileFilterObject);
  missileFilterObject = null;
  pDBMissile.timerIndex(gameTimers.SetTimer(missileFilterTimer));
}

// TAG00ecca
function ProcessTT_25(pTimer) {
  var D7W = pTimer.timerUByte6();
  var D6W = pTimer.timerUByte7();
  var DB15A2 = CSB.GetRecordAddressDB15(pTimer.timerObj8());
  var D4W = (CSB.d.LevelCellFlags[D7W][D6W]);
  D4W = BITS5_15(D4W);
  
  var w_16 = ((CSB.d.LoadedLevel === CSB.d.partyLevel) && (D7W === CSB.d.partyX) && (D6W === CSB.d.partyY)) ? 1 : 0;
  
  var obj_10 = CSB.FindFirstMonster(D7W, D6W);
  var pDB4_4 = null;
  var mt_14 = CSB.MONSTERTYPE.mon_undefined;
  var pmtDesc = null;
  
  if (!obj_10.IsRNeof()) {
    pDB4_4 = CSB.GetRecordAddressDB4(obj_10);
    mt_14 = pDB4_4.monsterType();
    pmtDesc = CSB.d.MonsterDescriptor[mt_14];
  }
  
  var uw_12 = 0xff80 + DB15A2.cloudType();
  var D5W;
  
  if (uw_12 === 0xff87) {
    var D0W = CSB.Smaller(DB15A2.value() / 32, 4);
    var D1W = CSB.STRandomBool();
    D5W = CSB.Larger(1, D0W + D1W);
  } else {
    D5W = DB15A2.value() / 2 + 1;
    D5W = D5W + CSB.STRandom(D5W) + 1;
  }
  
  switch (uw_12) {
    case 0xff82:
      D5W = D5W / 2;
      if (D5W === 0) break;
    case 0xff80:
      if (D4W === 4) {
        CSB.HitDoor(D7W, D6W, D5W, 1, 0);
      }
      break;
    case CSB.RN.RNDispellMissile:
      if (!obj_10.IsRNeof()) {
        if (pmtDesc.nonMaterial()) {
          if (mt_14 === CSB.MONSTERTYPE.mon_Zytaz && CSB.d.LoadedLevel === CSB.d.partyLevel) {
            var w_14 = D5W / 8;
            D5W = D5W - w_14;
            w_14 = 2 * w_14 + 1;
            var D4W_2 = pDB4_4.numMonM1();
            do {
              var groupIndex = pDB4_4.groupIndex();
              var pi16A0 = CSB.d.Item16[groupIndex];
              if (pi16A0.singleMonsterStatus[D4W_2].TestAttacking()) {
                var damage = CSB.STRandom(w_14);
                CSB.DamageMonster(pDB4_4, D4W_2, D7W, D6W, damage + CSB.STRandom0_3() + D5W, 1, false, null);
              }
              D4W_2--;
            } while (D4W_2 >= 0);
          } else {
            CSB.DamageMonsterGroup(pDB4_4, D7W, D6W, D5W, 1, false, null);
          }
        }
      }
      break;
    case 0xffe4:
      DB15A2.cloudType(DB15A2.cloudType() + 1);
      CSB.QueueSound(5, D7W, D6W, 1);
    case 0xffa8:
      if (DB15A2.value() > 55) {
        DB15A2.value(DB15A2.value() - 40);
      }
      break;
    case 0xff87:
      if (w_16 !== 0) {
        CSB.DamageAllCharacters(D5W, 0, 0);
      } else {
        if (!obj_10.IsRNeof()) {
          D5W = CSB.DeterminePoisonDamage(mt_14, D5W);
          if (D5W !== 0) {
            var monsterDamageResult = CSB.DamageMonsterGroup(pDB4_4, D7W, D6W, D5W, 1, false, null);
            if (monsterDamageResult !== CSB.MONSTER_DAMAGE_RESULT.ALL_MONSTERS_DIED) {
              if (D5W > 2) {
                CSB.ProcessTimers29to41(D7W, D6W, CSB.TT.TT_M3, 0);
              }
            }
          }
        }
      }
      if (DB15A2.value() < 6) break;
      DB15A2.value(DB15A2.value() - 3);
    case 0xffe4:
    case 0xffa8:
    case 0xff87:
      var timer = new CSB.TIMER();
      Object.assign(timer, pTimer);
      timer.Time(timer.Time() + 1);
      gameTimers.SetTimer(timer);
      return;
  }
  
  CSB.RemoveObjectFromRoom(pTimer.timerObj8(), D7W, D6W, null);
  var DB15A2_2 = CSB.GetRecordAddressDB15(pTimer.timerObj8());
  CSB.DeleteDBEntry(DB15A2_2);
}

// TAG00f132
function OpenTeleporterPitOrDoor(mapX, mapY) {
  var cf = (CSB.GetCellFlags(mapX, mapY) & 255) >> 5;
  return cf === CSB.ROOMTYPE.roomOPEN ||
         cf === CSB.ROOMTYPE.roomTELEPORTER ||
         cf === CSB.ROOMTYPE.roomPIT ||
         cf === CSB.ROOMTYPE.roomDOOR;
}

function BITS5_15(w) {
  return (w >> 5) & 0x7ff;
}

CSB.ProcessObjectFromMissile = ProcessObjectFromMissile;
CSB.MissileTimer = MissileTimer;
CSB.ProcessTT_25 = ProcessTT_25;
CSB.OpenTeleporterPitOrDoor = OpenTeleporterPitOrDoor;

// ========================================
// Additional Timer Processing Functions
// ========================================

// TAG0102a4
function ProcessTT_1(pTimer) {
  var y = pTimer.timerUByte7();
  var x = pTimer.timerUByte6();
  var cfA2 = CSB.d.LevelCellFlags[x][y];
  var D4W = cfA2 & 7;
  
  if (D4W === 5) return;
  
  pTimer.Time(pTimer.Time() + 1);
  var D5W = pTimer.timerUByte9();
  
  if (D5W === 1) {
    var pDB0_4 = CSB.FirstObjectRecordAddressDB0(x, y);
    var w_10 = pDB0_4.mode();
    
    if (CSB.d.LoadedLevel === CSB.d.partyLevel && x === CSB.d.partyX && y === CSB.d.partyY && D4W !== 0) {
      if (CSB.d.NumCharacter > 0) {
        cfA2 &= 0xf8;
        w_10 |= 8;
        var D0W = CSB.DamageAllCharacters(5, 4, 2);
        if (D0W !== 0) {
          CSB.QueueSound(CSB.SOUND.soundDOOROPENING, x, y, 1);
        }
      }
      pTimer.Time(pTimer.Time() + 1);
      gameTimers.SetTimer(pTimer);
      return;
    }
    
    var obj_6 = CSB.FindFirstMonster(x, y);
    if (!obj_6.IsRNeof()) {
      if (!obj_6.NonMaterial()) {
        var D1W = (w_10 !== 0) ? obj_6.VerticalSize() : 1;
        
        if (D4W >= D1W) {
          var monsterDamageResult = CSB.DamageMonsterGroup(
            CSB.GetRecordAddressDB4(obj_6),
            x,
            y,
            5,
            1,
            false,
            null
          );
          
          if (monsterDamageResult !== CSB.MONSTER_DAMAGE_RESULT.ALL_MONSTERS_DIED) {
            CSB.ProcessTimers29to41(x, y, CSB.TT.TT_M3, 0);
          }
          
          if (D4W === 0) {
            D0W = 0;
          } else {
            D0W = D4W - 1;
          }
          D4W = D0W;
          cfA2 = (cfA2 & 0xf8) | D4W;
          CSB.QueueSound(4, x, y, 1);
          pTimer.Time(pTimer.Time() + 1);
          gameTimers.SetTimer(pTimer);
          return;
        }
      }
    }
  }
  
  if (((D5W === 0) && (D4W === 0)) || ((D5W === 1) && (D4W === 4))) return;
  
  if (D5W === 0) {
    D0W = -1;
  } else {
    D0W = 1;
  }
  D4W = D4W + D0W;
  cfA2 = (cfA2 & 0xf8) | D4W;
  CSB.QueueSound(2, x, y, 1);
  
  if (((D5W !== 0) && (D4W !== 4)) || ((D5W === 0) && (D4W !== 0))) {
    gameTimers.SetTimer(pTimer);
  }
}

// TAG0104bc
function ProcessTT_FALSEWALL(pTimer, index) {
  var mapY = pTimer.timerUByte7();
  var mapX = pTimer.timerUByte6();
  
  if (pTimer.Function() === CSB.TT.TT_ParameterMessage) {
    CSB.pDSAparameters[0] = CSB.expool.Read((CSB.EDT.EDT_MessageParameters << 24) + index, CSB.pDSAparameters + 1, 100);
    pTimer.Function(CSB.TT.TT_STONEROOM);
  } else {
    CSB.pDSAparameters[0] = 0;
  }
  
  for (var obj = CSB.FindFirstObject(CSB.d.LoadedLevel, mapX, mapY);
       !obj.IsRNeof();
       obj = CSB.GetDBRecordLink(obj)) {
    
    if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return;
    if (obj.dbType() !== CSB.db.dbACTUATOR) continue;
    
    var pDB3 = CSB.GetRecordAddressDB3(obj);
    var actuatorType = pDB3.actuatorType();
    
    if (actuatorType === 127 && obj.pos() === pTimer.timerUByte8()) {
      ProcessPortraitTimer7(obj, pTimer);
      continue;
    }
    
    if (actuatorType === 47) {
      var locr = { l: CSB.d.LoadedLevel, x: mapX, y: mapY, p: obj.pos() };
      if (CSB.ProcessDSATimer7(obj, pTimer, locr)) break;
      continue;
    }
  }
  
  var pcfA2 = CSB.d.LevelCellFlags[mapX][mapY];
  var D5L = CSB.timerTypeModifier[pTimer.timerUByte9()];
  
  if (D5L === 2) {
    D5L = pcfA2 & 4;
    if (D5L !== 0) {
      D5L = 1;
    } else {
      D5L = 0;
    }
  }
  
  if (D5L === 1) {
    if (CSB.d.LoadedLevel === CSB.d.partyLevel && mapX === CSB.d.partyX && mapY === CSB.d.partyY) {
      pTimer.Time(pTimer.Time() + 1);
      gameTimers.SetTimer(pTimer);
    } else {
      var objD4 = CSB.FindFirstMonster(mapX, mapY);
      if (!objD4.IsRNeof() && objD4.NonMaterial()) {
        pTimer.Time(pTimer.Time() + 1);
        gameTimers.SetTimer(pTimer);
      } else {
        pcfA2 &= 0xfb;
      }
    }
  } else {
    pcfA2 |= 0x04;
  }
}

// TAG010576
function ProcessTT_BASH_DOOR(pTimer) {
  var pCF = CSB.d.LevelCellFlags[pTimer.timerUByte6()][pTimer.timerUByte7()];
  pCF = (pCF & 0xf8) | 5;
}

function ActivateDSA(level, x, y, pos, action) {
  if (level !== CSB.d.LoadedLevel) {
    // Level mismatch - this should not happen in normal gameplay
    console.warn('Timer processing on wrong level: ' + level + ' != ' + CSB.d.LoadedLevel);
    // Return without processing timers for wrong level
    return;
  }
  
  for (var objActuator = CSB.FindFirstObject(x, y);
       !objActuator.IsRNeof();
       objActuator = CSB.GetDBRecordLink(objActuator)) {
    
    if (objActuator.dbType() !== CSB.db.dbACTUATOR) continue;
    
    var pActuator = CSB.GetRecordAddressDB3(objActuator);
    var actuatorType = pActuator.actuatorType();
    
    if (actuatorType === 47) {
      var locr = { l: level, x: x, y: y, p: pos };
      var timer = new CSB.TIMER();
      timer.timerUByte9(action);
      timer.timerUByte8(pos);
      timer.timerUByte7(y);
      timer.timerUByte6(x);
      timer.Time(0);
      timer.Level(level);
      
      CSB.ProcessDSATimer5(objActuator, timer, locr);
    }
  }
}

// TAG0105ba
function ProcessTT_DOOR(pTimer) {
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return;
  
  ActivateDSA(
    CSB.d.LoadedLevel,
    pTimer.timerUByte6(),
    pTimer.timerUByte7(),
    pTimer.timerUByte8(),
    CSB.timerTypeModifier[pTimer.timerUByte9()]
  );
  
  var cfA0 = CSB.d.LevelCellFlags[pTimer.timerUByte6()][pTimer.timerUByte7()];
  var D7W = cfA0 & 7;
  
  if (D7W === 5) return;
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 2) {
    if (D7W === 0) pTimer.timerUByte9(1);
    else pTimer.timerUByte9(0);
  } else {
    if (pTimer.timerUByte9() === 0) {
      if (D7W === 0) return;
    } else {
      if (D7W === 4) return;
    }
  }
  
  pTimer.Function(CSB.TT.TT_1);
  gameTimers.SetTimer(pTimer);
}

CSB.ProcessTT_1 = ProcessTT_1;
CSB.ProcessTT_FALSEWALL = ProcessTT_FALSEWALL;
CSB.ProcessTT_BASH_DOOR = ProcessTT_BASH_DOOR;
CSB.ActivateDSA = ActivateDSA;
CSB.ProcessTT_DOOR = ProcessTT_DOOR;

// ========================================
// Counter and DSA Functions
// ========================================

function OperateCounterActuator(pTimer, pActuator) {
  var counterContents = pActuator.value();
  
  if (counterContents === 0) {
    // Value is zero so no action
    return;
  }
  
  var asciiAction;
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 0) {
    if (counterContents < 511) {
      counterContents++;
      asciiAction = "Increment";
    } else {
      asciiAction = "Max value so no increment";
    }
  } else {
    counterContents--;
    asciiAction = "Decrement";
  }
  
  pActuator.value(counterContents);
  
  if (pActuator.action() === CSB.ACTUATORACTION.actuatorAction_CONSTPRESSURE) {
    var swpressed = (counterContents === 0) ? 1 : 0;
    var swclosed = swpressed ^ pActuator.normallyClosed();
    CSB.QueueSwitchAction(
      pActuator,
      swclosed ? 0 : 1,
      pActuator.targetX(),
      pActuator.targetY(),
      pActuator.targetPos()
    );
  } else {
    if (counterContents === 0) {
      CSB.QueueSwitchAction(
        pActuator,
        pActuator.action(),
        pActuator.targetX(),
        pActuator.targetY(),
        pActuator.targetPos()
      );
    }
  }
}

// TAG010642
function ProcessTT_OPENROOM(pTimer, index) {
  var targetY = pTimer.timerUByte7();
  var targetX = pTimer.timerUByte6();
  
  if (pTimer.Function() === CSB.TT.TT_ParameterMessage) {
    CSB.pDSAparameters[0] = CSB.expool.Read((CSB.EDT.EDT_MessageParameters << 24) + index, CSB.pDSAparameters + 1, 100);
  } else {
    CSB.pDSAparameters[0] = 0;
  }
  
  for (var objD4 = CSB.FindFirstObject(targetX, targetY);
       !objD4.IsRNeof();
       objD4 = CSB.GetDBRecordLink(objD4)) {
    
    if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return;
    
    var D7W = objD4.dbType();
    
    if (D7W === CSB.db.dbTEXT && pTimer.Function() !== CSB.TT.TT_DESSAGE && pTimer.Function() !== CSB.TT.TT_ParameterMessage) {
      var pDB2_4 = CSB.GetRecordAddressDB2(objD4);
      var D6W = pDB2_4.show();
      
      switch (CSB.timerTypeModifier[pTimer.timerUByte9()]) {
        case 0:
          pDB2_4.show(1);
          break;
        case 1:
          pDB2_4.show(0);
          break;
        case 2:
          pDB2_4.show(pDB2_4.show() ^ 1);
          break;
      }
      
      if (D6W === 0 && pDB2_4.show() !== 0 &&
          CSB.d.LoadedLevel === CSB.d.partyLevel &&
          targetX === CSB.d.partyX &&
          targetY === CSB.d.partyY) {
        var text = "";
        CSB.DecodeText(text, pDB2_4, 1, 990);
        CSB.QuePrintLines(15, text, true);
      }
    } else if (D7W === CSB.db.dbACTUATOR) {
      var pDB3 = CSB.GetRecordAddressDB3(objD4);
      
      if (pDB3.actuatorType() === 47) {
        var locr = { l: CSB.d.LoadedLevel, x: targetX, y: targetY, p: objD4.pos() };
        if (CSB.ProcessDSATimer5(objD4, pTimer, locr)) break;
        continue;
      }
      
      if (pTimer.Function() === CSB.TT.TT_DESSAGE) continue;
      if (pTimer.Function() === CSB.TT.TT_ParameterMessage) continue;
      
      if (pDB3.actuatorType() === 48) {
        OperateCounterActuator(pTimer, pDB3);
      }
      
      if (pDB3.actuatorType() === 6) {
        var D5W = pDB3.delay();
        
        if ((D5W & 8) !== 0) {
          D5W = CSB.STRandom(D5W & 7);
        } else {
          D5W -= 1;
        }
        
        var w_10 = pDB3.hitPointMultiplier();
        if (w_10 === 0) {
          w_10 = CSB.d.pCurLevelDesc.experienceMultiplier();
        }
        
        CSB.CreateMonster(
          pDB3.value(),
          w_10,
          D5W,
          CSB.STRandom0_3(),
          targetX,
          targetY,
          pDB3.normallyClosed(),
          pDB3.drawAsSize4()
        );
        
        if (pDB3.audible()) {
          CSB.QueueSound(CSB.SOUND.soundTELEPORT, targetX, targetY, 1);
        }
        
        if (pDB3.onceOnly()) {
          pDB3.actuatorType(0);
        } else {
          w_10 = pDB3.disableTime();
          if (w_10 !== 0) {
            pDB3.actuatorType(0);
            if (w_10 >= 128) {
              w_10 = 64 * (w_10 - 126);
            }
            
            var timer = new CSB.TIMER();
            timer.Function(CSB.TT.TT_ReactivateGenerator);
            timer.Time(CSB.d.Time + w_10);
            timer.Level(CSB.d.LoadedLevel);
            timer.timerUByte5(0);
            timer.timerUByte6(targetX);
            timer.timerUByte7(targetY);
            timer.timerObj8(objD4);
            gameTimers.SetTimer(timer);
          }
        }
      }
    }
  }
}

// TAG0108a4
function ProcessTT_ReactivateGenerator(pTimer) {
  var generatorID = pTimer.timerObj8();
  var firstTypeZero = null;
  
  for (var objD7 = CSB.FindFirstObject(pTimer.timerUByte6(), pTimer.timerUByte7());
       !objD7.IsRNeof();
       objD7 = CSB.GetDBRecordLink(objD7)) {
    
    if (objD7.dbType() === CSB.db.dbACTUATOR) {
      var DB3A2 = CSB.GetRecordAddressDB3(objD7);
      if (DB3A2.actuatorType() !== 0) continue;
      
      if (firstTypeZero === null) firstTypeZero = objD7;
      if (objD7 === generatorID) break;
    }
  }
  
  if (objD7.IsRNeof()) objD7 = firstTypeZero;
  if (objD7.IsRNeof()) return;
  
  var DB3A2 = CSB.GetRecordAddressDB3(objD7);
  DB3A2.actuatorTypeOR(6);
}

CSB.OperateCounterActuator = OperateCounterActuator;
CSB.ProcessTT_OPENROOM = ProcessTT_OPENROOM;
CSB.ProcessTT_ReactivateGenerator = ProcessTT_ReactivateGenerator;

// ========================================
// Missile Functions
// ========================================

// TAG010910
function TriggerMissileLauncher(pDB3, pTimer) {
  var timerMapX = pTimer.timerUByte6();
  var timerMapY = pTimer.timerUByte7();
  var initialPosition = (pTimer.timerUByte8() + 2) & 3;
  var actuatorTypeD4 = pDB3.actuatorType();
  var missileType = pDB3.value();
  var energyRemaining = pDB3.energyRemaining();
  var T7or8or14 = (actuatorTypeD4 === 7 || actuatorTypeD4 === 8 || actuatorTypeD4 === 14);
  
  var firstObject, secondObject;
  
  if (actuatorTypeD4 === 8 || actuatorTypeD4 === 10) {
    firstObject = new CSB.RN();
    firstObject.CreateSpell(missileType);
    secondObject = firstObject;
  } else {
    if (actuatorTypeD4 === 14 || actuatorTypeD4 === 15) {
      for (firstObject = CSB.FindFirstObject(timerMapX, timerMapY);
           !firstObject.IsRNeof();
           firstObject = CSB.GetDBRecordLink(firstObject)) {
        
        var objectPosition = firstObject.pos();
        if (firstObject.dbType() > CSB.db.dbACTUATOR) {
          if (objectPosition === pTimer.timerUByte8()) break;
          if (objectPosition === ((pTimer.timerUByte8() + 1) & 3)) break;
        }
      }
      
      if (firstObject.IsRNeof()) return;
      
      CSB.RemoveObjectFromRoom(firstObject, timerMapX, timerMapY, null);
      
      if (!T7or8or14) {
        for (secondObject = CSB.FindFirstObject(timerMapX, timerMapY);
             !secondObject.IsRNeof();
             secondObject = CSB.GetDBRecordLink(secondObject)) {
          
          var objectPosition2 = secondObject.pos();
          if (secondObject.dbType() > CSB.db.dbACTUATOR) {
            if (objectPosition2 === pTimer.timerUByte8()) break;
            if (objectPosition2 === ((pTimer.timerUByte8() + 1) & 3)) break;
          }
        }
        
        if (secondObject.IsRNeof()) {
          T7or8or14 = true;
        } else {
          CSB.RemoveObjectFromRoom(secondObject, timerMapX, timerMapY, null);
        }
      }
    } else {
      firstObject = CSB.ConstructPredefinedMissile(missileType);
      if (firstObject.IsRNnul()) return;
      
      if (!T7or8or14) {
        secondObject = CSB.ConstructPredefinedMissile(missileType);
        if (secondObject.IsRNnul()) T7or8or14 = true;
      }
    }
  }
  
  if (T7or8or14) {
    initialPosition = (initialPosition + CSB.STRandomBool()) & 3;
  }
  
  var launchX = timerMapX + CSB.d.DeltaX[pTimer.timerUByte8()];
  var launchY = timerMapY + CSB.d.DeltaY[pTimer.timerUByte8()];
  
  CSB.LaunchMissile(
    firstObject,
    launchX,
    launchY,
    initialPosition,
    pTimer.timerUByte8(),
    energyRemaining,
    100,
    0,
    true
  );
  
  if (!T7or8or14) {
    CSB.LaunchMissile(
      secondObject,
      launchX,
      launchY,
      (initialPosition + 1) & 3,
      pTimer.timerUByte8(),
      energyRemaining,
      100,
      0,
      true
    );
  }
}

CSB.TriggerMissileLauncher = TriggerMissileLauncher;

// ========================================
// Portrait Functions
// ========================================

function NewState(oldState, bitmask, responses, fieldStart) {
  switch ((responses >> fieldStart) & 3) {
    case 0: // PORTRAIT_ResponseNone
      return oldState;
    case 1: // PORTRAIT_ResponseClear
      return oldState | bitmask;
    case 2: // PORTRAIT_ResponseSet
      return oldState & ~bitmask;
    case 3: // PORTRAIT_ResponseToggle
      return oldState ^ bitmask;
    default:
      return oldState;
  }
}

function ProcessPortraitTimer6(objPortrait, pTimer) {
  var pPortrait = CSB.GetRecordAddressDB3(objPortrait);
  var timerFunction = pTimer.timerUByte9();
  var timerPosition = pTimer.timerUByte8();
  var timerY = pTimer.timerUByte7();
  var timerX = pTimer.timerUByte6();
  var state = pPortrait.State();
  
  var responses;
  switch (timerFunction) {
    case 0: // Set
      responses = pPortrait.SetResponses();
      break;
    case 1: // Clear
      responses = pPortrait.ClearResponses();
      break;
    case 2: // Toggle
      responses = pPortrait.ToggleResponses();
      break;
    default:
      return;
  }
  
  state = NewState(state, 1, responses, 0);
  state = NewState(state, 2, responses, 2);
  state = NewState(state, 4, responses, 4);
  
  pPortrait.State(state);
}

function ProcessPortraitTimer7(targetObj, pTimer) {
  ProcessPortraitTimer6(targetObj, pTimer);
}

CSB.ProcessPortraitTimer6 = ProcessPortraitTimer6;
CSB.ProcessPortraitTimer7 = ProcessPortraitTimer7;

// ========================================
// Timer Functions for Room and Teleporters
// ========================================

// TAG010b9a
function ProcessTT_STONEROOM(pTimer, index) {
  var targetY = pTimer.timerUByte7();
  var targetX = pTimer.timerUByte6();
  
  if (pTimer.Function() === CSB.TT.TT_ParameterMessage) {
    CSB.pDSAparameters[0] = CSB.expool.Read((CSB.EDT.EDT_MessageParameters << 24) + index, CSB.pDSAparameters + 1, 100);
    pTimer.Function(CSB.TT.TT_STONEROOM);
  } else {
    CSB.pDSAparameters[0] = 0;
  }
  
  var targetPos = pTimer.timerUByte8();
  
  for (var objAtTarget = CSB.FindFirstObject(targetX, targetY);
       !objAtTarget.IsRNeof();
       objAtTarget = CSB.GetDBRecordLink(objAtTarget)) {
    
    if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return false;
    var objectDB = objAtTarget.dbType();
    
    if (objectDB === CSB.db.dbTEXT && objAtTarget.pos() === pTimer.timerUByte8()) {
      var pDB2_4 = CSB.GetRecordAddressDB2(objAtTarget);
      
      if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 2) {
        pDB2_4.show(pDB2_4.show() ^ 1);
      } else {
        pDB2_4.show((CSB.timerTypeModifier[pTimer.timerUByte9()] & 1) === 0);
      }
    } else if (objectDB === CSB.db.dbACTUATOR) {
      var pDB3A2 = CSB.GetRecordAddressDB3(objAtTarget);
      var actuatorType = pDB3A2.actuatorType();
      
      if (actuatorType === 47) {
        var locr = { l: CSB.d.LoadedLevel, x: targetX, y: targetY, p: objAtTarget.pos() };
        var dsaVars = {};
        if (CSB.ProcessDSATimer6(objAtTarget, pTimer, locr, false, dsaVars)) break;
        continue;
      }
      
      if (actuatorType === 127 && objAtTarget.pos() === pTimer.timerUByte8()) {
        ProcessPortraitTimer6(objAtTarget, pTimer);
        continue;
      }
      
      var D4W = pDB3A2.value();
      
      if (actuatorType === 6 || actuatorType === 48) {
        OperateCounterActuator(pTimer, pDB3A2);
      } else if (actuatorType === 5) {
        var oldState = D4W & 0xf;
        var D5W = 1 << pTimer.timerUByte8();
        var messageType = CSB.timerTypeModifier[pTimer.timerUByte9()];
        
        if (messageType === 2) {
          D4W ^= D5W;
        } else {
          if (messageType !== 0) {
            D4W &= ~D5W;
          } else {
            D4W |= D5W;
          }
        }
        
        pDB3A2.value(D4W);
        D5W = D4W & 15;
        if (D5W === BITS4_7(D4W)) {
          D5W = 1;
        } else {
          D5W = 0;
        }
        
        if (pDB3A2.normallyClosed()) D5W ^= 1;
        D5W &= 1;
        
        var newState = pDB3A2.value() & 0xf;
        var targetState = (pDB3A2.value() >> 4) & 0xf;
        var oldMatch = oldState === targetState;
        var newMatch = newState === targetState;
        
        if (pDB3A2.action() === CSB.ACTUATORACTION.actuatorAction_CONSTPRESSURE) {
          CSB.QueueSwitchAction(pDB3A2, D5W ^ 1, targetX, targetY, objAtTarget.pos());
        } else {
          if (D5W !== 0) {
            CSB.QueueSwitchAction(pDB3A2, pDB3A2.action(), targetX, targetY, objAtTarget.pos());
          }
        }
      } else if ((actuatorType >= 7 && actuatorType <= 10) || actuatorType === 14 || actuatorType === 15) {
        if (objAtTarget.pos() === pTimer.timerUByte8()) {
          TriggerMissileLauncher(pDB3A2, pTimer);
          if (pDB3A2.onceOnly()) pDB3A2.actuatorType(0);
        }
      } else if (actuatorType === 18) {
        CSB.d.CanRestartFromSavegame = 0;
        CSB.d.Word11694 = 1;
        return true;
      }
    }
  }
  
  CSB.RotateActuatorList();
  return false;
}

// TAG0110a6
function ProcessTT_TELEPORTER(pTimer) {
  var mapY = pTimer.timerUByte7();
  var mapX = pTimer.timerUByte6();
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return;
  
  ActivateDSA(
    CSB.d.LoadedLevel,
    mapX,
    mapY,
    pTimer.timerUByte8(),
    CSB.timerTypeModifier[pTimer.timerUByte9()]
  );
  
  var pcf = CSB.d.LevelCellFlags[mapX][mapY];
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 2) {
    if (pcf & 8) {
      pTimer.timerUByte9(1);
    } else {
      pTimer.timerUByte9(0);
    }
  }
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 0) {
    pcf |= 8;
    WiggleEverything(mapX, mapY);
  } else {
    pcf &= 0xfff7;
  }
}

// TAG010e98
function WiggleEverything(mapX, mapY) {
  if (CSB.d.LoadedLevel === CSB.d.partyLevel && mapX === CSB.d.partyX && mapY === CSB.d.partyY) {
    CSB.MoveObject(new CSB.RN(CSB.RN.RNnul), mapX, mapY, mapX, mapY, null, null);
    CSB.DrawEightHands();
  }
  
  var objD4 = CSB.FindFirstMonster(mapX, mapY);
  if (!objD4.IsRNeof()) {
    CSB.MoveObject(objD4, mapX, mapY, mapX, mapY, null, null);
  }
  
  objD4 = CSB.FindFirstDrawableObject(mapX, mapY);
  var obj_2 = objD4;
  var w_4 = 0;
  
  while (!objD4.IsRNeof()) {
    if (objD4.dbType() > CSB.db.dbMONSTER) {
      w_4++;
    }
    objD4 = CSB.GetDBRecordLink(objD4);
  }
  
  for (objD4 = obj_2; !objD4.IsRNeof() && w_4 !== 0; objD4 = obj_2) {
    w_4--;
    obj_2 = CSB.GetDBRecordLink(objD4);
    var D5W = objD4.dbType();
    
    if (D5W > CSB.db.dbMONSTER) {
      CSB.MoveObject(objD4, mapX, mapY, mapX, mapY, null, null);
    }
    
    if (D5W === CSB.db.dbMISSILE) {
      var pDB14A3 = CSB.GetRecordAddressDB14(objD4);
      var ptA2 = gameTimers.pTimer(pDB14A3.timerIndex());
      ptA2.timerWord8(SETWBITS0_4(ptA2.timerWord8(), CSB.d.NewX));
      ptA2.timerWord8(SETWBITS5_9(ptA2.timerWord8(), CSB.d.NewY));
      ptA2.timerWord8(SETWBITS10_11(ptA2.timerWord8(), CSB.d.NewDir));
      ptA2.timerObj6(objD4);
      ptA2.timerObj6().pos(CSB.d.NewPos);
      ptA2.Level(CSB.d.NewLevel);
    } else {
      var timerSearch = new TIMER_SEARCH();
      if (D5W !== CSB.db.dbCLOUD) continue;
      
      while (timerSearch.FindNextTimer()) {
        ptA2 = timerSearch.TimerAddr();
        if (ptA2.Function() !== CSB.TT.TT_25 && ptA2.Function() !== CSB.TT.TT_24) continue;
        if (objD4 !== ptA2.timerObj8()) continue;
        
        ptA2.timerUByte6(CSB.d.NewX);
        ptA2.timerUByte7(CSB.d.NewY);
        ptA2.timerObj8(objD4);
        ptA2.timerObj8().pos(CSB.d.NewPos);
        ptA2.Level(CSB.d.NewLevel);
      }
    }
  }
}

// TAG01111c
function ProcessTT_PITROOM(pTimer) {
  var y = pTimer.timerUByte7();
  var x = pTimer.timerUByte6();
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 3) return;
  
  ActivateDSA(
    CSB.d.LoadedLevel,
    x,
    y,
    pTimer.timerUByte8(),
    CSB.timerTypeModifier[pTimer.timerUByte9()]
  );
  
  var pcfA2 = CSB.d.LevelCellFlags[x][y];
  
  if (CSB.timerTypeModifier[pTimer.timerUByte9()] === 2) {
    var D0W;
    if (pcfA2 & 8) {
      D0W = 1;
    } else {
      D0W = 0;
    }
    pTimer.timerUByte9(D0W);
  }
  
  D0W = pTimer.timerUByte9();
  if (D0W === 0) {
    var wasClosed = (pcfA2 & 8) === 0;
    pcfA2 |= 8;
    if (wasClosed) WiggleEverything(x, y);
  } else {
    pcfA2 &= 0xfff7;
  }
}

CSB.ProcessTT_STONEROOM = ProcessTT_STONEROOM;
CSB.ProcessTT_TELEPORTER = ProcessTT_TELEPORTER;
CSB.WiggleEverything = WiggleEverything;
CSB.ProcessTT_PITROOM = ProcessTT_PITROOM;

// ========================================
// Character and Misc Functions
// ========================================

// TAG011192
function ProcessTimer60and61(pTimer) {
  var w_2 = 0;
  var D7W = pTimer.timerUByte6();
  var D6W = pTimer.timerUByte7();
  
  do {
    if ((CSB.d.partyLevel !== CSB.d.LoadedLevel ||
         CSB.d.partyX !== D7W ||
         CSB.d.partyY !== D6W) &&
        CSB.FindFirstMonster(D7W, D6W).IsRNeof()) {
      
      if (pTimer.Function() === CSB.TT.TT_61) {
        CSB.QueueSound(17, D7W, D6W, 1);
      }
      
      CSB.MoveObject(pTimer.timerObj8(), -1, 0, D7W, D6W, null, null);
      return;
    }
    
    if (w_2 !== 0) break;
    
    w_2 = 1;
    var pDB4A2 = CSB.GetRecordAddressDB4(pTimer.timerObj8());
    
    if (pDB4A2.monsterType() !== CSB.MONSTERTYPE.mon_LordChaos) break;
    if (CSB.STRandom0_3() !== 0) break;
    
    switch (CSB.STRandom0_3()) {
      case 0:
        D7W--;
        break;
      case 1:
        D7W++;
        break;
      case 2:
        D6W--;
        break;
      case 3:
        D6W++;
        break;
    }
  } while (OpenTeleporterPitOrDoor(D7W, D6W));
  
  pTimer.Time(pTimer.Time() + 5);
  gameTimers.SetTimer(pTimer);
}

// TAG011292
function EnableCharacterAction(chIdx) {
  if (chIdx > CSB.d.NumCharacter) {
    CSB.die(0x65cc);
  }
  
  var pChar = CSB.d.hero[chIdx];
  pChar.busyTimer = -1;
  pChar.charFlags &= ~CSB.CHARFLAG.CHARFLAG_attackDisable;
  
  if (pChar.attackType !== -1) {
    pChar.word64 = 0;
  }
  
  if (pChar.HP() !== 0) {
    if (pChar.attackType === CSB.ATTACKTYPE.atk_SHOOT && pChar.Possession(0).IsRNnul()) {
      var D6W = 12;
      var D0W = CSB.TAG0153c2(chIdx, 1, D6W);
      
      if (D0W !== 0) {
        CSB.AddCharacterPossession(chIdx, CSB.RemoveCharacterPossession(chIdx, D6W), 0);
      } else {
        for (var D5W = 0; D5W < 3; D5W++) {
          D6W = D5W + 7;
          D0W = CSB.TAG0153c2(chIdx, 1, D6W);
          if (D0W !== 0) {
            CSB.AddCharacterPossession(chIdx, CSB.RemoveCharacterPossession(chIdx, D6W), 0);
            break;
          }
        }
      }
    }
    
    pChar.charFlags |= CSB.CHARFLAG.CHARFLAG_weaponAttack;
    CSB.DrawCharacterState(chIdx);
  }
  
  pChar.attackType = -1;
}

// TAG011366
function TAG011366(chIdx) {
  var pcA3 = CSB.d.hero[chIdx];
  pcA3.timerIndex = -1;
  
  if (pcA3.HP() === 0) return;
  
  if (chIdx + 1 === CSB.d.SelectedCharacterOrdinal) {
    CSB.STHideCursor(CSB.HCURSOR.HC46);
    CSB.CharacterPortraitToStatusBox(chIdx);
    CSB.STShowCursor(CSB.HCURSOR.HC46);
  } else {
    pcA3.charFlags |= CSB.CHARFLAG.CHARFLAG_cursor;
    CSB.DrawCharacterState(chIdx);
  }
}

function get_default_charges(obj) {
  switch (obj) {
    case CSB.OBJ_NAME_INDEX.objNI_TeoWand:
    case CSB.OBJ_NAME_INDEX.objNI_Wand:
    case CSB.OBJ_NAME_INDEX.objNI_StaffOfIrra:
    case CSB.OBJ_NAME_INDEX.objNI_SceptreOfLyf:
    case CSB.OBJ_NAME_INDEX.objNI_SerpentStaff:
      return 14;
    case CSB.OBJ_NAME_INDEX.objNI_Storm_a:
    case CSB.OBJ_NAME_INDEX.objNI_Storm_b:
      return 13;
    case CSB.OBJ_NAME_INDEX.objNI_YewStaff:
      return 11;
    case CSB.OBJ_NAME_INDEX.objNI_RABlade_a:
    case CSB.OBJ_NAME_INDEX.objNI_RABlade_b:
    case CSB.OBJ_NAME_INDEX.objNI_StaffOfClaws_a:
    case CSB.OBJ_NAME_INDEX.objNI_StaffOfClaws_b:
      return 7;
    case CSB.OBJ_NAME_INDEX.objNI_Flamitt_a:
    case CSB.OBJ_NAME_INDEX.objNI_Flamitt_b:
      return 6;
    case CSB.OBJ_NAME_INDEX.objNI_EyeOfTime_a:
    case CSB.OBJ_NAME_INDEX.objNI_EyeOfTime_b:
      return 4;
    case CSB.OBJ_NAME_INDEX.objNI_StormRing_a:
    case CSB.OBJ_NAME_INDEX.objNI_StormRing_b:
      return 3;
    default:
      return 0;
  }
}

// TAG0113c4
function ProcessTT_ViAltar(pTimer) {
  var bonesX = pTimer.timerUByte6();
  var bonesY = pTimer.timerUByte7();
  var D5W = pTimer.packedPos();
  var ViState = pTimer.packedState();
  var objBones = pTimer.timerObj8();
  
  switch (ViState) {
    case 2:
      CSB.CreateCloud(new CSB.RN(CSB.RN.RNffe4), 0, bonesX, bonesY, bonesX, bonesY, D5W, null);
      pTimer.Time(pTimer.Time() + 5);
      ViState--;
      pTimer.packedState(ViState);
      gameTimers.SetTimer(pTimer);
      break;
    
    case 1:
      for (var objD4 = CSB.FindFirstObject(bonesX, bonesY);
           !objD4.IsRNeof();
           objD4 = CSB.GetDBRecordLink(objD4)) {
        
        var bonesRecord = [0];
        if (objD4.pos() !== D5W) continue;
        
        var objNI_2 = objD4.NameIndex();
        
        if (objD4.dbType() === CSB.db.dbWEAPON) {
          var db = CSB.GetRecordAddressDB5(objD4);
          var charges = get_default_charges(objNI_2);
          db.charges(charges);
          break;
        }
        
        if (objNI_2 !== CSB.OBJ_NAME_INDEX.objNI_Bones_a) continue;
        if (objD4 !== objBones) continue;
        
        if (CSB.expool.GetChampionBonesRecord(objD4, bonesRecord) === 1) {
          var chIndex;
          for (chIndex = 0; chIndex < CSB.d.NumCharacter; chIndex++) {
            if (CSB.d.hero[chIndex].fingerPrint === (bonesRecord[0] & 0xffff)) break;
          }
          
          if (chIndex < CSB.d.NumCharacter) {
            if (CSB.d.hero[chIndex].HP() !== 0) break;
            
            var DB10A2 = CSB.GetRecordAddressDB10(objD4);
            CSB.RemoveObjectFromRoom(objD4, bonesX, bonesY, null);
            CSB.DeleteDBEntry(DB10A2);
            
            pTimer.Time(pTimer.Time() + 1);
            ViState--;
            pTimer.packedState(ViState);
            pTimer.packedPos(chIndex);
            gameTimers.SetTimer(pTimer);
            break;
          } else {
            var character = {};
            if (!character.GetFromWings(bonesRecord[0] & 0xffff, false)) break;
            if (character.HP() > 0) break;
            
            character.HP(character.MaxHP() / 2);
            character.SaveToWings();
            
            var DB10A2_2 = CSB.GetRecordAddressDB10(objD4);
            CSB.RemoveObjectFromRoom(objD4, bonesX, bonesY, null);
            CSB.DeleteDBEntry(DB10A2_2);
            break;
          }
        } else {
          var DB10A2_3 = CSB.GetRecordAddressDB10(objD4);
          chIndex = DB10A2_3.value();
          
          if (chIndex < CSB.d.NumCharacter) {
            if (CSB.d.hero[chIndex].HP() !== 0) break;
            
            CSB.RemoveObjectFromRoom(objD4, bonesX, bonesY, null);
            CSB.DeleteDBEntry(DB10A2_3);
            
            pTimer.Time(pTimer.Time() + 1);
            ViState--;
            pTimer.packedState(ViState);
            pTimer.packedPos(chIndex);
            gameTimers.SetTimer(pTimer);
            break;
          }
        }
      }
      break;
    
    case 0:
      CSB.BringCharacterToLife(pTimer.packedPos());
      break;
  }
}

// TAG0114d0
function SetWatchdogTimer() {
  var LOCALa = new CSB.TIMER();
  CSB.d.WatchdogTime = CSB.d.Time + 300;
  LOCALa.Function(CSB.TT.TT_53);
  LOCALa.Time(CSB.d.WatchdogTime);
  LOCALa.Level(0);
  gameTimers.SetTimer(LOCALa);
}

// TAG0114fa
function ProcessLightLevelTimer(pTimer) {
  var timer = new CSB.TIMER();
  var oldNumberOfSteps = pTimer.timerWord6();
  
  if (oldNumberOfSteps === 0) return;
  
  var negativeChange = oldNumberOfSteps < 0;
  if (negativeChange) {
    oldNumberOfSteps = -oldNumberOfSteps;
  }
  
  var newNumberOfSteps = oldNumberOfSteps - 1;
  var changeInBrightness = CSB.d.Word1074[oldNumberOfSteps] - CSB.d.Word1074[newNumberOfSteps];
  
  if (negativeChange) {
    changeInBrightness = -changeInBrightness;
    newNumberOfSteps = -newNumberOfSteps;
  }
  
  CSB.d.Brightness = CSB.d.Brightness + changeInBrightness;
  
  if (newNumberOfSteps !== 0) {
    timer.Function(CSB.TT.TT_LIGHT);
    timer.timerWord6(newNumberOfSteps);
    timer.Time(CSB.d.Time + 4);
    timer.Level(CSB.d.partyLevel);
    timer.timerUByte5(0);
    gameTimers.SetTimer(timer);
  }
}

CSB.ProcessTimer60and61 = ProcessTimer60and61;
CSB.EnableCharacterAction = EnableCharacterAction;
CSB.TAG011366 = TAG011366;
CSB.get_default_charges = get_default_charges;
CSB.ProcessTT_ViAltar = ProcessTT_ViAltar;
CSB.SetWatchdogTimer = SetWatchdogTimer;
CSB.ProcessLightLevelTimer = ProcessLightLevelTimer;

// ========================================
// Throw Missile Function
// ========================================

function ThrowMissile(missileType, launchLocation, direction, objectLocation, range, damage, decayRate) {
  var objectToThrow = new CSB.RN();
  objectToThrow = CSB.RN.RNeof;
  var objType;
  var oldLevel;
  
  if (!launchLocation.IsValid()) return;
  
  switch (missileType & 0xffff) {
    case CSB.RN.RNFireball:
    case CSB.RN.RNPoison:
    case CSB.RN.RNLightning:
    case CSB.RN.RNDispellMissile:
    case CSB.RN.RNZoSpell:
    case CSB.RN.RNPoisonBolt:
    case CSB.RN.RNPoisonCloud:
    case CSB.RN.RNMonsterDeath:
      objectToThrow.CreateSpell(missileType & 0x7f);
      break;
    case 0:
      if (!objectLocation.IsValid()) return;
      for (objectToThrow = CSB.FindFirstObject(objectLocation);
           !objectToThrow.IsRNeof();
           objectToThrow = CSB.GetDBRecordLink(objectToThrow)) {
        objType = objectToThrow.dbType();
        if (objType > CSB.db.dbMONSTER && objType <= CSB.db.dbMISC) {
          if (objectLocation.p === objectToThrow.pos()) break;
        }
      }
      if (objectToThrow.IsRNeof()) return;
      oldLevel = CSB.d.LoadedLevel;
      CSB.RemoveObjectFromRoom(objectToThrow, objectLocation);
      break;
  }
  
  if (objectToThrow.IsRNeof()) return;
  oldLevel = CSB.d.LoadedLevel;
  CSB.LoadLevel(launchLocation.l);
  
  CSB.LaunchMissile(
    objectToThrow,
    launchLocation.x,
    launchLocation.y,
    launchLocation.p,
    direction,
    range,
    damage,
    decayRate,
    false
  );
  
  CSB.LoadLevel(oldLevel);
}

CSB.ThrowMissile = ThrowMissile;

// ========================================
// Timer Debug and Trace Functions
// ========================================

function TraceCellflags(x, y, msg) {
  if (!CSB.TimerTraceActive) return;
  console.log(msg + " in " + x + "," + y + " - new value = " + CSB.d.LevelCellFlags[x][y]);
}

function TraceTimer(pTimer, index, msg) {
  if (!CSB.TimerTraceActive) return;
  var Msg = "              ";
  var len = msg.length;
  if (len > 14) len = 14;
  Msg = msg.substring(0, len) + Msg.substring(len);
  
  console.log(
    CSB.d.Time +
    " timer " + Msg + " " + index + " " +
    pTimer.Level() + " " +
    "DLY=" + (pTimer.Time() - CSB.d.Time) + " " +
    pTimer.Function() + " " +
    pTimer.m_timerUByte5 + " " +
    pTimer.m_timerUByte6 + " " +
    pTimer.m_timerUByte7 + " " +
    pTimer.m_timerUByte8 + " " +
    pTimer.m_timerUByte9 + " " +
    pTimer.m_timerSequence + " " +
    CSB.d.RandomNumber
  );
  
  switch (pTimer.Function()) {
    case 6:
      console.log(
        " " + action(CSB.timerTypeModifier[pTimer.m_timerUByte9]) +
        "  0x" + pTimer.m_timerUByte8.toString(16) + " in DB at " +
        pTimer.Level() + "," +
        pTimer.m_timerUByte6 + "," +
        pTimer.m_timerUByte7
      );
      break;
    case CSB.TT.TT_FALSEWALL:
      console.log(
        " " + action(CSB.timerTypeModifier[pTimer.m_timerUByte9]) +
        " CELLFLAG 0x04 at " +
        pTimer.m_timerUByte6 + "," +
        pTimer.m_timerUByte7
      );
      break;
    case 8:
      console.log(
        " " + action(CSB.timerTypeModifier[pTimer.m_timerUByte9]) +
        " CELLFLAG 0x08 at " +
        pTimer.m_timerUByte6 + "," +
        pTimer.m_timerUByte7
      );
      break;
  }
}

function action(act) {
  if (act === 0) return "Set   ";
  if (act === 1) return "Clear ";
  if (act === 2) return "Toggle";
  return "??????";
}

CSB.TraceCellflags = TraceCellflags;
CSB.TraceTimer = TraceTimer;

// ========================================
// Additional Timer Helper Functions
// ========================================

function Larger(a, b) {
  return (a > b) ? a : b;
}

function Smaller(a, b) {
  return (a < b) ? a : b;
}

CSB.Larger = Larger;
CSB.Smaller = Smaller;

// ========================================
// Timer Initialization and Global Setup
// ========================================

function InitializeTimerGlobals() {
  if (!CSB.timerTypeModifier) {
    CSB.timerTypeModifier = [0, 1, 2, 3];
  }
  
  if (!CSB.TimerTraceActive) {
    CSB.TimerTraceActive = false;
  }
  
  if (!missileFilterTimer) {
    missileFilterTimer = new TIMER();
  }
  
  if (!missileFilterObject) {
    missileFilterObject = null;
  }
}

InitializeTimerGlobals();

// ========================================
// Enlarge Timer Queue Function
// ========================================

function EnlargeTimerQueue(numEnt) {
  gameTimers.Allocate(numEnt);
}

CSB.EnlargeTimerQueue = EnlargeTimerQueue;

// ========================================
// Timer Type Modifiers and Constants
// ========================================

if (!CSB.tmrAct) {
  CSB.tmrAct = {
    tmrAct_SET: 0,
    tmrAct_CLEAR: 1,
    tmrAct_TOGGLE: 2,
    tmrAct_NOCHANGE: 3
  };
}

if (!CSB.PORTRAIT) {
  CSB.PORTRAIT = {
    PORTRAIT_ResponseNone: 0,
    PORTRAIT_ResponseClear: 1,
    PORTRAIT_ResponseSet: 2,
    PORTRAIT_ResponseToggle: 3,
    PORTRAIT_InActive: 1,
    PORTRAIT_HidePortrait: 2,
    PORTRAIT_HideGraphic: 4,
    PORTRAIT_ActiveResponse: 0,
    PORTRAIT_PortraitResponse: 2,
    PORTRAIT_GraphicResponse: 4
  };
}

// ========================================
// Timer Processing Entry Points
// ========================================

// Main function to process a single timer event
function ProcessTimerEvent() {
  var timer = new TIMER();
  var index = [0];
  
  if (!gameTimers.CheckForTimerEvent()) {
    return false;
  }
  
  gameTimers.GetNextTimerEntry(timer, index);
  
  var timerFunc = timer.Function();
  
  if (timerFunc >= CSB.TT.TT_FIRST_MONSTER_AI && timerFunc <= CSB.TT.TT_LAST_MONSTER_AI) {
    if (typeof CSB.ProcessTimers29to41 === 'function') {
      CSB.ProcessTimers29to41(
        timer.timerUByte6(),
        timer.timerUByte7(),
        timerFunc,
        timer.timerUByte8()
      );
    } else {
      console.warn('ProcessTimers29to41 not available');
    }
    CSB.LoadLevel(CSB.d.partyLevel);
    return true;
  }
  
  switch (timerFunc) {
    case CSB.TT.TT_Missile0:
    case CSB.TT.TT_Missile:
      MissileTimer(timer);
      break;
    case CSB.TT.TT_1:
      ProcessTT_1(timer);
      break;
    case CSB.TT.TT_FALSEWALL:
      ProcessTT_FALSEWALL(timer, index[0]);
      break;
    case CSB.TT.TT_BASH_DOOR:
      ProcessTT_BASH_DOOR(timer);
      break;
    case CSB.TT.TT_DOOR:
      ProcessTT_DOOR(timer);
      break;
    case CSB.TT.TT_PITROOM:
      ProcessTT_PITROOM(timer);
      break;
    case CSB.TT.TT_TELEPORTER:
      ProcessTT_TELEPORTER(timer);
      break;
    case CSB.TT.TT_DESSAGE:
    case CSB.TT.TT_ParameterMessage:
    case CSB.TT.TT_OPENROOM:
      ProcessTT_OPENROOM(timer, index[0]);
      break;
    case CSB.TT.TT_STONEROOM:
      ProcessTT_STONEROOM(timer, index[0]);
      break;
    case CSB.TT.TT_11:
      ProcessTT_11(timer);
      break;
    case CSB.TT.TT_12:
      TAG011366(timer.timerUByte5());
      break;
    case CSB.TT.TT_ViAltar:
      ProcessTT_ViAltar(timer);
      break;
    case CSB.TT.TT_60:
    case CSB.TT.TT_61:
      ProcessTimer60and61(timer);
      break;
    case CSB.TT.TT_ReactivateGenerator:
      ProcessTT_ReactivateGenerator(timer);
      break;
    case CSB.TT.TT_20:
      ProcessTT_20(timer);
      break;
    case CSB.TT.TT_24:
      ProcessTT_24(timer);
      break;
    case CSB.TT.TT_25:
      ProcessTT_25(timer);
      break;
    case CSB.TT.TT_53:
      ProcessTT_53(timer);
      break;
    case CSB.TT.TT_LIGHT:
      CSB.LoadLevel(CSB.d.partyLevel);
      ProcessLightLevelTimer(timer);
      CSB.SelectPaletteForLightLevel();
      break;
    case CSB.TT.TT_71:
      ProcessTT_71(timer);
      break;
    case CSB.TT.TT_72:
      ProcessTT_72(timer);
      break;
    case CSB.TT.TT_73:
      ProcessTT_73(timer);
      break;
    case CSB.TT.TT_74:
      ProcessTT_74(timer);
      break;
    case CSB.TT.TT_75:
      ProcessTT_75(timer);
      break;
    case CSB.TT.TT_77:
      ProcessTT_77(timer);
      break;
    case CSB.TT.TT_78:
      ProcessTT_78(timer);
      break;
    case CSB.TT.TT_79:
      ProcessTT_79(timer);
      break;
    case CSB.TT.TT_22:
      ProcessTT_22(timer);
      break;
    default:
      console.log("Unknown timer type: " + timer.Function());
      break;
  }
  
  CSB.LoadLevel(CSB.d.partyLevel);
  return true;
}

CSB.ProcessTimerEvent = ProcessTimerEvent;

// ========================================
// Additional Timer Type Handlers
// ========================================

function ProcessTT_11(pTimer) {
  // Timer type 11 - Free object (from CSBCode.cpp:6452)
  var cP3 = pTimer.timerObj8();
  var pwA3 = CSB.GetCommonAddress(cP3);
  pwA3[0] = -1;
}

function ProcessTT_20(pTimer) {
  // Timer type 20 - to be implemented
  // Need to check CSBCode.cpp for implementation
}

function ProcessTT_24(pTimer) {
  // Timer type 24 - cloud processing (similar to TT_25)
  // This appears to be another cloud type timer
}

function ProcessTT_53(pTimer) {
  // Watchdog timer
  SetWatchdogTimer();
}

function ProcessTT_71(pTimer) {
  // Timer type 71 - Invisible decrement
  CSB.d.Invisible--;
}

function ProcessTT_72(pTimer) {
  // Timer type 72 - Shield strength decrease
  var pcA0 = CSB.d.hero[pTimer.timerUByte5()];
  var oldShieldLevel = Math.floor(pcA0.shieldStrength / 50);
  pcA0.shieldStrength = pcA0.shieldStrength - pTimer.timerUWord6();
  var newShieldLevel = Math.floor(pcA0.shieldStrength / 50);
  pcA0.charFlags |= CSB.CHARFLAG.CHARFLAG_portraitChanged;
  CSB.DrawCharacterState(pTimer.timerUByte5());
}

function ProcessTT_73(pTimer) {
  // Timer type 73 - See thru walls decrement
  CSB.d.SeeThruWalls--;
}

function ProcessTT_74(pTimer) {
  // Timer type 74 - Party shield decrease
  CSB.d.PartyShield = CSB.d.PartyShield - pTimer.timerWord6();
  CSB.MarkAllPortraitsChanged();
}

function ProcessTT_75(pTimer) {
  // Timer type 75 - Poison count decrease
  var param = pTimer.timerUByte5();
  var pcA0 = CSB.d.hero[param];
  pcA0.poisonCount--;
  CSB.PoisonCharacter(param, pTimer.timerWord6());
}

function ProcessTT_77(pTimer) {
  // Timer type 77 - Spell shield decrease
  CSB.d.SpellShield = CSB.d.SpellShield - pTimer.timerWord6();
  CSB.MarkAllPortraitsChanged();
}

function ProcessTT_78(pTimer) {
  // Timer type 78 - Fire shield decrease
  CSB.d.FireShield = CSB.d.FireShield - pTimer.timerWord6();
  CSB.MarkAllPortraitsChanged();
}

function ProcessTT_79(pTimer) {
  // Timer type 79 - Magic footprints active decrement
  CSB.d.MagicFootprintsActive--;
}

function ProcessTT_22(pTimer) {
  // Timer type 22 - NOP'd out function
  // Created when a game is restarted from saved game
  // Original function TAG00dcf2 was NOP'ed out
}

CSB.ProcessTT_11 = ProcessTT_11;
CSB.ProcessTT_20 = ProcessTT_20;
CSB.ProcessTT_24 = ProcessTT_24;
CSB.ProcessTT_53 = ProcessTT_53;
CSB.ProcessTT_71 = ProcessTT_71;
CSB.ProcessTT_72 = ProcessTT_72;
CSB.ProcessTT_73 = ProcessTT_73;
CSB.ProcessTT_74 = ProcessTT_74;
CSB.ProcessTT_75 = ProcessTT_75;
CSB.ProcessTT_77 = ProcessTT_77;
CSB.ProcessTT_78 = ProcessTT_78;
CSB.ProcessTT_79 = ProcessTT_79;
CSB.ProcessTT_22 = ProcessTT_22;

// ========================================
// Timer Queue Management
// ========================================

function DeleteAllTimers() {
  var timerSearch = new TIMER_SEARCH();
  while (timerSearch.FindNextTimer()) {
    timerSearch.DeleteTimer();
  }
}

CSB.DeleteAllTimers = DeleteAllTimers;

// ========================================
// Timer Information Functions
// ========================================

function GetTimerCount() {
  return gameTimers.NumTimer();
}

function GetMaxTimerCount() {
  return gameTimers.MaxTimer;
}

CSB.GetTimerCount = GetTimerCount;
CSB.GetMaxTimerCount = GetMaxTimerCount;

// ========================================
// Timer Validation and Cleanup
// ========================================

function ValidateTimers() {
  return gameTimers.CheckTimers();
}

CSB.ValidateTimers = ValidateTimers;

// ========================================
// Timer Export to CSB Namespace
// ========================================

CSB.missileFilterObject = function() {
  return missileFilterObject;
};

CSB.missileFilterObject = function(v) {
  missileFilterObject = v;
};

CSB.missileFilterTimer = function() {
  return missileFilterTimer;
};

CSB.missileFilterTimer = function(v) {
  missileFilterTimer = v;
};

// ========================================
// Timer Utility Functions
// ========================================

function CreateTimerEntry(functionType, level, x, y, time) {
  var timer = new TIMER();
  timer.Function(functionType);
  timer.Level(level);
  timer.Time(time || CSB.d.Time);
  timer.timerUByte6(x & 0xff);
  timer.timerUByte7(y & 0xff);
  return timer;
}

function CreateAndSetTimer(functionType, level, x, y, time) {
  var timer = CreateTimerEntry(functionType, level, x, y, time);
  return gameTimers.SetTimer(timer);
}

function CreateMissileTimer(missile, mapX, mapY, range, damage) {
  var timer = new TIMER();
  timer.Function(CSB.TT.TT_Missile0);
  timer.timerObj6(missile);
  timer.timerWord8((mapX & 0x1f) | ((mapY & 0x1f) << 5));
  timer.Time(CSB.d.Time);
  timer.Level(CSB.d.LoadedLevel);
  return gameTimers.SetTimer(timer);
}

function CreateCloudTimer(cloud, mapX, mapY) {
  var timer = new TIMER();
  timer.Function(CSB.TT.TT_25);
  timer.timerObj8(cloud);
  timer.timerUByte6(mapX);
  timer.timerUByte7(mapY);
  timer.Time(CSB.d.Time);
  timer.Level(CSB.d.LoadedLevel);
  return gameTimers.SetTimer(timer);
}

CSB.CreateTimerEntry = CreateTimerEntry;
CSB.CreateAndSetTimer = CreateAndSetTimer;
CSB.CreateMissileTimer = CreateMissileTimer;
CSB.CreateCloudTimer = CreateCloudTimer;

// ========================================
// Timer Query Functions
// ========================================

function FindTimerAt(x, y, functionType) {
  var timerSearch = new TIMER_SEARCH();
  while (timerSearch.FindNextTimer()) {
    var timer = timerSearch.TimerAddr();
    if (timer.Function() === functionType) {
      if (timer.timerUByte6() === x && timer.timerUByte7() === y) {
        return timer;
      }
    }
  }
  return null;
}

function FindTimersByType(functionType) {
  var timers = [];
  var timerSearch = new TIMER_SEARCH();
  while (timerSearch.FindNextTimer()) {
    var timer = timerSearch.TimerAddr();
    if (timer.Function() === functionType) {
      timers.push(timer);
    }
  }
  return timers;
}

function DeleteTimerAt(x, y, functionType) {
  var timerSearch = new TIMER_SEARCH();
  while (timerSearch.FindNextTimer()) {
    var timer = timerSearch.TimerAddr();
    if (timer.Function() === functionType) {
      if (timer.timerUByte6() === x && timer.timerUByte7() === y) {
        timerSearch.DeleteTimer();
        return true;
      }
    }
  }
  return false;
}

CSB.FindTimerAt = FindTimerAt;
CSB.FindTimersByType = FindTimersByType;
CSB.DeleteTimerAt = DeleteTimerAt;
