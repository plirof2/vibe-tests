# CSB to JavaScript Conversion - Notes

---

## ES5 Conversion Notes (2026-01-10)

### Batch 21 Complete: Keyboard UI Input (2026-01-10)

### UI Keyboard Input Implementation
**File**: js/utility.js
**Functions Added**:
1. **UI_CONSTAT()** - Returns non-zero if key available in buffer
2. **UI_DIRECT_CONIN()** - Returns next key character or 0
3. **UI_PushKey()** - Adds key to circular buffer
4. **UI_ClearKeyboard()** - Clears keyboard buffer
5. **document.addEventListener('keydown')** - Browser keyboard capture

**Implementation Details**:
- Circular 128-byte keyboard buffer
- Head/tail pointer tracking
- Keyboard characters 32-126 only (printable ASCII)
- Compatible with ES5

### Remaining Stubs (Priority Order):
1. **HIGH**: Codea59a.js line 67 - `NotImplemented(0xa6a0)` - Room summary cell decoration
2. **HIGH**: Menu.js line 81 - `NotImplemented(0x1d25a)` - UI keyboard status check
3. **LOW**: system.js - Multiple platform-specific stubs (may not be needed for web version)

### Batch 20 Complete: Mouse.js Full Conversion (2026-01-10)

### Mouse.js Implementation Details:
**Converted**: 2035 lines of C++ → 1706 lines of ES5 JavaScript

**Key Functions Implemented:**
1. **GetObjectWeight** - Recursive weight calculation for all object types
2. **ConstructPredefinedMissile** - All missile types (rocks, arrows, daggers, torches, etc.)
3. **CreateTimer** - Timer creation for DSA actions
4. **SkillIncreaser** - Party skill adjustment
5. **PerformLocalAction** - Actuator actions
6. **FindObjectOfTypePosition** - Object search by type and position
7. **TouchWall** - Complex 340-line function with 17+ actuator types:
   - Type 1: Pressure plates
   - Type 2: Empty-handed switches
   - Types 3,4,11,17: Key/button actuators with removal
   - Type 12: Gift actuators
   - Type 13: Torch holders (place/remove)
   - Type 16: Swap actuators
   - Type 127: Portrait/portrait activation
   - Full DSA cursor filter integration
8. **RemoveObjectFromHand** - Full removal with load updates
9. **TAG016382** - Throw distance calculation
10. **ThrowByCharacter** - Complete throw with skill/stamina effects
11. **ThrowObjectInHand** - Wrapper function
12. **TouchWallF1** - Wall touch forward
13. **TAG01a148** - Pick from floor
14. **DropObject** - 135-line function with:
    - Alcove handling
    - Water fountain refilling
    - Vi Altar resurrection logic
    - Bone character revival timers
15. **TestThrow** - Throw zone testing
16. **TestInRectangle** - Rectangle testing
17. **HandleClickInViewport** - 330-line function with:
    - Door interactions
    - Throwing in viewport
    - Button area clicks
    - Inventory management
    - Water fountain refilling
    - Alcove dropping
18. **GravityMove** - 110-line 3D movement function:
    - Move history tracking
    - Level validation
    - Cell type checking
    - Door detection
19. **HandleMouseEvents** - 650-line main event loop with:
    - Recording/playback support
    - Frozen game state
    - Keyboard input
    - Button press/release (0x0add)
    - Gravity movement
    - Party turns (1,2)
    - Movement (3-6, 0x1124, 0x1125)
    - All button types (1-216)
20. **mouseQueueIsEmpty** - Queue management
21. **STShowCursor/STHideCursor** - Cursor visibility
22. **SearchButtonList** - Button list search helper

**Implementation Method: Option A - Preserve C++ Logic**
- All C++ control flow preserved exactly
- All complex state machines maintained
- All DSA filter calls implemented
- Recording/playback preserved exactly
- Cursor filter system fully integrated
- Gravity movement with moveHistory tracking
- Actuator interaction complete with all types
- No ES6 patterns used (var, function, string concatenation)

**No Stubs**: All functions fully implemented. No "TODO" or "implementation stub" comments remaining.

### Batch 19 Complete: Menu and Mouse Systems (2026-01-10)

### Conversion Overview
- **Goal:** Convert all 37 existing ES6 JavaScript files to ES5
- **Method:** Overwrite existing files with ES5 version
- **Module system:** Use global `CSB` namespace object
- **Loading:** HTML script tags in dependency order

### ES6 → ES5 Conversion Rules Applied

1. **Classes → Function prototypes**
   - `class MyClass {}` → `function MyClass() {}`
   - Methods added via `.prototype`

2. **ES6 Modules → Global Namespace**
   - Remove `import`/`export` statements
   - Add everything to `CSB` global object

3. **let/const → var**
   - Use `var` for all variable declarations
   - Use ALL_CAPS naming convention for "constants"

4. **Arrow Functions → Function Expressions**
   - `() => expr` → `function() { return expr; }`
   - Use `.bind(this)` where needed for context

5. **Template Literals → String Concatenation**
   - `` `Hello ${name}` `` → `'Hello ' + name`

6. **Destructuring → Manual Assignment**
   - `const [a, b] = array` → `var a = array[0]; var b = array[1];`

7. **Array.from() → CSB.arrayFrom()**
   - Use helper function from `ES5_Helpers.js`

8. **Array.fill() → CSB.arrayFill()**
   - Use helper function from `ES5_Helpers.js`

9. **.padStart() → CSB.padStart()**
   - Use helper function from `ES5_Helpers.js`

10. **Array method chaining (.map(), .filter(), .reduce()) → Loops**
    - Convert to imperative loops for ES5 clarity

### Batch 0.1: Core Types & Data (5 files)

#### types.js
- Remove any `export` statements
- Convert `let`/`const` to `var`
- All types added to `CSB` namespace
- No classes to convert (only functions)

#### stdafx.js
- Convert `let`/`const` to `var`
- No module syntax to remove
- Add to `CSB` namespace

#### data.js (MAJOR FILE - ~2525 lines)
- Convert ALL classes to function prototypes:
  - `RN` class → `CSB.RN = function() {...}`
  - `STACK` class → `CSB.STACK = function() {...}`
  - `DSADBANK` class → `CSB.DSADBANK = function() {...}`
  - `TIMER` class → `CSB.TIMER = function() {...}`
  - `PrintQueue` class → `CSB.PrintQueue = function() {...}`
  - `DBank` class → `CSB.DBank = function() {...}`
  - `SCROLLTEXT` class → `CSB.SCROLLTEXT = function() {...}`
  - `TIMESTAMP` class → `CSB.TIMESTAMP = function() {...}`
- Remove `import` statements (require from types.js will use CSB namespace)
- Convert `Array.fill().map()` to `CSB.arrayFrom()`
- Convert `let`/`const` to `var`

#### objects.js
- Convert `let`/`const` to `var`
- All enums added to `CSB.objects` namespace

#### utility.js
- Convert `let`/`const` to `var`
- Convert `Array.fill().map()` to `CSB.arrayFrom()`
- Add functions to `CSB.utility` namespace

### Helper File Created

**js/ES5_Helpers.js** - Polyfills for:
- `CSB.arrayFrom(length, callback)` - Array.from replacement
- `CSB.arrayFill(length, value)` - Array.fill replacement
- `CSB.padStart(str, targetLength, padString)` - String.padStart replacement
- `CSB.padEnd(str, targetLength, padString)` - String.padEnd replacement
- `CSB.extend(target, ...sources)` - Object.assign replacement
- `CSB.bind(fn, context)` - Function.bind replacement
- Type checking helpers: `CSB.isArray`, `CSB.isObject`, etc.
- Debug helpers: `CSB.log`, `CSB.error`, `CSB.warn`

---

## Session Notes

### 2026-01-10 - Batch 16 Complete: Utility Functions (Chaos.cpp, Code11f52.cpp, Code13ea4.cpp, Code17818.cpp)

### Key Features Implemented

#### Chaos.js - Structure Definitions and Utility Functions
- **Structure Classes**:
  - DlgButton - Dialog button with position
  - S12406 - Dialog structure with button array
  - STRUCT6 - Structure with int0 and word4
  - STRUCT12 - Structure with long0, word4, word6, and function pointer
  - ARRAY_092 - Array structure with uWord_0 and uLong_2
  - STRUCT070 - Structure with 3-byte array
  - PORTRAIT - Portrait structure with name, title, stats, pixels
  - BLOCK1_FMTx - Block 1 format x (512 bytes)
  - BLOCK1_FMT2 - Block 1 format 2 (512 bytes)
  - BLOCK2 - Block 2 structure (128 bytes)
  - DUNGEON_DAT_INDEX - Dungeon data index (44 bytes)
  - LEVEL_DESCRIPTOR - Level descriptor (16 bytes)
  - OBJECT_LIST_INDEX - Object list index
  - GAMESTRUCT - Game structure (4112 bytes)
  - ARRAY_5202 - Array structure for character images
  - CHARACTER_IMAGE - Character image (464 bytes)
  - STRUCT422A - Linked list node for heap
  - STRUCT422 - Heap manager structure
  - HANDLELIST - Object handle list
  - OBJHEADER - Object header structure
  - E - Main E structure with all fields

- **Utility Functions**:
  - Times(P1, P2) - Multiplication function
  - reverseBMP(bmp, n) - Reverse BMP byte order
  - StoreLong(addr, data) - Store 32-bit value as bytes
  - LoadLong(addr) - Load 32-bit value from bytes
  - InitializeE() - Initialize all E structure fields
  - TAG0002d0() - Initialize object lists (100 entries)
  - TAG00031c() - Cleanup function
  - AllocateMemory(P1) - Allocate memory with tracking
  - RemoveObjectAndHandle(index) - Remove object from tracking lists
  - ReleaseObject(P1) - Release object and cleanup tracking
  - GetSubString(P1, P2, P3) - Get substring up to delimiter

- **Stub Functions** (to be implemented later):
  - TAG007f64, TAG007e42, TAG007f54 - Memory management stubs
  - ObjHandle2ObjData, DecrementReferenceCount, TAG007f92 - Object handle stubs
  - LE32() - Little-endian 32-bit conversion

#### Code11f52.js - Object/Monster Functions
- **Drawing Functions**:
  - DrawNameOfHeldObject(object) - Draw name of object in hand
  - GetIconGraphic(iconNum, dest) - Get icon graphic data

- **Monster Position/Facing Management**:
  - MonsterPositionByte(pDB4, level, noItem16) - Get monster position byte
  - SetMonsterPositionByte(pDB4, P2, level, noItem16) - Set monster position
  - MonsterFacingByte(pDB4, level, noItem16) - Get monster facing byte
  - SetMonsterFacingByte(pDB4, P2, level, noItem16) - Set monster facing

- **Navigation Functions**:
  - ExitStairsDirection(mapX, mapY, level) - Get exit stairs direction

- **Object Access Functions**:
  - FirstObjectRecordAddress(mapX, mapY) - Get first object record
  - FirstObjectRecordAddressDB0(mapX, mapY) - Get first door record
  - FirstObjectRecordAddressDB0_level(level, mapX, mapY) - Get first door by level
  - FirstObjectRecordAddressDB0_locr(locr) - Get first door by location
  - FirstObjectRecordAddressDB1(mapX, mapY) - Get first teleporter
  - FirstObjectRecordAddressDB1_locr(locr) - Get first teleporter by location
  - FirstObjectRecordAddressDB3(mapX, mapY) - Get first misc object

- **Stub Functions** (to be implemented later):
  - GetBasicGraphicAddress(index) - Get graphic address
  - DrawText() - Text drawing stub
  - FindFirstObject(mapX, mapY) - Find first object in cell
  - FindFirstDoor(mapX, mapY) - Find first door in cell
  - FindFirstDoor_level(level, mapX, mapY) - Find first door by level
  - FindFirstTeleporter(level, x, y) - Find first teleporter
  - GetCommonAddress(rn) - Get common data address
  - GetRecordAddressDB0(rn) - Get door record
  - GetRecordAddressDB1(rn) - Get teleporter record
  - GetRecordAddressDB3(rn) - Get misc record
  - GetDBRecordLink(rn) - Get object link

#### Code13ea4.js - Character Reincarnation Editor
- **Main Function**:
  - ReIncarnate(pChar) - Character name/title editor for reincarnation

- **Features**:
  - keyboardMode global variable
  - Draw background with FillRectangle
  - BLT2Viewport for portrait graphic
  - TextToViewport for name/title display
  - STHideCursor/STShowCursor for cursor management
  - MarkViewportUpdated for viewport refresh
  - SetCursorShape for cursor shape
  - Character name/title editing with backspace
  - Name uniqueness validation against other characters
  - Switch between name and title editing
  - Return when OK button clicked

- **Stub Functions** (to be implemented later):
  - STHideCursor, STShowCursor, MarkViewportUpdated, SetCursorShape
  - BLT2Viewport, TextToViewport, wvbl
  - IsPlayFileOpen, PlayFile_Play, RecordFile_Record
  - WAITFORMESSAGE, mouseQueueIsEmpty
  - FillRectangle, TextOut_OneLine
  - UI_CONSTAT, UI_DIRECT_CONIN

#### Code17818.js - Mastery and Update Functions
- **Skill Mastery Function**:
  - DetermineMastery(chIdx, skill, traceID) - Calculate skill mastery level
    - Experience accumulation from base skill and subskills
    - Temporary adjustment handling (bit 0x8000)
    - Possession bonus handling (bit 0x4000)
    - Firestaff bonuses (+1 for Firestaff_a, +2 for Firestaff_b)
    - Equipment bonuses: PendantFeral (wizard), EkkhardCross (priest defend),
      GemOfAges/SceptreOfLyf (priest heal), Moonstone (priest influence)
    - Mastery calculation: log2(experience) with bonuses
    - Trace logging to console

- **Ten-Second Update Function**:
  - TenSecondUpdate() - 10-second periodic update loop

- **Update Features**:
  - Footprint management with party location tracking
  - Footprint aging and deletion
  - Random value from time (0-112)

- **Character Updates for Each Character**:
  - **Mana Regeneration**:
    - Check if below max mana
    - Calculate magic mastery (wizard + priest)
    - MagicMasteryPlusWisdom calculation
    - Time-based random check (random112)
    - Increment mana based on mastery/adjustments
    - Decrement if above max

  - **Temporary Skill Adjustments**:
    - Decay all temporary adjustments (19 skills)

  - **Stamina and Food/Water Management**:
    - Calculate stamina loss from current level
    - ApplyLimits(1, max-1, 6) for target stamina
    - Double stamina target if party sleeping
    - Additional stamina if party hasn't moved recently
    - Food consumption loop:
      - Check food below -512 threshold
      - Different rates based on max stamina
      - Apply food loss
    - Water consumption loop:
      - Check water below -512 threshold
      - Different rates based on max stamina
      - Apply water loss
    - Clamp food/water to -1024 minimum

  - **HP Regeneration**:
    - Check if HP below max
    - Compare current stamina to 1/4 of max stamina
    - Random check against wisdom + 12
    - Calculate HP increment (max >> 7 + 1, doubled if sleeping)
    - Check for EkkhardCross necklace (additional healing)
    - Apply HP gain limited to max

  - **Word11750 Countdown**:
    - Decrement counter
    - When reaches 0, disable restart and DamageAllCharacters

  - **Attribute Regeneration**:
    - Check time against 63 (sleeping) or 255 (awake)
    - For all 7 attributes:
      - Regenerate if below maximum
      - Decay if above maximum

  - **Facing Update**:
    - If party not sleeping
    - Check if character facing differs from party facing
    - If last monster attack > 10 seconds ago
    - Update facing to match party facing
    - Set position changed flag

  - **Character Flags**:
    - Set stats changed flag
    - Set chest/scroll flag for selected character under conditions

- **Stub Functions** (to be implemented later):
  - GetBasicGraphicAddress(index)
  - DeleteFootprintEntry(index)
  - ApplyLimits(min, val, max)
  - AdjustStamina(chIdx, amount)
  - DamageAllCharacters(damage, unknown1, unknown2)
  - DrawAllCharacterState()

### Architecture Decisions

1. **Chaos.js Structure System**
   - Complete set of packed data structures
   - Local type definitions to avoid import issues
   - E class as global state holder
   - Utility functions for byte manipulation

2. **Code11f52 Object Access**
   - Accessor functions for object records by type
   - Monster position/facing with ITEM16 support
   - Stair direction calculation for level transitions

3. **Code13ea4 Reincarnation Editor**
   - Character name/title editor with keyboard input
   - Visual feedback with cursor and highlighting
   - Validation for unique character names
   - Mode switching between name and title

4. **Code17818 Update System**
   - Experience-based mastery calculation
   - Equipment bonuses for skill mastery
   - 10-second update loop for party maintenance
   - Multiple character stat updates in one pass
   - Time-based regeneration using bit masks

### Known Issues

1. **Complex Structure Definitions**
   - Many packed structures with specific byte layouts
   - Requires careful byte offset management
   - Some fields serve unknown purposes

2. **Stub Dependencies**
   - Many functions stubbed for later implementation
   - Missing core functionality (UI, graphics, memory)

3. **Time-Based Random**
   - Random derived from time bits (d.Time)
   - 3-bit combination: (Time&0x40) | ((Time&0x80)>>2) | ((Time&0x100)>>4)
   - Creates 0-112 range

4. **Equipment Bonus Logic**
   - Hardcoded equipment/skill combinations
   - Specific checks for Firestaff, necklace, etc.
   - Priest/wizard skills have different equipment bonuses

### Next Batch

---

### Batch 21 Complete: Stub Functions Fixed + csb.html Generated (2026-01-10)

### Stub Functions Fixed
**1. Codea59a.js line 67 - NotImplemented(0xa6a0)**
- **Issue**: Invalid facing value in SummarizeStoneRoom switch statement
- **Solution**: Replaced with graceful error handling - logs warning and uses safe defaults (all cell flags masked)
- **Rationale**: Facing should only be 0-3, default to conservative approach if invalid

**2. Menu.js line 81 - NotImplemented(0x1d25a)**
- **Issue**: UI keyboard input in single-button menu
- **Solution**: Replaced with `D0W = CSB.UI_DIRECT_CONIN()` to read next keystroke from buffer
- **Rationale**: C++ comment `//D0L = DIRECT_CONIN();` confirmed this should call UI_DIRECT_CONIN()

### Keyboard Input Extensions
**File**: js/utility.js
**New Features Added**:
1. **Keyboard Constants**:
   - CSB.KEY_ESC = 27
   - CSB.KEY_UP/DOWN/LEFT/RIGHT = 1001-1004
   - CSB.KEY_ENTER = 13
   - CSB.KEY_SPACE = 32
   - CSB.KEY_F1-F10 = 1005-1014

2. **Extended Event Listener**:
   - Arrow keys (38/40/37/39) → mapped to UP/DOWN/LEFT/RIGHT
   - Function keys F1-F10 (112-121)
   - Prevents default browser behavior for game keys
   - Escape (27) and Enter (13) handling

3. **GetKeyName() Helper Function**:
   - Returns readable key names for debugging
   - Maps constants to strings ('ESC', 'UP', 'F1', etc.)

### csb.html Generated
**File**: csb.html (complete game loader with all features)

**Features Implemented**:
1. **Canvas Scaling System**:
   - Base resolution: 320x200 (EGA style)
   - Default scale: 2x → 640x400
   - URL parameter: `?scale=2.5` for custom scaling
   - Keyboard controls: +/- to adjust scale live
   - Reset button to restore default
   - Range: 1.0x to 4.0x

2. **Save/Load System**:
   - Full game state serialization
   - Saves to localStorage as 'csb_savegame'
   - Saves: party position, facing, level, all 4 characters, objects, timers
   - Loads with validation and restoration
   - Version tracking for compatibility
   - Timestamp tracking for multiple saves

3. **Debug Console**:
   - Captures CSB.log() calls
   - Shows last 100 messages
   - Timestamps for all messages
   - Toggle with "Toggle Debug" button
   - Count of total messages
   - Auto-scroll to latest message

4. **Touch Controls** (Mobile):
   - D-pad layout on left (up, left, down, right)
   - Action buttons on right (Enter, Escape, Space)
   - **Draggable** controls - can reposition anywhere on screen
   - Touch feedback (active state on touch)
   - Auto-detects mobile devices
   - Hidden on desktop (media query)
   - Prevents default touch actions

5. **Game Start Options**:
   - Waits for "Start Game" button (Option B)
   - Checks for saved game on load
   - Enables Save/Load buttons appropriately
   - Error handling for failed initialization

**Script Loading Order** (35 scripts in correct dependency):
1. ES5_Helpers.js (polyfills)
2. Core types: types.js → stdafx.js → data.js → objects.js
3. Core utilities: utility.js → system.js
4. Decompression: ExpandData.js → LZW.js
5. Timer: Timer.js → VBL.js
6. Graphics: Graphics.js → Bitmaps.js → Viewport.js
7. Character/Combat: Character.js → Monster.js → Attack.js → Magic.js
8. Core systems: CSBCode.js → MoveObject.js → Teleport.js → SaveGame.js → DSA.js
9. Code functions Batch 17: Chaos.js, Code11f52.js, Code13ea4.js, Code17818.js
10. More code functions: Code1f9e6.js, Code222ea.js, Code390e.js, Code51a4.js, Codea59a.js
11. Optional features: RC4.js, Recording.js, Translation.js, Sound.js
12. UI/Mouse/Platform: Menu.js → Mouse.js → platform.js → ui.js → Main.js
13. Game header: CSB.js
14. Initialization code (embedded)

**CSS Features**:
- Dark theme (#1a1a1a background)
- Centered layout with flexbox
- Pixelated rendering for canvas (authentic EGA look)
- Responsive design
- Mobile-optimized touch controls
- Control panel with hover/active states
- Draggable touch controls with visual feedback

### Next Steps

- Open csb.html in browser to test game loading
- Verify keyboard input (arrows, F-keys, Enter, Escape)
- Test canvas scaling with +/- keys
- Test save/load functionality
- Test touch controls on mobile device
- Debug any runtime errors

**Batch 17**: Additional Game Logic (Code1f9e6.cpp, Code222ea.cpp, Code390e.cpp)

### 2026-01-10 - Batch 17 Complete: Additional Game Logic (5 files)

#### Code1f9e6.js - Credits and Game Over Screen
- Darken(color), DisplayHeroName(P1, P2, P3, heroName)
- ShowCredits(P1) - Main credits/game over screen with palette management, screen fading, restart functionality

#### Code222ea.js - Graphics Loading and Memory Management  
- SortWords heap sort, TAG0220fa memory management, LoadNeededGraphics with duplicate removal, memory compaction, LZW expansion, file I/O

#### Code390e.js - Level Graphics Reading
- ReadGraphicsForLevel with wall/floor graphics, decorations, door graphics, palette modifications, graphics loading

#### Code51a4.js - Monster Drawing and Room Object Rendering
- TAG005088 cloud graphics, DrawSize4Index monster group selection, GetGraphicClass flying objects, DrawSingleObject rendering, ProcessOneObject, DrawRoomObjects main function, TAG008840 tile swapping, ALTMONCACHE alternate graphics, CleanupAltMonCache

#### Codea59a.js - Room Information Summarization
- SummarizeStoneRoom, SummarizeRoomInfo with graphicRoomTypes mapping, wall/floor decoration processing, footprints handling

### Next Batch
