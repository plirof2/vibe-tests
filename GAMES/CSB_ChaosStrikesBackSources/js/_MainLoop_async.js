// Main Game Loop - Async version using requestAnimationFrame
// This replaces the blocking while-loop in original _MainLoop

var CSB = CSB || {};

var _MainLoop_running = false;
var _MainLoop_D0 = 0;
var _MainLoop_D1 = 0;
var _MainLoop_pPrintEntry = null;
var _MainLoop_waitingForInput = false;

function _MainLoop_async() {
  console.log('_MainLoop_async started');
  _MainLoop_running = true;

  processFrame();
}

function processFrame() {
  if (!_MainLoop_running) {
    console.log('_MainLoop_async ended');
    return;
  }

  var D0 = _MainLoop_D0;
  var D1 = _MainLoop_D1;
  var pPrintEntry = _MainLoop_pPrintEntry;

  console.log('tag000698: Clock tick at Time=' + (CSB.d && CSB.d.Time !== undefined ? CSB.d.Time : 0));

  // Initialize Time if undefined
  if (CSB.d && CSB.d.Time === undefined) {
    console.warn('MainLoop: CSB.d.Time is undefined, initializing to 0');
    CSB.d.Time = 0;
  }

  // Set video mode
  if (videoMode !== VM_ADVENTURE) {
    if ((videoMode !== VM_INVENTORY) && (CSB.d && CSB.d.PartySleeping === 0)) {
      videoMode = VM_ADVENTURE;
      if (typeof CSB.ForceScreenDraw === 'function') {
        CSB.ForceScreenDraw();
      }
      if (typeof CSB.UI_Invalidate === 'function') {
        CSB.UI_Invalidate(true);
      }
    }
  }

  // Set scrolling speed
  if (CSB.d && CSB.d.PartySleeping === 0) {
    if (typeof CSB.scrollingText === 'object' && typeof CSB.scrollingText.SetNewSpeed === 'function') {
      CSB.scrollingText.SetNewSpeed(CSB.d.Speed, 0);
    }
    if (CSB.d && typeof CSB.speedTable === 'object' && typeof CSB.gameSpeed !== 'undefined') {
      CSB.d.Speed = CSB.speedTable[CSB.gameSpeed].vblPerTick;
    }
  }

  if (CSB.d) {
    CSB.d.vblCount = 0;
  }

  // Load new party level if needed
  if (CSB.d && CSB.d.newPartyLevel !== -1) {
    console.log('tag0006a4: Loading new party level=' + CSB.d.newPartyLevel);
    if (typeof CSB.LoadPartyLevel === 'function') {
      CSB.LoadPartyLevel(CSB.d.newPartyLevel);
    }

    if (typeof CSB.MoveObject === 'function') {
      CSB.MoveObject(CSB.RNnul, -1, 0, CSB.d.partyX, CSB.d.partyY, null, null);
    }
    CSB.d.newPartyLevel = -1;

    if (typeof CSB.DiscardAllInput === 'function') {
      CSB.DiscardAllInput();
    }
  }

  console.log('tag0006d0: Process timers');

  // Process timers
  if (typeof CSB.ProcessTimers === 'function' && CSB.ProcessTimers()) {
    // Game has been won
    if (typeof CSB.VBLDelay === 'function') {
      CSB.VBLDelay(300);
    }
    if (typeof CSB.ShowCredits === 'function') {
      CSB.ShowCredits(1);
    }
  }

  if (typeof CSB.GameIsComplete !== 'undefined' && CSB.GameIsComplete) {
    console.log('Game is complete, exiting main loop');
    _MainLoop_running = false;
    return;
  }

  // Draw viewport
  if (CSB.d) {
    console.log('MainLoop: SelectedCharacterOrdinal=' + CSB.d.SelectedCharacterOrdinal + ', PartySleeping=' + CSB.d.PartySleeping);
    if (CSB.d.SelectedCharacterOrdinal === 0 && CSB.d.PartySleeping === 0) {
      if (typeof CSB.DrawViewport === 'function') {
        CSB.DrawViewport(CSB.d.partyFacing, CSB.d.partyX, CSB.d.partyY);
      }
      if (typeof CSB.UpdateViewport === 'function') {
        CSB.UpdateViewport();
      }
    } else {
      console.log('MainLoop: Skipping DrawViewport (conditions not met)');
    }
  }

  // Handle cursor
  if (CSB.d && CSB.d.ShowCursor16572 !== 0) {
    CSB.d.ShowCursor16572 = 0;
    if (typeof CSB.STHideCursor === 'function') {
      CSB.STHideCursor(19);
    }
    if (typeof CSB.CreateObjectCursor === 'function') {
      CSB.CreateObjectCursor(CSB.d.Pointer16572);
    }
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(19);
    }
  }

  if (CSB.d && CSB.d.ShowCursor1 !== 0) {
    CSB.d.ShowCursor1 = 0;
    CSB.d.NewCursorShape = 1;
    if (typeof CSB.STHideCursor === 'function') {
      CSB.STHideCursor(20);
    }
    if (typeof CSB.STShowCursor === 'function') {
      CSB.STShowCursor(20);
    }
  }

  console.log('tag000730: Handle UI updates');

  // Wait for button flash
  if (typeof CSB.WaitForButtonFlash === 'function') {
    CSB.WaitForButtonFlash();
  }

  // Start queued sound
  if (typeof CSB.StartQueuedSound === 'function') {
    CSB.StartQueuedSound();
  }

  // Display character damage
  if (typeof CSB.DisplayCharacterDamage === 'function') {
    CSB.DisplayCharacterDamage();
  }

  // Check overlay active and update GameTime
  if (CSB.d && typeof CSB.d.overlayActive !== 'undefined') {
    if (CSB.d.currentOverlay && CSB.d.currentOverlay.m_p3 !== 0 && CSB.d.currentOverlay.m_p3 < CSB.d.Time) {
      CSB.d.overlayActive = false;
    }
  }

  // Reset parameter message sequence
  if (CSB.d && typeof CSB.d.parameterMessageSequence !== 'undefined') {
    CSB.d.parameterMessageSequence = 0;
  }

  // Time increment
  if (CSB.d && CSB.d.GameIsLost === 0) {
    CSB.d.Time++;

    console.log('Time incremented to ' + CSB.d.Time);

    // Ninety second update
    if ((CSB.d.Time & 511) === 0) {
      if (typeof CSB.NinetySecondUpdate === 'function') {
        CSB.NinetySecondUpdate();
      }
    }

    // Freeze life timer
    if (CSB.d.freezeLifeTimer !== 0) {
      CSB.d.freezeLifeTimer--;
    }

    // TAG01b29a
    if (typeof CSB.TAG01b29a === 'function') {
      CSB.TAG01b29a(0);
    }

    // Ten second update
    D0 = CSB.d.Time;
    D0 = D0 & (CSB.d.PartySleeping ? 15 : 63);
    if (D0 === 0) {
      if (typeof CSB.TenSecondUpdate === 'function') {
        CSB.TenSecondUpdate();
      }
    }

    // Party move disable timer
    D0 = CSB.d.partyMoveDisableTimer;
    if (D0 !== 0) {
      CSB.d.partyMoveDisableTimer--;
    }

    // Word11712 timer
    D0 = CSB.d.Word11712;
    if (D0 !== 0) {
      CSB.d.Word11712--;
    }

    // Set global GameTime to match current time
    if (typeof CSB.GameTime !== 'undefined') {
      CSB.GameTime = CSB.d.Time;
    }

    // Check for TAG02076e/TAG0207cc calls
    if ((CSB.d.Time & 63) === 0) {
      var D0W = CSB.d.Word11722;
      if (D0W !== 0) {
        if (typeof CSB.TAG02076e === 'function') {
          CSB.TAG02076e();
        }
        if (typeof CSB.TAG0207cc === 'function') {
          CSB.TAG0207cc();
        }
      }
    }

    // Watchdog timer - Use <= to allow equality (not just less than)
    var watchdogTime = CSB.d.WatchdogTime;
    var currentTime = CSB.d.Time;
    if (watchdogTime <= currentTime && watchdogTime !== 0) {
      console.error('Watchdog Timer failure at time ' + currentTime + ' (watchdog was ' + watchdogTime + ')');
      if (typeof CSB.die === 'function') {
        CSB.die(60, 'Watchdog Timer failure');
      }
    }

    CSB.d.clockTick = 0;
  }

  // Handle input (non-blocking)
  console.log('tag0007b4: Waiting for messages');

  // Handle keydown message
  console.log('tag0007b6: Handle key input');
  D0 = CSB.UI_DIRECT_CONIN();
  console.log('Key: ' + D0);
  if (typeof CSB.TAG0196da === 'function') {
    CSB.TAG0196da(D0);
  }

  console.log('tag0007c8: Process print queue');

  if (typeof CSB.printQueue !== 'undefined') {
    pPrintEntry = CSB.printQueue.GetEntry();
    if (pPrintEntry !== null) {
      if (typeof CSB.PrintLines === 'function') {
        CSB.PrintLines(pPrintEntry.m_color, pPrintEntry.m_text);
      }
      if (typeof CSB.UI_free === 'function') {
        CSB.UI_free(pPrintEntry);
      }
    }
  }

  // Handle mouse events (non-blocking)
  var intResult = 0;
  if (typeof CSB.HandleMouseEvents === 'function') {
    intResult = CSB.HandleMouseEvents(1);
  } else {
    intResult = 0;
  }

  // Handle quit pressing flags (matches C code)
  if (CSB.d && CSB.d.QuitPressingEye !== 0) {
    CSB.d.PressingEye = 0;
    CSB.d.QuitPressingEye = 0;
    if (typeof CSB.QuitPressingEye === 'function') {
      CSB.QuitPressingEye();
    }
  }

  if (CSB.d && CSB.d.QuitPressingMouth !== 0) {
    CSB.d.PressingMouth = 0;
    CSB.d.QuitPressingMouth = 0;
    if (typeof CSB.QuitPressingMouth === 'function') {
      CSB.QuitPressingMouth();
    }
  }

  // Wait for button flash
  if (CSB.d && CSB.d.clockTick === 0) {
    if (typeof CSB.WaitForButtonFlash === 'function') {
      CSB.WaitForButtonFlash();
    }
  }

  // Check if clock running
  if (CSB.d && CSB.d.ClockRunning === 0) {
    // Don't process time increment
  }

  // Word11722 timer
  if (CSB.d && (CSB.d.Time & 63) === 0) {
    D0 = CSB.d.Word11722;
    if (D0 !== 0) {
      if (typeof CSB.TAG02076e === 'function') {
        CSB.TAG02076e();
      }
      if (typeof CSB.TAG0207cc === 'function') {
        CSB.TAG0207cc();
      }
    }
  }

  // Save state
  _MainLoop_D0 = D0;
  _MainLoop_D1 = D1;
  _MainLoop_pPrintEntry = pPrintEntry;

  // Schedule next frame
  requestAnimationFrame(processFrame);
}

function _MainLoop_stop() {
  _MainLoop_running = false;
  console.log('_MainLoop stopped');
}

// Export to CSB namespace
CSB._MainLoop_async = _MainLoop_async;
CSB._MainLoop_stop = _MainLoop_stop;

console.log('_MainLoop_async.js loaded - Async game loop using requestAnimationFrame');
