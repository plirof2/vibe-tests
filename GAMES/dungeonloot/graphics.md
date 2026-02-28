# Graphics Research Documentation

## Overview
Research on 16x16 pixel art sprites for Dungeon Loot game, focusing on professional-quality designs inspired by popular asset packs and tutorials.

## Current Game Sprites (10 total)
1. **goblin** - Enemy
2. **skeleton** - Enemy  
3. **zombie** - Enemy
4. **weapon_common** - Iron axe
5. **weapon_rare** - Blue steel axe
6. **weapon_legendary** - Golden axe
7. **key** - Gold key
8. **exit** - Wooden door
9. **treasure** - Gold chest
10. **empty** - Stone floor

## Research Sources

### Asset Packs Analyzed
1. **Undead Asset Pack [16x16]** by DeepDiveGameStudio
   - 45+ undead sprites with idle animations
   - Uses Matt36 color palette
   - Free basic tier available
   - License: Can use commercially, edit, but not resell

2. **Dungeon Crawler Pixel Art Asset Pack** by Anokolisa
   - 500+ sprites, 3 heroes, 8 enemies, 50 weapons
   - Permanently free
   - Top-down perspective
   - Includes animations (idle, walk, attack, death)

3. **Weapons Asset (16x16)** by DantePixels
   - 240+ weapon sprites
   - Swords, axes, shields, staves, bows
   - Free for commercial use

4. **16x16 RPG Item Pack** by Alex's Assets
   - 72 sprites using DawnBringer 32-color palette
   - Black outlines on all sprites
   - CC0 license

5. **Skeleton Sprite Pack** by Jesse Munguia
   - Multiple animation frames
   - Free for commercial use
   - High quality 16x16 skeleton

6. **Treasure Chests 16x16** by Blarumyrran (OpenGameArt)
   - CC0 license
   - Multiple chest variations
   - Wood and metal designs

## Tutorial Reference
**16x16 Pixel Art Tutorial** by iLKke (Photon Storm)
- Step-by-step guide for creating professional 16x16 sprites
- 5-step process: outlines → base colors → shadows → outline colors → final
- Shows frog sprite creation with actual pixel examples
- Emphasizes: clear silhouettes, readable at small size, volume over detail

## Design Principles Found

### Sprite Characteristics
- **Size**: Strictly 16x16 pixels
- **Outline**: 1-pixel black/dark outline around sprites
- **Colors**: 3-4 colors per sprite (shadow, base, highlight, accent)
- **Silhouette**: Clear, immediately recognizable shapes
- **Shading**: Simple 2-3 tone shading

### Color Palettes Used by Professionals
1. **Matt36** - Used by DeepDiveGameStudio
2. **DawnBringer 32** - Popular for RPG items
3. **Pico8** - Limited but effective
4. **ZX Spectrum** - Retro 8-bit style

### Enemy Design Patterns

#### Goblins (DeepDiveGameStudio style)
- **Colors**: Green body (3 shades), red eyes, sharp teeth
- **Features**: Big pointy ears, hunched posture, angry expression
- **Silhouette**: Distinctive ear shape immediately recognizable
- **Structure**: Round head, wider at ears, tapering down

#### Skeletons (Jesse Munguia style)
- **Colors**: White/gray bones, black eye sockets
- **Features**: Hollow eyes, visible ribcage, skull head
- **Silhouette**: Round skull with rectangular body
- **Structure**: Skull top, eye holes, jaw, ribcage lines

#### Zombies (Roguelike style)
- **Colors**: Rotting green/gray, tattered brown clothes
- **Features**: Vacant eyes, arms forward, torn clothing
- **Silhouette**: Lurching posture, asymmetrical
- **Structure**: Droopier than skeleton, clothing details

### Item Design Patterns

#### Weapons (DantePixels style)
- **Common**: Iron gray + brown wood
- **Rare**: Blue steel + silver accents
- **Legendary**: Gold + glowing gem/orb
- **Structure**: Clear blade + handle separation
- **Blade**: Wider at top, tapering to handle
- **Handle**: Straight shaft, distinct from blade

#### Key (Classic skeleton key)
- **Shape**: Circular bow + straight shaft + teeth at bottom
- **Colors**: Gold with bright highlight
- **Structure**: Ring top, straight middle, notched bottom

#### Chest (Blarumyrran style)
- **Shape**: Rectangular box with curved top
- **Details**: Metal bands, centered lock
- **Colors**: Wood brown + gold accents
- **Structure**: Box body, lid line, metal reinforcements

#### Door (Dungeon style)
- **Structure**: Frame + panels + handle
- **Colors**: Wood tones + gold/brass handle
- **Style**: Medieval wooden door with panels

## Implementation Notes

### Current graphics2.js Status
- Contains all 10 required sprites
- Uses expanded color palette (38 colors)
- Each sprite has proper shading and outlines
- No blank or duplicate designs
- Based on actual professional asset pack designs

### Color Mapping Strategy
- 0: transparent
- 1-6: Goblin (outline, body, face, eyes, mouth, teeth)
- 7-9: Skeleton (dark, base, light)
- 10-13: Zombie (dark, body, light, highlight)
- 14-17: Common Axe (dark iron, iron, wood, wood light)
- 18-21: Rare Axe (dark blue, blue, handle, handle light)
- 22-26: Legendary Axe (dark gold, gold, gem, handle, handle light)
- 27-28: Key (dark gold, gold)
- 29-31: Exit (frame, door, handle)
- 32-36: Treasure (dark wood, wood, bands, lock, shadow)
- 37-38: Empty (stone dark, stone light)

## Sprite Design Details

### Goblin (16x16)
```
Row 0: [0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0] - Top outline
Row 1: [0,0,0,1,2,2,2,2,2,2,1,0,0,0,0,0] - Ears start
Row 2-3: Body expansion with ears
Row 4-5: Face with eyes (3=eye color)
Row 6-7: Red eyes (4=red)
Row 8-9: Mouth area (5=pink, 6=teeth)
Row 10-13: Body tapering
Row 14: Feet
```

### Skeleton (16x16)
```
Row 0-1: Skull top (7=dark, 8=bone)
Row 2-3: Skull expansion
Row 4-5: Eye holes (0=black/transparent)
Row 6-7: Jaw and teeth area
Row 8-9: Neck/upper body
Row 10-11: Ribcage (7=dark lines)
Row 12-13: Lower body
Row 14: Feet
```

### Zombie (16x16)
```
Row 0-1: Head outline (9=dark green)
Row 2-3: Head expansion (10=rotting green)
Row 4-5: Vacant eyes (11=eye sockets)
Row 6-7: Face details
Row 8-9: Tattered clothes start (12=clothing)
Row 10-11: Ribcage showing (13=bone highlight)
Row 12-13: Body
Row 14: Feet
```

### Axe Design (All Versions)
```
Rows 0-4: Blade (tapering design)
  - Wide at top (rows 2-3)
  - Narrow at bottom (row 4)
Rows 5-11: Handle (straight shaft)
Rows 12-13: Handle end/grip

Common: 14=dark iron, 15=iron, 16=wood, 17=wood light
Rare: 18=dark blue, 19=blue steel, 20=blue handle, 21=light
Legendary: 22=dark gold, 23=gold, 24=gem, 25=handle, 26=light
```

## Future Additions Needed
Based on CSS file analysis, additional sprites needed:
- Shields (common, rare, legendary)
- Wands (fire, ice, lightning, healing)
- More enemy variations
- Potions/items

## Next Steps
1. Review current sprite quality with user
2. Add missing sprites (shields, wands)
3. Test rendering in view.html
4. Fine-tune colors and shapes based on feedback

## References
- DeepDiveGameStudio: https://deepdivegamestudio.itch.io/undead-asset-pack
- Anokolisa: https://anokolisa.itch.io/dungeon-crawler-pixel-art-asset-pack
- DantePixels: https://dantepixels.itch.io/weapons-asset-16x16
- Alex's Assets: https://alexs-assets.itch.io/16x16-rpg-item-pack
- Jesse Munguia: https://jesse-m.itch.io/skeleton-pack
- Blarumyrran: https://opengameart.org/content/treasure-chests-32x32-and-16x16
- Photon Storm Tutorial: https://photonstorm.com/art/tutorials-art/16x16-pixel-art-tutorial
- OpenGameArt: https://opengameart.org/content/16x16-basic-sword-sprites
