# 6-7 Dungeon Crawler - Game Rules

## Overview
Clear all cells on a 10x10 grid by clicking numbers in sequence, strategically transforming the grid as you progress.

## Game Mechanics

### Phase 1: Number Progression (1 → 2 → 3 → 4 → 5 → 6 → 7)

**Starting the Game:**
- First click MUST be a cell with value **1**
- Clicking a non-1 cell first will result in a penalty

**Sequence Rules:**
- Click cells in ascending order: 1 → 2 → 3 → 4 → 5 → 6 → 7
- Each click must follow movement rules (see below)

**Grid Transformations:**
When you click a number N, all cells containing (N-1) transform:
- Click **2**: All **1**s become **3**
- Click **3**: All **2**s become **4**
- Click **4**: All **3**s become **5**
- Click **5**: All **4**s become **6**
- Click **6**: All **5**s become **7**
- Click **7**: All **6**s become **empty**

**Cell Disappearance:**
- 6 and 7 become **empty** when clicked (following game rules)
- Empty cells remain empty until next level (NOT reset during stuck/reset)

### Phase 2: Alternation Mode (6 ↔ 7)

**Entering Phase 2:**
- After clicking 7, remaining cells are only 6s and 7s
- Enter alternating mode: click 6 then 7 then 6 then 7...

**Gameplay in Phase 2:**
- Click **6**: The clicked 6 cell AND the previous 7 cell become empty
- Click **7**: The clicked 7 cell AND the previous 6 cell become empty
- No grid transformations in Phase 2 - just clear cells in pairs
- Each move clears 2 cells: the clicked cell and the cell you were on before

### Movement Rules

**Valid Moves:**
- Adjacent orthogonally: up, down, left, or right (1 cell away)
- OR exactly 2 squares diagonal

**Invalid Moves:**
- More than 2 squares in any direction
- Adjacent diagonal (1 square) - NOT allowed

**Visual Indicators:**
- Green glow = valid move
- Dimmed with red border = invalid move

### Stuck / Reset Rules

**When You're Stuck:**
- If NO valid moves exist for the expected number
- Game displays "STUCK!" warning

**How to Reset:**
- Click ANY cell on the grid
- That cell becomes value **1**
- ALL non-empty cells reset to random values 1-7
- Next expected number becomes **2**
- Continue Phase 1 from that cell

## Scoring

**Points System:**
- Points = value of clicked cell
- **1 point** for clicking 1
- **2 points** for clicking 2
- ...
- **7 points** for clicking 7

**Level Progression:**
- Score carries over between levels
- Higher numbers = higher points
- Plan strategically to maximize score

## Winning & Levels

**Win Condition:**
- Clear ALL cells (all become empty)
- Progress to next level

**Level System:**
- Track level number
- Each level starts with fresh random grid
- Goal is to achieve highest total score

## Visual Guide

**Number Colors:**
- **1, 2, 3** → Green (lower numbers)
- **4, 5** → Pink (mid numbers)
- **6** → Gold (high value)
- **7** → Red (highest value)

**UI Elements:**
- **Level** - Current level number
- **Score** - Total points earned
- **Expected** - Next number to click
- **Progress bar** - Cells cleared percentage

## Tips & Strategy

1. **Plan ahead:** Look at where clicking will transform numbers
2. **Maximize high numbers:** Try to click 6s and 7s when possible for more points
3. **Watch transformations:** Remember that clicking N affects all (N-1) cells
4. **Don't get stuck:** Keep an eye on available moves before clicking
5. **Phase 2 is limited:** Once you reach 6↔7 mode, there's no going back

## Penalties

- **Wrong number:** Shake animation + message
- **Invalid move:** Shake animation + message
- No point penalties, just move restrictions
