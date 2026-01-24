**For Chaos Strikes Back (CSB) on Atari ST**, the file formats for **DUNGEON.DAT** and **GRAPHICS.DAT** are **very similar** to those of Dungeon Master (DM), with only a few key differences. The overall structure remains almost identical (big-endian, same object types, tile formats, linking via next IDs, etc.), but there are version-specific and content-related variations.

### Key Differences from Dungeon Master (Atari ST versions)

- **Endianness** → Big-endian (same as DM Atari ST)
- **Checksum** → Present at the end of the file (16-bit word) in CSB Atari ST versions 2.0+ English editions. DM Atari ST 1.x had no checksum.
- **Text encoding / Fonts** → Uses the **"new" font** (unlike DM Atari ST 1.0–1.2 which use the "old" font).
  - Wall texts: item #120 in GRAPHICS.DAT (but updated/new version)
  - Messages/scrolls: item #557 (128 chars)
  - Escape codes 29/30 in text packing use updated tables (found in item #559 for Atari ST)
  - Minor bug in message escape code 2 table: code 0 displays '?' (should be '!', but shows empty char #78h)
- **Dungeon content & file usage** → Very important distinction!
  - **DUNGEON.DAT** contains only the **Prison** (the small 2-level area where you select your champions at the start)
  - The **main large dungeon** is stored in a saved game file called **MINI.DAT** (on Atari ST versions 2.0 and 2.1 English, ~32–33 KB, big-endian, with checksum)
- **Dungeon ID in header** → 
  - 8 = CSB Prison (DUNGEON.DAT)
  - 13 = main CSB dungeon (MINI.DAT)
  - (99 = Dungeon Master)
- **Number of maps** → 
  - Prison (DUNGEON.DAT): 2 maps
  - Main dungeon (MINI.DAT): 11 maps (the last one is usually empty/unused)
- **Compression** → Optional in CSB (most versions support compressed dungeons), unlike DM Atari ST 1.2 EN which does not.

### Parsing Instructions for Atari ST CSB (DUNGEON.DAT = Prison)

The structure is **identical** to the one I described previously for Dungeon Master Atari ST, with these adjustments:

1. **Header** (offset 0x0000, 44 bytes)
   - Word: Dungeon ID = **8** (for Prison) or **13** (for main dungeon in MINI.DAT)
   - Word: Size of global map data
   - Byte: Number of maps = **2** (Prison) or **11** (main)
   - Byte: Unused (0)
   - Word: Text data size (in words)
   - Word: Starting position & direction (Prison starts in selection area)
   - Word: Object list size (in words)
   - 16 words: Object type counts (doors, teleporters, texts, sensors, creatures, etc.) — much smaller numbers than DM main dungeon

2. **Map Definitions** → 16 bytes per map × 2 (Prison) or ×11 (main)
   - Same format: offsets, size (width-1, height-1, level), graphics sets, difficulty flags, door graphics

3. **Tile Object Indices / First Object IDs** → Same linked-list style

4. **Text Data** → Packed 5-bit codes per word (3 codes + 1 unused bit), uses **new font** tables
   - Codes 0–25 = A–Z, 26=space, 27=., 28=separator, 29/30=escape (use tables from GRAPHICS.DAT #559), 31=end

5. **Object Lists** → Same record sizes and formats as DM, but far fewer objects in Prison (e.g. fewer creatures, items)

6. **Global Map Data** → Concatenated tile bytes (type + graphics/decorations), much smaller total size

### GRAPHICS.DAT in CSB Atari ST (2.0 / 2.1 English)

- Almost identical to DM Atari ST 1.2/1.3, but with **updated/new font items**
- Key items remain the same:
  - #120 → Wall text font (36 chars, new version)
  - #557 → Message/scroll font (128 chars)
  - #559 → Door characteristics + **escape code tables** (critical for text decoding in CSB)
  - #558–#562 → Atari ST-specific tables (coordinates, actions, carry masks, etc.) — same as late DM Atari ST
- No major new items exclusive to CSB; changes are mostly in font data and escape tables

### Summary Table – Main Differences (Atari ST)

| Aspect                  | Dungeon Master (1.x Atari ST) | Chaos Strikes Back (2.x Atari ST)          |
|-------------------------|-------------------------------|--------------------------------------------|
| Endianness              | Big                           | Big                                        |
| Checksum at end         | No                            | Yes (English versions)                     |
| DUNGEON.DAT content     | Full dungeon                  | Only Prison (2 levels)                     |
| Main dungeon file       | DUNGEON.DAT                   | MINI.DAT (saved game format)               |
| Dungeon ID              | 99                            | 8 (Prison) / 13 (main)                     |
| Maps                    | Usually 14                    | 2 (Prison) / 11 (main)                     |
| Font used               | Old (1.0–1.2)                 | New (all CSB versions)                     |
| Text escape tables      | DM-specific                   | Updated (minor bug in message escape code) |
| Compression support     | No (1.2 EN)                   | Yes (optional)                             |

**Bottom line for parser generation**: You can use the same parsing code as for DM Atari ST 1.2, but:
- Check the dungeon ID in the header (8 or 13)
- Use the new font/escape tables from GRAPHICS.DAT item #559
- For the full CSB adventure, parse MINI.DAT instead of DUNGEON.DAT
- Always verify the checksum if present (simple 16-bit sum, usually)

The most detailed reference remains dmweb.free.fr (especially the dungeon file format page and per-version tables). Tools like DMute, CSBwin source, or CSBuild implement both formats and can serve as excellent reference implementations.

If you want me to focus on a specific part (e.g. MINI.DAT offsets, exact escape table values, or sample header from real CSB files), just let me know!