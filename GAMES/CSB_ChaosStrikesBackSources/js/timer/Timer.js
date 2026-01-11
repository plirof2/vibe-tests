// Timer.js - Timer Management System
// Converted from Timer.cpp (~2000 lines)
// TIMER class, GameTimers queue, TIMER_SEARCH
// ES5 Conversion Complete

var CSB = CSB || {};

// Timer type modifiers
var timerTypeModifier = [0, 1, 2, 3];
var deleteDuplicateTimers = 0;

// ========================================
// TIMER Class
// ========================================

function TIMER() {
  this.m_time = 0;
  this.m_level = 0;
  this.m_timerFunction = 0;
  this.m_timerUByte5 = 0;
  this.m_timerUByte6 = 0;
  this.m_timerUByte7 = 0;
  this.m_timerUByte8 = 0;
  this.m_timerUByte9 = 0;
  this.m_timerSequence = 0;
  this.unused13 = [0, 0, 0];
}

TIMER.prototype.Time = function(val) {
  if (val !== undefined) {
    this.m_time = (this.m_time & 0xff000000) | (val & 0xffffff);
  }
  return this.m_time & 0xffffff;
};

TIMER.prototype.Level = function(val) {
  if (val !== undefined) {
    this.m_level = val;
  }
  return this.m_level;
};

TIMER.prototype.Function = function(val) {
  if (val !== undefined) {
    this.m_timerFunction = val;
  }
  return this.m_timerFunction;
};

TIMER.prototype.timerUByte5 = function(val) {
  if (val !== undefined) {
    this.m_timerUByte5 = val;
  }
  return this.m_timerUByte5;
};

TIMER.prototype.timerUByte6 = function(val) {
  if (val !== undefined) {
    this.m_timerUByte6 = val;
  }
  return this.m_timerUByte6;
};

TIMER.prototype.timerUByte7 = function(val) {
  if (val !== undefined) {
    this.m_timerUByte7 = val;
  }
  return this.m_timerUByte7;
};

TIMER.prototype.timerUByte8 = function(val) {
  if (val !== undefined) {
    this.m_timerUByte8 = val;
  }
  return this.m_timerUByte8;
};

TIMER.prototype.timerUByte9 = function(val) {
  if (val !== undefined) {
    this.m_timerUByte9 = val;
  }
  return this.m_timerUByte9;
};

TIMER.prototype.TimerSequence = function() {
  return this.m_timerSequence;
};

TIMER.prototype.timerWord6 = function() {
  return (this.m_timerUByte8 << 8) | this.m_timerUByte6;
};

TIMER.prototype.timerWord8 = function() {
  return (this.m_timerUByte9 << 8) | this.m_timerUByte8;
};

TIMER.prototype.packedPos = function(val) {
  if (val !== undefined) {
    this.m_timerUByte6 = val & 0xff;
    this.m_timerUByte7 = (val >> 8) & 0xff;
  }
  return (this.m_timerUByte7 << 8) | this.m_timerUByte6;
};

TIMER.prototype.packedState = function(val) {
  if (val !== undefined) {
    this.m_timerUByte9 = val;
  }
  return this.m_timerUByte9;
};

TIMER.prototype.swapTimerWord6 = function() {
  var val = this.timerWord6();
  this.m_timerUByte6 = (val >> 8) & 0xff;
  this.m_timerUByte8 = val & 0xff;
};

TIMER.prototype.swapTimerWord8 = function() {
  var val = this.timerWord8();
  this.m_timerUByte8 = (val >> 8) & 0xff;
  this.m_timerUByte9 = val & 0xff;
};

TIMER.prototype.swapTimerSequence = function() {
  this.m_timerSequence = ((this.m_timerSequence & 0xff) << 8) | ((this.m_timerSequence >> 8) & 0xff);
};

TIMER.prototype.clone = function() {
  var copy = new TIMER();
  copy.m_time = this.m_time;
  copy.m_level = this.m_level;
  copy.m_timerFunction = this.m_timerFunction;
  copy.m_timerUByte5 = this.m_timerUByte5;
  copy.m_timerUByte6 = this.m_timerUByte6;
  copy.m_timerUByte7 = this.m_timerUByte7;
  copy.m_timerUByte8 = this.m_timerUByte8;
  copy.m_timerUByte9 = this.m_timerUByte9;
  copy.m_timerSequence = this.m_timerSequence;
  copy.unused13 = [];
  for (var i = 0; i < this.unused13.length; i++) {
    copy.unused13[i] = this.unused13[i];
  }
  return copy;
};

TIMER.prototype.lessThan = function(other) {
  if (this.Time() < other.Time()) return true;
  if (this.Time() > other.Time()) return false;

  if (this.Function() === 63) {
    if (other.Function() !== 63) return true;
    if (this.m_timerUByte5 < other.m_timerUByte5) return true;
    if (this.m_timerUByte5 > other.m_timerUByte5) return false;
    if (this.m_timerSequence < other.m_timerSequence) return true;
    if (this.m_timerSequence > other.m_timerSequence) return false;
    return this <= other;
  } else {
    if (other.Function() === 63) return false;
  }

  if (this.Function() > other.Function()) return true;
  if (this.Function() < other.Function()) return false;
  if (this.m_timerUByte5 > other.m_timerUByte5) return true;
  if (this.m_timerUByte5 < other.m_timerUByte5) return false;
  if (this.m_timerSequence < other.m_timerSequence) return true;
  if (this.m_timerSequence > other.m_timerSequence) return false;
  return this <= other;
};

// ========================================
// GameTimers Class
// ========================================

function GameTimers() {
  this.m_timerQueue = null;
  this.m_searchList = null;
  this.m_timers = null;
  this.m_maxTimers = 0;
  this.m_numTimer = 0;
  this.m_firstAvailTimer = 0;
  this.m_searchActive = false;
  this.m_timerSequence = 0;
}

GameTimers.prototype.Allocate = function(numEnt) {
  if (this.m_maxTimers >= numEnt) return;

  if (!this.m_timers) {
    this.m_timers = [];
  }

  for (var i = this.m_maxTimers; i < numEnt; i++) {
    this.m_timers[i] = new TIMER();
    this.m_timers[i].Function(0);
  }

  this.m_timerQueue = new Uint16Array(numEnt);
  this.m_searchList = new Uint16Array(numEnt);

  this.m_maxTimers = numEnt;
};

GameTimers.prototype.Cleanup = function() {
  this.m_timerQueue = null;
  this.m_searchList = null;
  this.m_timers = null;
  this.m_maxTimers = 0;
  this.m_numTimer = 0;
  this.m_firstAvailTimer = 0;
  this.m_timerSequence = 0;
};

GameTimers.prototype.pTimer = function(hTimer) {
  if (hTimer === 0xffff) {
    if (CSB.missileFilterObject === null || CSB.missileFilterObject.dbNum === undefined || CSB.missileFilterObject.idx === undefined) {
      if (typeof CSB.die === 'function') {
        CSB.die(0x5c5c, 'Timer');
      }
    }
    return CSB.missileFilterTimer;
  } else {
    return this.m_timers[hTimer];
  }
};

GameTimers.prototype.InitializeTimers = function() {
  this.Allocate(this.m_maxTimers > 0 ? this.m_maxTimers : 100);

  // Initialize timers - set watchdog when in running state (2) or unknown state
  if (CSB.d) {
    for (var i = 0; i < this.m_maxTimers; i++) {
      this.m_timers[i].Function(0); // TT_EMPTY
    }
    this.Clear();
    // Set watchdog timer (always set during operation)
    this.SetWatchdogTimer();
  } else {
    console.warn('InitializeTimers: CSB.d not available, skipping watchdog setup');
  }
};

GameTimers.prototype.Clear = function() {
  this.m_numTimer = 0;
  this.m_firstAvailTimer = 0;
};

GameTimers.prototype.SetWatchdogTimer = function() {
  var timer = new TIMER();
  timer.Function(53);
  // Use larger timeout (500) for more margin during initialization
  var watchdogTime = CSB.d.Time + 500;
  timer.Time(watchdogTime);
  timer.Level(0);
  this.SetTimer(timer);
  CSB.d.WatchdogTime = watchdogTime;
  console.log('SetWatchdogTimer: Time=' + CSB.d.Time + ', WatchdogTime=' + watchdogTime);
};

GameTimers.prototype.FindTimerPosition = function(hTimer) {
  for (var i = 0; i < this.m_maxTimers; i++) {
    if (this.m_timerQueue[i] === hTimer) return i;
  }
  return 0;
};

GameTimers.prototype.AdjustTimerQueue = function(timerQueueIndex) {
  var numTimer = this.m_numTimer;
  if (numTimer === 1) return;

  var entry = this.m_timerQueue[timerQueueIndex];
  var newEntry = this.m_timers[entry];
  var idx = timerQueueIndex;
  var madeSwap = false;

  while (idx !== 0) {
    var mid = Math.floor((idx - 1) / 2);
    var midEntry = this.m_timerQueue[mid];
    var midTimer = this.m_timers[midEntry];

    if (!newEntry.lessThan(midTimer)) break;

    this.m_timerQueue[idx] = this.m_timerQueue[mid];
    idx = mid;
    madeSwap = true;
  }

  if (!madeSwap) {
    var maxIdx = Math.floor((numTimer - 2) / 2);
    while (idx <= maxIdx) {
      var child = 2 * idx + 1;
      var nextChild = child + 1;

      if (nextChild < this.m_numTimer) {
        if (this.m_timers[this.m_timerQueue[nextChild]].lessThan(this.m_timers[this.m_timerQueue[child]])) {
          child++;
        }
      }

      if (!this.m_timers[this.m_timerQueue[child]].lessThan(newEntry)) break;

      this.m_timerQueue[idx] = this.m_timerQueue[child];
      idx = child;
    }
  }

  this.m_timerQueue[idx] = entry;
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
  tag = tag || 'Delete';
  
  if (typeof CSB.ASSERT === 'function') {
    CSB.ASSERT(this.CheckTimers(), 'TimerCheck');
  }

  this.m_timers[hTimer].Function(0); // TT_EMPTY

  if (hTimer < this.m_firstAvailTimer) {
    this.m_firstAvailTimer = hTimer;
  }

  this.m_numTimer--;

  if (this.m_numTimer !== 0) {
    var qPos = this.FindTimerPosition(hTimer);
    if (qPos !== this.m_numTimer) {
      this.m_timerQueue[qPos] = this.m_timerQueue[this.m_numTimer];
      this.AdjustTimerQueue(qPos);
    }
  }

  if (typeof CSB.ASSERT === 'function') {
    CSB.ASSERT(this.CheckTimers(), 'TimerCheck');
  }
};

GameTimers.prototype.SetTimer = function(pNewTimer) {
  if (typeof CSB.ASSERT === 'function') {
    CSB.ASSERT(this.CheckTimers(), 'TimerCheck');
  }

  if (this.m_numTimer >= this.m_maxTimers - 5) {
    if (this.m_maxTimers >= 5000) {
      if (typeof CSB.die === 'function') {
        CSB.die(45, 'No empty Timer entries');
      }
    }
    this.m_firstAvailTimer = this.m_maxTimers;
    this.Allocate(Math.floor((this.m_maxTimers + 10) * 5 / 4));
  }

  var hTimer = this.m_firstAvailTimer;
  if (typeof CSB.ASSERT === 'function') {
    CSB.ASSERT(hTimer < this.m_maxTimers, 'maxTimer');
  }

  var newTimer = this.m_timers[hTimer];
  for (var key in pNewTimer) {
    if (newTimer.hasOwnProperty(key)) {
      newTimer[key] = pNewTimer[key];
    }
  }

  newTimer.m_timerSequence = this.m_timerSequence++;

  do {
    this.m_firstAvailTimer++;
    if (this.m_firstAvailTimer === this.m_maxTimers) break;
  } while (this.m_timers[this.m_firstAvailTimer].Function() !== 0); // TT_EMPTY

  this.m_timerQueue[this.m_numTimer] = hTimer;
  this.m_numTimer++;
  this.AdjustTimerQueue(this.m_numTimer - 1);

  if (typeof CSB.ASSERT === 'function') {
    CSB.ASSERT(this.CheckTimers(), 'TimerCheck');
  }

  return hTimer;
};

GameTimers.prototype.CreateSearchList = function() {
  if (this.m_searchActive) {
    if (typeof CSB.die === 'function') {
      CSB.die(0xccb7, 'Recursive timer search');
    }
  }
  this.m_searchActive = true;
  this.m_searchList.set(this.m_timerQueue.subarray(0, this.m_numTimer));
  return this.m_numTimer;
};

GameTimers.prototype.GetNextTimerEntry = function(pTimer, index) {
  var idx = this.m_timerQueue[0];
  var timer = this.m_timers[idx];
  for (var key in timer) {
    if (pTimer.hasOwnProperty(key)) {
      pTimer[key] = timer[key];
    }
  }
  index.value = idx;
  this.DeleteTimer(idx, 'Process');
};

GameTimers.prototype.CheckForTimerEvent = function() {
  if (this.m_numTimer === 0) return false;

  var idx = this.m_timerQueue[0];
  var timer = this.m_timers[idx];

  return timer.Time() <= CSB.d.Time;
};

GameTimers.prototype.AdjustTimerPriority = function(hTimer) {
  this.AdjustTimerQueue(this.FindTimerPosition(hTimer));
};

GameTimers.prototype.NumTimer = function() {
  return this.m_numTimer;
};

GameTimers.prototype.MaxTimer = function() {
  return this.m_maxTimers;
};

GameTimers.prototype.TimerQueue = function() {
  return this.m_timerQueue;
};

GameTimers.prototype.Timers = function() {
  return this.m_timers;
};

GameTimers.prototype.ConvertToSequencedTimers = function() {
  for (var i = this.m_maxTimers - 1; i >= 0; i--) {
    var oldData = {
      time: this.m_timers[i].m_time,
      level: this.m_timers[i].m_level,
      timerFunction: this.m_timers[i].m_timerFunction,
      uByte5: this.m_timers[i].m_timerUByte5,
      uByte6: this.m_timers[i].m_timerUByte6,
      uByte7: this.m_timers[i].m_timerUByte7,
      uByte8: this.m_timers[i].m_timerUByte8,
      uByte9: this.m_timers[i].m_timerUByte9
    };

    this.m_timers[i] = new TIMER();
    this.m_timers[i].m_time = oldData.time;
    this.m_timers[i].m_level = oldData.level;
    this.m_timers[i].m_timerFunction = oldData.timerFunction;
    this.m_timers[i].m_timerUByte5 = oldData.uByte5;
    this.m_timers[i].m_timerUByte6 = oldData.uByte6;
    this.m_timers[i].m_timerUByte7 = oldData.uByte7;
    this.m_timers[i].m_timerUByte8 = oldData.uByte8;
    this.m_timers[i].m_timerUByte9 = oldData.uByte9;
    this.m_timers[i].m_timerSequence = 0;
  }
};

GameTimers.prototype.ConvertToExtendedTimers = function() {
  for (var i = this.m_maxTimers - 1; i >= 0; i--) {
    var time = this.m_timers[i].m_time;
    this.m_timers[i].Time(time & 0xffffff00);
    this.m_timers[i].Level(time & 0xff);
    this.m_timers[i].unused13 = [0, 0, 0];
  }
};

// ========================================
// TIMER_SEARCH Class
// ========================================

function TIMER_SEARCH() {
  this.m_index = -1;
  this.m_numEntry = 0;
}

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
  if (this.m_index < 0) return 0xffff;
  return this.m_searchList[this.m_index];
};

TIMER_SEARCH.prototype.TimerAddr = function() {
  return gameTimers.pTimer(this.TimerHandle());
};

TIMER_SEARCH.prototype.FindQPos = function() {
  if (gameTimers.m_searchList[this.m_index] === gameTimers.m_timerQueue[this.m_index]) {
    return this.m_index;
  } else {
    return gameTimers.FindTimerPosition(this.TimerHandle());
  }
};

TIMER_SEARCH.prototype.AdjustTimerPriority = function() {
  gameTimers.AdjustTimerQueue(this.FindQPos());
};

TIMER_SEARCH.prototype.DeleteTimer = function() {
  gameTimers.DeleteTimer(this.TimerHandle());
};

// Global instance
var missileFilterObject = null;
var missileFilterTimer = new TIMER();

var gameTimers = new GameTimers();

// ========================================
// Timer Init - Initialize game timers
// ========================================

function TimerInit() {
  console.log('TimerInit: Initialize game timers');
  // Initialize game timers with default allocation
  if (CSB.gameTimers) {
    CSB.gameTimers.InitializeTimers();
  }
}

// ========================================
// Timer Init - Initialize game timers
// ========================================

function TimerInit() {
  console.log('TimerInit: Initialize game timers');
  // Initialize game timers with default allocation
  if (CSB.gameTimers) {
    CSB.gameTimers.InitializeTimers();
  }
}

// Export to CSB namespace
CSB.TIMER = TIMER;
CSB.GameTimers = GameTimers;
CSB.TIMER_SEARCH = TIMER_SEARCH;
CSB.gameTimers = gameTimers;
CSB.missileFilterObject = missileFilterObject;
CSB.missileFilterTimer = missileFilterTimer;
CSB.timerTypeModifier = timerTypeModifier;
CSB.deleteDuplicateTimers = deleteDuplicateTimers;
CSB.TT_EMPTY = 0;
CSB.TimerInit = TimerInit;
CSB.TimerInit = TimerInit;
