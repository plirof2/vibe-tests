// Main.js - Entry point for CSB JavaScript conversion
// ES5 Conversion Complete

var CSB = CSB || {};

// Game state
var gameInitialized = false;
var gameRunning = false;

// ========================================
// Game Init Function
// ========================================

function Main() {
  console.log('Main: Starting CSB Game');
  console.log('Main: Version ' + GetGameVersion() + ' built on ' + GetBuildDate());
  
  // Initialize CSB.d early (needed for TimerInit and watchdog)
  // IMPORTANT: Don't create a new DBank() - it would overwrite screen buffers
  // that were properly initialized in data.js. Instead, add DBank methods to existing d.
  if (typeof CSB.DBank === 'function') {
    console.log('Main: DBank already exists, using it');
    if (!CSB.d) {
      CSB.d = new CSB.DBank();
    }
  } else {
    console.error('Main: DBank not available - CSBCode.js may not have loaded properly');
  }
  
  // Add DBank properties and methods to existing CSB.d
  if (typeof CSB.d !== 'undefined' && CSB.d !== null) {
    var tempDBank = new CSB.DBank();
    
    // Copy properties from tempDBank to CSB.d (only if not already set)
    for (var key in tempDBank) {
      if (typeof tempDBank[key] !== 'function' && typeof CSB.d[key] === 'undefined') {
        CSB.d[key] = tempDBank[key];
      }
    }
    
    // Copy methods from DBank.prototype to CSB.d
    for (var key in CSB.DBank.prototype) {
      if (typeof CSB.d[key] !== 'function') {
        CSB.d[key] = CSB.DBank.prototype[key];
      }
    }
  }
  
  // Add graphics helper functions
  if (typeof CSB.GetDerivedGraphicCacheIndex === 'function') {
    CSB.d.GetDerivedGraphicCacheIndex = CSB.GetDerivedGraphicCacheIndex;
  }
  if (typeof CSB.SetDerivedGraphicCacheIndex === 'function') {
    CSB.d.SetDerivedGraphicCacheIndex = CSB.SetDerivedGraphicCacheIndex;
  }
  if (typeof CSB.GetDerivedGraphicAddress === 'function') {
    CSB.d.GetDerivedGraphicAddress = CSB.GetDerivedGraphicAddress;
  }
  if (typeof CSB.GetDerivedGraphicSize === 'function') {
    CSB.d.GetDerivedGraphicSize = CSB.GetDerivedGraphicSize;
  }
  if (typeof CSB.SetDerivedGraphicSize === 'function') {
    CSB.d.SetDerivedGraphicSize = CSB.SetDerivedGraphicSize;
  }
  if (typeof CSB.DeleteGraphic === 'function') {
    CSB.d.DeleteGraphic = CSB.DeleteGraphic;
  }
  if (typeof CSB.GetExpandedGraphicBuffer === 'function') {
    CSB.d.GetExpandedGraphicBuffer = CSB.GetExpandedGraphicBuffer;
  }
  if (typeof CSB.AllocateDerivedGraphic === 'function') {
    CSB.d.AllocateDerivedGraphic = CSB.AllocateDerivedGraphic;
  }
  
  // Initialize game state after CSB.d is fully set up
  GameInit();
  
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
  
  // Load game databases (dungeon.dat, graphics.dat, CSBGAME.DAT)
  if (typeof CSB.LoadDatabases === 'function') {
    console.log('Main: Loading game databases...');
    CSB.LoadDatabases().then(function(success) {
      if (success) {
        console.log('Main: Databases loaded successfully');
        
        // Set up initial party position (level 0, position from dungeon data)
        if (CSB.d) {
          CSB.d.partyX = CSB.d.partyX || 0;
          CSB.d.partyY = CSB.d.partyY || 0;
          CSB.d.partyFacing = CSB.d.partyFacing || 0;
          CSB.d.partyLevel = 0;
          CSB.d.LoadedLevel = -1;  // Force level load
          CSB.d.SelectedCharacterOrdinal = CSB.d.SelectedCharacterOrdinal || 0;  // Ensure initialized
          CSB.d.PartySleeping = CSB.d.PartySleeping || 0;  // Ensure initialized
          CSB.d.ClockRunning = CSB.d.ClockRunning !== undefined ? CSB.d.ClockRunning : 1;  // Ensure initialized
          
          // Trigger initial level load
          CSB.d.newPartyLevel = 0;
          console.log('Main: Party initialized at (' + CSB.d.partyX + ',' + CSB.d.partyY + ') facing=' + CSB.d.partyFacing + ', level=' + CSB.d.partyLevel);
        }
        
        // Start the correct game loop (_MainLoop_async with full game logic)
        if (typeof CSB._MainLoop_async === 'function') {
          console.log('Main: Starting _MainLoop_async...');
          CSB._MainLoop_async();
        } else if (typeof CSB._MainLoop === 'function') {
          console.log('Main: Starting _MainLoop...');
          CSB._MainLoop();
        } else {
          console.error('Main: _MainLoop not available, trying StartGameLoop');
          if (typeof StartGameLoop === 'function') {
            StartGameLoop();
          }
        }
      } else {
        console.error('Main: Failed to load databases');
        gameRunning = false;
      }
    }).catch(function(error) {
      console.error('Main: Error loading databases:', error);
      gameRunning = false;
    });
  } else {
    console.error('Main: LoadDatabases not available');
    gameRunning = false;
  }
}

// ========================================
// Game Init
// ========================================

function GameInit() {
  console.log('GameInit: Initializing game');
  
  if (gameInitialized) {
    console.log('GameInit: Already initialized');
    return;
  }
  
  // Initialize CSB.d
  if (typeof CSB.d.Initialize === 'function') {
    CSB.d.Initialize();
  }
  
  gameInitialized = true;
  console.log('GameInit: Game initialized');
}

// ========================================
// Start Game Loop
// ========================================

function StartGameLoop() {
  console.log('StartGameLoop: Starting game loop');
  
  gameRunning = true;
  
  if (typeof GameLoop === 'function') {
    GameLoop();
  } else {
    console.error('StartGameLoop: GameLoop function not available');
    gameRunning = false;
  }
}

// ========================================
// Game Loop
// ========================================

function GameLoop() {
  if (!gameRunning) {
    console.log('GameLoop: Game loop ended');
    return;
  }
  
  // Check viewport update
  if (CSB.d && CSB.d.ViewportUpdated === 1) {
    if (typeof RenderViewportToScreen === 'function') {
      RenderViewportToScreen();
    }
    CSB.d.ViewportUpdated = 0;
  }
  
  // Schedule next frame
  requestAnimationFrame(function() {
    if (gameRunning) {
      GameLoop();
    } else {
      console.log('GameLoop: Game loop ended');
    }
  });
}

// ========================================
// Game Cleanup
// ========================================

function StopGame() {
  console.log('StopGame: Stopping game');
  gameRunning = false;
}

function GameCleanup() {
  console.log('GameCleanup: Cleaning up game');
  
  if (gameInitialized) {
    // Cleanup any resources if needed
    gameInitialized = false;
  }
}

function ResetGame() {
  console.log('ResetGame: Resetting game');
  
  StopGame();
  GameCleanup();
  GameInit();
}

// ========================================
// Version Information
// ========================================

function GetGameVersion() {
  return '0.1.0';
}

function GetBuildDate() {
  return '2025-01-13';
}

function GetGameInfo() {
  return {
    version: GetGameVersion(),
    buildDate: GetBuildDate(),
    name: 'Chaos Strikes Back - JavaScript Port',
    platform: navigator.userAgent || 'Unknown'
  };
}

// ========================================
// Game State Management
// ========================================

function SetGameState(state) {
  if (CSB.d) {
    CSB.d.gameState = state;
    console.log('SetGameState: Game state set to ' + state);
  }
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
  return CSB.d ? CSB.d.Time : 0;
}

function SetGameTime(time) {
  if (CSB.d) {
    CSB.d.Time = time || 0;
  }
}

function IncrementGameTime(amount) {
  if (CSB.d) {
    CSB.d.Time = (CSB.d.Time || 0) + (amount || 1);
  }
}

// ========================================
// Export to CSB namespace
// ========================================

CSB.Main = Main;
CSB.StartGameLoop = StartGameLoop;
CSB.GameLoop = GameLoop;
CSB.StopGame = StopGame;
CSB.GameCleanup = GameCleanup;
CSB.ResetGame = ResetGame;
CSB.IsGameInitialized = function() { return gameInitialized; };
CSB.IsGameRunning = function() { return gameRunning; };
CSB.GameInit = GameInit;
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
