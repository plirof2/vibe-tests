# SGD Web Conversion - Migration Plan

## Original C Program (SGD) vs PHP Web Version

### C Program Features
- 13 different emulators support
- 14 file formats (Z80, SNA, TAP, TZX, MDR, VOC, SLT, SNP, SEM, LTP, SP, TRD, DSK, FDI)
- Complete database management (new, open, save, import, compress, validate, resort)
- Pokes/cheats system with editing and insertion
- TZX/TAP advanced operations (hardware types, archive info, BASIC viewing)
- 50+ configuration options
- Multiple display modes (screen, list, screenshot)
- Printing functionality

### PHP Web Version (Current)
- View and search games from DAT file
- Display all 19 game fields
- Show inlays, screenshots, descriptions
- Launch games in QAOP.js emulator (1 emulator only)
- Filter games by name, type, year
- Edit game entries (authentication required)
- Automatic timestamped backups
- Concurrency protection (mtime checking)
- SCR to PNG conversion

---

## Feature Migration Status

### ✅ IMPLEMENTED Features

#### Core Database
- ✅ Read games from DAT file
- ✅ Display all 19 game fields
- ✅ Filter games by name, type, year
- ✅ Edit game entries (authenticated users)
- ✅ Delete game entries (with confirmation and backup)
- ✅ Duplicate game entries (with auto-naming)
- ✅ Automatic timestamped backups before save/delete/duplicate
- ✅ Concurrency protection (mtime checking)

#### Display
- ✅ Show inlays (box scans)
- ✅ Show screenshots (SCR converted to PNG)
- ✅ Show info/description text files
- ✅ Click to expand images

#### Emulator Integration
- ✅ Launch games in QAOP.js emulator
- ✅ Launch games in JSSpeccy emulator
- ✅ Launch games in ZEsarUX emulator
- ✅ Multiple emulator selection dropdown
- ✅ Web-based emulator integration
- ✅ Configurable emulator URL patterns

#### Authentication
- ✅ Session-based authentication
- ✅ Edit user management
- ✅ Read-only access for visitors

---

### 🔄 PLANNED Features

#### Database Operations
- ❌ Create new database files
- ✅ Batch operations on selected entries

#### Emulator Support
- ❌ Add more web-based emulators (WebTZX, etc.)

#### Pokes/Cheats
- ✅ Basic poke viewer/editor UI
- ✅ Apply simple pokes to Z80 files (PHP implementation exists in pokesgd.php)

#### Display Options
- ✅ List view mode
- ✅ Toggle between screen/image/list views
- ✅ Memory selection (48K/128K dropdown)

---

### ❌ WILL NOT IMPLEMENTED

#### Database Operations
- ❌ **Import database from other sources** - Web environment doesn't support importing from external DOS/Windows formats
- ❌ **Compress games** - Compression tools are external utilities, not applicable to web deployment
- ❌ **Resort database** - PHP array sorting is sufficient
- ❌ **Find new games** - File system scanning is resource-intensive and less relevant for web

#### Emulator Support
- ❌ **12 emulators missing (Z80, JPP, WARA, X128, WSPE, ZX, SPAN, ZX32, R80, RUS, YUD, RSPE)** - These are DOS/Windows emulators. We will support some other Web-based emulators instead (JSSpeccy, ZEsarUX, WebTZX, etc.)

#### Advanced File Operations
- ❌ **Insert Hardware Type blocks** - TZX hardware block editing requires specialized binary editing tools
- ❌ **Call external tools (TAPER, etc.)** - Web environment cannot execute external DOS/Windows utilities

#### Configuration System
- ❌ **ALL 50+ configuration options missing** - Web deployment environment is fundamentally different from DOS application. Configuration will be simplified to web-appropriate settings only:
  - Not needed: Printer config, sound mixer, custom palettes, flash emulation, joystick detection
  - Simplified: Basic display preferences, emulator paths only

#### Validation System
- ❌ **Validate database integrity** - PHP file operations don't require DOS-style validation
- ❌ **Validate file existence** - Optional feature, can be added if needed
- ❌ **Check emulator compatibility** - Simplified web emulators don't require complex compatibility checking

#### Print
- ❌ **Print games list** - Web browsers have native print functionality (Ctrl+P), no need for custom print feature

---

## Rationale for Excluded Features

### Web vs Desktop Architecture
The original SGD was a **DOS desktop application** with:
- Direct file system access
- Ability to execute external programs
- Direct hardware control (sound mixer, joysticks)
- Multiple legacy emulator integrations

The web version is a **PHP web application** with:
- Browser-based interface
- Web-only file access
- No external program execution capability
- Simplified emulator integration (JS-based emulators only)

### Technical Constraints
1. **No External Tools**: Cannot run DOS/Windows utilities like TAPER, compressor tools
2. **No Direct Hardware Access**: Sound mixer, joysticks not applicable in browser
3. **Simplified Configuration**: Web apps don't need printer config, custom palettes, etc.
4. **Emulator Limitations**: Only web-based emulators (JavaScript emulators) can be integrated

### Target Use Case
The web version is designed for:
- **Viewing and browsing** ZX Spectrum game databases
- **Basic editing** of game entries
- **Playing games** via web-based emulators
- **Managing inlays, screenshots, and descriptions**

It is NOT designed to replace the full-featured SGD desktop application for power users who need:
- TZX/TAP advanced editing
- Multiple DOS emulator support
- File compression tools
- Complex configuration management

---

## Remaining Work

### Priority 1 - Core Features
- [x] Delete game entries
- [x] Duplicate game entries
- [x] Multiple web-based emulator support (JSSpeccy, ZEsarUX, etc.)
- [x] Emulator selection dropdown
- [x] Poke editor UI

### Priority 2 - Display Enhancements
- [x] List view mode
- [x] Toggle view modes
- [x] Memory selection dropdown
- [x] Better filtering options

### Priority 3 - Nice to Have
- [x] Batch operations (select multiple games)
- [x] Import/export to CSV/JSON
- [x] Advanced search (year range, memory size, etc.)
- [x] Dark mode toggle

---

## Notes

- The original C codebase is ~18,000 lines across multiple modules
- Current PHP implementation is ~2,500 lines (single-file)
- Approximately **50% of original functionality is not implemented** (improved from 70%)
- Web version is intentionally simplified for web deployment use case
- All Priority 1, 2, and 3 features from the migration plan have been implemented
