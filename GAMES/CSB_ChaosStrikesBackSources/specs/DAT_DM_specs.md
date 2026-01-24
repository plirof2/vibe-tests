Here are detailed parsing instructions for the **Atari ST versions** of **DUNGEON.DAT** (Dungeon Master / Chaos Strikes Back dungeon files) and **GRAPHICS.DAT**, based primarily on the comprehensive documentation from dmweb.free.fr (Dungeon Master Encyclopaedia).  

These files are **big-endian** (most significant byte first for words), with no checksum in original Dungeon Master 1.x Atari ST versions, and no compression support in DM 1.2 EN Atari ST.

### DUNGEON.DAT – Detailed Structure (Atari ST – Big Endian)

This file describes the dungeon layout, objects, texts, etc. The structure is very similar across platforms, with the main difference being big-endian byte order on Atari ST.

**General notes:**
- All multi-byte values are **big-endian** words (2 bytes) unless specified otherwise.
- Offsets are given in hex (and decimal) based on the original Dungeon Master Atari ST 1.2 EN example (~33KB file).
- Many sections are arrays of fixed-size records for each object type (doors, creatures, etc.).
- Object linking uses "Next ID" words (linked lists ending with FFFEh or similar).
- Text encoding: Packed 5-bit codes per word (3 codes + 1 unused bit).

**Step-by-step parsing order:**

1. **Header (offset 0x0000, 44 bytes)**
   - Word (2 bytes): Dungeon ID / random seed (usually 0x0063 = 99 for DM)
   - Word: Size of global map data (bytes)
   - Byte: Number of maps (e.g., 14 in DM)
   - Byte: Unused (0)
   - Word: Text data size (in words; multiply by 2 for bytes)
   - Word: Starting party position & direction  
     - Bits 11-10: Direction (0=N, 1=E, 2=S, 3=W)  
     - Bits 9-5: Y  
     - Bits 4-0: X
   - Word: Object list size (in words; multiply ×2 for bytes)
   - 16 words: Counts of objects per type (doors, teleporters, texts, sensors, creatures, weapons, clothes, scrolls, potions, containers, misc, unused×3, projectiles, clouds)

2. **Map Definitions (offset ~0x002C, 16 bytes per map)**
   - For each map (number from header):  
     - Word: Offset of map data (relative to start of global map data)  
     - Word: Unused (0 in DM/CSB)  
     - Word: Unused  
     - Byte: Map offset X  
     - Byte: Map offset Y  
     - Word: Map size + level info  
       - Bits 15-11: Height-1  
       - Bits 10-6: Width-1  
       - Bits 5-0: Level number  
     - Word: Graphics sets (floor/wall decorations, main floor/wall)  
     - Word: Difficulty + other flags  
     - Word: Door graphics indices (from GRAPHICS.DAT item 559)

3. **Tile Object Indices (offset ~0x010C)**
   - One word per column (across all maps) – cumulative count of tiles containing objects.

4. **First Object IDs per Tile (offset ~0x043E)**
   - Words: First object ID for each tile with objects  
     - Bits 15-14: Position on tile (00=NW, 01=NE, 10=SW, 11=SE)  
     - Bits 13-10: Category (0=door ... 10=misc)  
     - Bits 9-0: Object index within category  
   - Linked via "next" pointer in each object record.

5. **Text Data (offset ~0x115C)**
   - Packed words (size from header).  
   - Each word: 3×5-bit codes (MSB first, 1 bit unused)  
   - Code meanings: 0-25 = A-Z, 26=space, 27=., 28=separator, 29/30=escape (platform-specific tables in GRAPHICS.DAT item 559), 31=end  
   - Includes wall texts, messages, scrolls, champion names/titles/stats/skills (hex-encoded for champions).

6. **Object Lists (variable offsets after texts)**
   - **Doors** – 4 bytes each: next ID, attributes (destructible, type, ornate)  
   - **Teleporters** – 6 bytes each  
   - **Texts** – 4 bytes each  
   - **Sensors** – 8 bytes each (very complex; types 0-18 for floor/wall triggers, generators, etc.)  
   - **Creatures** – 16 bytes each (type 0-24, hit points, positions, flags)  
   - **Weapons / Clothes / Scrolls / Potions / Containers / Misc** – 4-8 bytes each (attributes, type, charges, etc.)

7. **Global Map Data (offset ~0x5250)**
   - Concatenated map tile data.  
   - Each tile: 1 byte for type (walls, floor, etc.) + additional bytes for graphics/decorations.

### GRAPHICS.DAT – Parsing Instructions (Atari ST Specific)

This file contains graphics, palettes, fonts, item properties, coordinates, and Atari ST-specific data tables (many items 558–562 are Atari ST only – Amiga versions have this data in the executable).

**General structure:**
- Header (usually small) + array of items.
- Each item starts with:  
  - Word: Size (bytes)  
  - Data follows (raw graphic data in Atari ST planar format, palettes, tables, coordinates, etc.)
- Important items for parsing dungeon-related content (especially text and doors):

**Key items for dungeon parsing:**

- **Item #120** – Old font (36 chars) used for wall texts in DM Atari ST 1.x
- **Item #557** – Font for messages/scrolls (128 chars)
- **Item #559** – Door characteristics + escape code tables for text decoding (critical for Atari ST text parsing)
  - Contains door types, ornate numbers, weights, copy protection values, escape tables for codes 29/30
- **Item #558** – Monster/creature coordinates (for drawing)
- **Item #560–562** – Actions/spells, keyboard/mouse regions, carry masks (Atari ST specific)

**Graphic format notes (Atari ST planar):**
- Most images: 4-bit planar (16 colors), low-resolution (320×200 screen mode).
- Palette: Usually 16-color words (ST format: bits 0-3=blue, 4-7=green, 8-11=red, 12-15=unused).
- Coordinates: Many items store X/Y/width/height for blitting monsters, effects, etc.

**Parsing recommendations for AI agent:**
1. Read entire file into memory (big-endian aware).
2. Parse item headers sequentially (size → data).
3. For DUNGEON.DAT: Follow the sequential offset-based structure above.
4. Handle text decoding with escape tables from GRAPHICS.DAT #559.
5. Use planar-to-RGB conversion routines for graphics (common Atari ST graphics libraries exist).
6. Validate counts from header against actual object records.

The most complete and authoritative source remains the dmweb.free.fr documentation (especially the detailed-file-structure page and per-item breakdowns for GRAPHICS.DAT). Many community tools (DMute, CSBuild, CSBwin source) implement this format and can serve as reference code.

If you have a sample .DAT file, you can cross-check offsets with a hex editor. Let me know if you need more focus on a particular section (e.g., sensor types or text escape handling)!