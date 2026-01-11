// Main.js - Entry point for CSB JavaScript conversion
// This file is the main entry point that initializes the game
// ES5 Conversion Complete

var CSB = CSB || {};

// Game state
var gameInitialized = false;
var gameRunning = false;

function Main() {
  console.log('Main: Starting CSB Game');
  console.log('Main: Version ' + GetGameVersion() + ' built on ' + GetBuildDate());

  // Initialize game state first
  GameInit();

  // Initialize CSB.d early (needed for TimerInit and watchdog)
  if (typeof CSB.DBank === 'function') {
    console.log('Main: Initializing CSB.d early');
    CSB.d = new CSB.DBank();
    if (typeof CSB.d.Initialize === 'function') {
      CSB.d.Initialize();
    }
  } else {
    console.log('Main: DBank not available yet, will initialize later');
  }

  // Initialize platform
  if (typeof CSB.PlatformInit === 'function') {
    CSB.PlatformInit();
  } else {
    console.log('Main: PlatformInit not available, using defaults');
  }

  // Initialize graphics
  if (typeof CSB.GraphicsInit === 'function') {
    CSB.GraphicsInit();
  } else {
    console.log('Main: GraphicsInit not available');
  }

  // Initialize sound
  if (typeof CSB.SoundInit === 'function') {
    CSB.SoundInit();
  } else {
    console.log('Main: SoundInit not available');
  }

  // Initialize viewport
  if (typeof CSB.ViewportInit === 'function') {
    CSB.ViewportInit();
  } else {
    console.log('Main: ViewportInit not available');
  }

  // Initialize timers
  if (typeof CSB.TimerInit === 'function') {
    CSB.TimerInit();
  } else {
    console.log('Main: TimerInit not available');
  }

  // Load game data
  if (typeof CSB.LoadDatabases === 'function') {
    SetGameState(1); // Loading state
    CSB.LoadDatabases().then(function(success) {
      if (success) {
        console.log('Main: Databases loaded successfully');
        // Initialize DBank if not already done
        if (typeof CSB.DBank === 'function') {
          if (!CSB.d) {
            CSB.d = new CSB.DBank();
            if (typeof CSB.d.Initialize === 'function') {
              CSB.d.Initialize();
            }
          }
        }
        SetGameState(2); // Running state
        // Start game loop
        StartGameLoop();
      } else {
        console.error('Main: Failed to load databases');
        SetGameState(0); // Error state
        alert('Failed to load game databases. Please check console.');
      }
    }).catch(function(error) {
      console.error('Main: Error loading databases:', error);
      SetGameState(0); // Error state
      alert('Error loading game databases: ' + error);
    });
  } else {
    console.error('Main: LoadDatabases function not available');
    SetGameState(0); // Error state
    alert('LoadDatabases function not available!');
  }
}

function StartGameLoop() {
  console.log('StartGameLoop: Starting main game loop');
  
  // Set up keyboard event listeners
  if (typeof document !== 'undefined') {
    document.onkeydown = function(event) {
      if (!CSB || !CSB.d) return true;
      
      var keyCode = event.keyCode || event.which;
      console.log('KeyDown: ' + keyCode);
      
      // Handle function keys and special keys directly
      if (keyCode >= 112 && keyCode <= 123) {
        // F1-F12 keys
        if (typeof CSB.TAG0196da === 'function') {
          CSB.TAG0196da(keyCode);
        }
        if (event.preventDefault) event.preventDefault();
        return false;
      }
      
      if (keyCode === 27) {
        // Escape key
        if (typeof CSB.TAG0196da === 'function') {
          CSB.TAG0196da(0x01);
        }
        if (event.preventDefault) event.preventDefault();
        return false;
      }
      
      // Route to TAG0196da for translation
      if (typeof CSB.TAG0196da === 'function') {
        CSB.TAG0196da(keyCode);
      }
      
      return true;
    };
    
    document.onkeyup = function(event) {
      // Handle key release if needed
      return true;
    };
    
    console.log('Keyboard event listeners initialized');
  }
  
  // Start the CSB main loop
  if (typeof CSB._MainLoop === 'function') {
    CSB._MainLoop(null);
  } else {
    console.error('StartGameLoop: _MainLoop function not available');
  }
}

function GameLoop() {
  if (!gameRunning) return;

  // Continue loop - the actual game loop is in _MainLoop
  requestAnimationFrame(GameLoop);
}

function StopGame() {
  console.log('StopGame: Stopping game');
  gameRunning = false;
}

function IsGameInitialized() {
  return gameInitialized;
}

function IsGameRunning() {
  return gameRunning;
}

// ========================================
// Game Initialization
// ========================================

function GameInit() {
  console.log('GameInit: Initializing game');
  
  // Initialize global CSB namespace if needed
  if (typeof CSB.d === 'undefined') {
    CSB.d = {};
  }
  
  // Initialize game settings
  if (typeof CSB.gameSpeed === 'undefined') {
    CSB.gameSpeed = 4; // SPEED_NORMAL
  }
  
  if (typeof CSB.gameVolume === 'undefined') {
    CSB.gameVolume = 3; // VOLUME_FULL
  }
  
  // Initialize Time counter
  if (typeof CSB.Time === 'undefined') {
    CSB.Time = 0;
  }
  
  // Initialize party
  if (CSB.d && typeof CSB.d.partyLevel === 'undefined') {
    CSB.d.partyLevel = 0;
    CSB.d.partyX = 0;
    CSB.d.partyY = 0;
    CSB.d.partyFacing = 0;
  }
  
  gameInitialized = true;
  console.log('GameInit: Game initialized');
}

function GameCleanup() {
  console.log('GameCleanup: Cleaning up game');
  
  // Stop game loop
  gameRunning = false;
  
  // Cleanup sound
  if (typeof CSB.SoundCleanup === 'function') {
    CSB.SoundCleanup();
  }
  
  // Cleanup graphics
  if (typeof CSB.GraphicsCleanup === 'function') {
    CSB.GraphicsCleanup();
  }
  
  // Cleanup timers
  if (typeof CSB.gameTimers !== 'undefined' && CSB.gameTimers !== null) {
    CSB.gameTimers.Cleanup();
  }
  
  gameInitialized = false;
  console.log('GameCleanup: Game cleaned up');
}

function ResetGame() {
  console.log('ResetGame: Resetting game');
  
  // Stop running game
  if (gameRunning) {
    StopGame();
  }
  
  // Cleanup
  GameCleanup();
  
  // Reinitialize
  GameInit();
  
  // Start game again
  StartGameLoop();
}

// ========================================
// Game State Management
// ========================================

function SetGameState(state) {
  if (!CSB.d) CSB.d = {};
  CSB.d.gameState = state;
  console.log('SetGameState: Game state set to ' + state);
}

function GetGameState() {
  return CSB.d ? CSB.d.gameState : 0;
}

function IsGameInState(state) {
  return CSB.d && CSB.d.gameState === state;
}

// ========================================
// Game Time Management
// ========================================

function GetGameTime() {
  return CSB.Time || 0;
}

function SetGameTime(time) {
  CSB.Time = time || 0;
}

function IncrementGameTime(amount) {
  amount = amount || 1;
  CSB.Time = (CSB.Time || 0) + amount;
}

// ========================================
// Version Information
// ========================================

function GetGameVersion() {
  return '0.1.0';
}

function GetBuildDate() {
  return '2025-01-10';
}

function GetGameInfo() {
  return {
    version: GetGameVersion(),
    buildDate: GetBuildDate(),
    name: 'Chaos Strikes Back - JavaScript Port',
    platform: navigator.userAgent || 'Unknown'
  };
}

// Export to CSB namespace
CSB.Main = Main;
CSB.StartGameLoop = StartGameLoop;
CSB.GameLoop = GameLoop;
CSB.StopGame = StopGame;
CSB.IsGameInitialized = IsGameInitialized;
CSB.IsGameRunning = IsGameRunning;
CSB.GameInit = GameInit;
CSB.GameCleanup = GameCleanup;
CSB.ResetGame = ResetGame;
CSB.SetGameState = SetGameState;
CSB.GetGameState = GetGameState;
CSB.IsGameInState = IsGameInState;
CSB.GetGameTime = GetGameTime;
CSB.SetGameTime = SetGameTime;
CSB.IncrementGameTime = IncrementGameTime;
CSB.GetGameVersion = GetGameVersion;
CSB.GetBuildDate = GetBuildDate;
CSB.GetGameInfo = GetGameInfo;

console.log('Main.js loaded - Entry point for CSB game');
