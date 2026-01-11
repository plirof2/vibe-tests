# CSB Final Conversion - Batch 22

**Session ID**: batch-22-final-conversion
**Started**: 2026-01-10
**Status**: IN_PROGRESS

## Purpose

Convert all remaining stub functions to complete the Chaos Strikes Back JavaScript port. This includes:
- Main game loop (CSBCode.cpp - 11,686 lines)
- Platform abstraction layer (21 functions)
- Initialization functions
- Optional systems (Screen, Hint, TextFile, Transition)

## Conversion Phases

### Phase 1: Main Game Loop (CSBCode.cpp)
**Status**: IN_PROGRESS
**Source**: src/CSBCode.cpp (11,686 lines)
**Output**: js/CSBCode.js (expand from 96 to ~11,500 lines)

**Key Functions**:
- `DBank::Initialize()` - Core game state initialization
- `_MainLoop()` - Main game loop with timer/viewport/mouse/keyboard
- `ProcessTimers()` - Timer queue processing
- `LoadPartyLevel()` - Level graphics loading
- `STRandom()`, `STRandom0_3()`, `STRandomBool()` - Random number generation
- `TenSecondUpdate()`, `NinetySecondUpdate()` - Time-based updates
- `ClearMemory()`, `fillWithByte()`, `fillMemory()` - Memory utilities

**Progress**:
- [ ] Read and analyze CSBCode.cpp structure
- [ ] Convert DBank class with all fields
- [ ] Convert DBank::Initialize() function
- [ ] Convert _MainLoop() function
- [ ] Convert ProcessTimers() function
- [ ] Convert LoadPartyLevel() function
- [ ] Convert random number functions
- [ ] Convert memory utility functions
- [ ] Export to CSB namespace

### Phase 2: Platform Abstraction Layer
**Status**: PENDING
**Sources**: src/CSBlinux.cpp, src/CSBwin.cpp, src/MacScreen.cpp
**Output**: js/platform.js (expand from 124 to ~500 lines)

**Functions**:
- File I/O: PlatformOpenFile, PlatformCloseFile, PlatformReadFile, PlatformWriteFile
- Timing: PlatformSleep, PlatformGetTime
- Paths: PlatformCreateDirectory, PlatformGetConfigPath, PlatformGetSavePath
- Clipboard: PlatformSetClipboardText, PlatformGetClipboardText
- UI: PlatformShowMessageBox, PlatformSetWindowTitle, PlatformSetWindowSize
- Screen: PlatformGetScreenWidth, PlatformGetScreenHeight, PlatformShowCursor
- Mouse: PlatformGetMousePosition, PlatformSetMousePosition

**Browser Implementation**:
- `localStorage` / `fetch()` / `Blob` for file operations
- `Date.now()` for timing
- `document.title` for window title
- `clipboard` API for clipboard
- `confirm()` / `alert()` for message boxes
- `window.innerWidth/innerHeight` for screen size
- `requestAnimationFrame` instead of sleep

### Phase 3: Expose Init Functions
**Status**: PENDING
**Output**: Expose from Graphics.js, Viewport.js, Timer.js, Sound.js

**Functions**:
- `GraphicsInit()` - Initialize graphics engine
- `ViewportInit()` - Initialize 3D viewport
- `TimerInit()` - Initialize game timers
- `SoundInit()` - Initialize sound system (simple beep)

### Phase 4: Data Loading
**Status**: PENDING
**Output**: js/CSBCode.js - LoadDatabases() function

**Implementation**:
- Fetch DAT files from DAT/ folder
- Files: GRAPHICS.DAT, DUNGEON.DAT, SOUNDS.DAT
- Parse and populate DBank structures
- Fallback to localStorage caching

### Phase 5: Main.js Update
**Status**: PENDING
**Output**: js/Main.js (expand from 91 to ~150 lines)

**Implementation**:
- Real Main() function calling all init functions
- StartGameLoop() calling _MainLoop()
- Remove all stub messages

### Phase 6: Chaos.js Helper Functions
**Status**: PENDING
**Output**: js/Chaos.js (expand from 576 to ~775 lines)

**Functions**:
- `TAG007f64()` - Memory allocation helper
- `ObjHandle2ObjData()` - Object handle to data pointer
- `DecrementReferenceCount()` - Reference counting
- `TAG007f92()` - Memory cleanup
- `TAG007e42()` - Timer initialization
- `TAG007f54()` - Heap cleanup

### Phase 7: Screen.js
**Status**: PENDING
**Output**: js/Screen.js (15 functions, ~150 lines)
**Implementation**: Canvas-based screen management

### Phase 8: Hint.js
**Status**: PENDING
**Output**: js/Hint.js (10 functions, ~100 lines)
**Implementation**: Hint display system with timing

### Phase 9: TextFile.js
**Status**: PENDING
**Output**: js/TextFile.js (12 functions, ~120 lines)
**Implementation**: JavaScript File API / localStorage

### Phase 10: Transition.js
**Status**: PENDING
**Output**: js/Transition.js (10 functions, ~120 lines)
**Implementation**: Canvas-based transition effects (fade, wipe, dissolve)

## Technical Decisions

### Sound Backend
**Type**: Simple Beep
**Features**:
- Web Audio API
- Mute toggle
- Basic tone generation

### Data Loading
**Method**: fetch() from DAT/ folder
**Caching**: localStorage fallback
**Files**:
- GRAPHICS.DAT - Sprite and bitmap data
- DUNGEON.DAT - Level data
- SOUNDS.DAT - Sound effects

## Session Files

- conversion_progress.json - Detailed phase tracking
- converted_files.json - Complete file inventory
- last_progress.json - Legacy tracking (deprecated)

## Estimated Totals

- Source Files: 10
- Estimated Lines: ~13,240
- Total Functions: 87

---

**Last Updated**: 2026-01-10
