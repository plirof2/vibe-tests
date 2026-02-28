# Obstacles Implementation Documentation

## Overview
Added randomly placed obstacles (1-5 per round) to the RoboJS battle arena. Obstacles are rectangular blocks that robots and bullets collide with.

## Files Modified

### 1. js/duel.js

#### Added Obstacle Array
- **Line 45**: Added `this.obstacles = [];` to the Duel constructor to store obstacle rectangles

#### Modified startRound()
- **Lines 76-110**: Added `this.generateObstacles();` call at the beginning of `startRound()`
- Updated robot placement logic to check for obstacle collisions:
  - Added obstacle overlap check in the `do-while` loop (lines 87-92)
  - Robots now cannot spawn on top of obstacles

#### Added generateObstacles()
- **Lines 112-152**: New function that generates 1-5 random obstacles per round
- **Features**:
  - Random obstacle count between 1-5 (inclusive)
  - Random dimensions: width/height between 50-150 pixels
  - Random placement within safe zone (100px from edges)
  - Obstacle overlap prevention (obstacles don't spawn on top of each other)
  - Maximum 100 placement attempts per obstacle to avoid infinite loops

#### Modified updateBulletsAndTick()
- **Lines 177-191**: Added bullet-obstacle collision detection
  - Iterates through all bullets and obstacles
  - Triggers `bulletHitWall()` when bullet hits obstacle
  - Bullets explode on impact

#### Modified draw()
- **Lines 322-332**: Added obstacle rendering
  - Draws obstacles with:
    - Main fill color: `rgba(100, 100, 110, 0.8)` (dark gray with transparency)
    - Border stroke: `rgba(50, 50, 60, 0.9)` (darker gray)
    - Border width: 3px
    - 3D effect: Inner rectangle with `rgba(70, 70, 80, 0.6)`

### 2. js/robotHandler.js

#### Modified advanceRobot()
- **Lines 236-248**: Added robot-obstacle collision detection
  - After wall collision check, tests obstacle collisions
  - If robot overlaps with any obstacle:
    - Robot steps back until free of obstacle
    - Robot takes damage based on velocity: `Math.max(Math.abs(this.velocity) * 0.5 - 1, 0)`
    - Robot stops immediately
    - Bot receives `HIT_WALL` message (same as wall collision)

## Technical Details

### Obstacle Generation Parameters

```javascript
var numObstacles = Math.floor(getRandom(1, 6));  // 1 to 5 obstacles
var width = getRandom(50, 150);                   // 50-150px wide
var height = getRandom(50, 150);                  // 50-150px tall
var x = getRandom(100, this.width - width - 100); // 100px buffer from edges
var y = getRandom(100, this.height - height - 100);
```

### Collision Detection

#### Robot-Obstacle Collision
- Uses `Rect.overlaps()` method from utils.js
- Checks if robot's bounding box overlaps with obstacle rectangle
- Robot steps back one movement at a time until no overlap

#### Bullet-Obstacle Collision
- Uses `Rect.isInside()` method
- Checks if bullet point (x, y) is inside obstacle rectangle
- Bullet explodes on first contact

### Obstacle Lifecycle

1. **Round Start**: `startRound()` calls `generateObstacles()`
2. **Placement**: Obstacles placed with 100px buffer from arena edges
3. **Robot Spawning**: Robots placed to avoid obstacle overlap
4. **Gameplay**: Obstacles persist throughout the round
5. **Next Round**: New obstacles generated (not reused)

## Visual Appearance

### Obstacle Styling
- **Outer rectangle**: Dark gray (#64646e) with 80% opacity
- **Border**: Darker gray (#32323c) with 90% opacity, 3px width
- **Inner rectangle**: Medium gray (#464650) with 60% opacity, 5px inset
- Creates a 3D-like block effect

## Bot API

### Messages Sent to Bots
- When robot hits obstacle: `HIT_WALL` (same as wall collision)
- No new message types added

### Bot Behavior
- Bots cannot distinguish between wall and obstacle hits
- Both cause damage and stop the robot
- Existing bot code should handle obstacles without modification

## Key Numbers

| Parameter | Value | Description |
|-----------|-------|-------------|
| Min obstacles | 1 | Minimum obstacles per round |
| Max obstacles | 5 | Maximum obstacles per round |
| Min obstacle size | 50x50 | Smallest obstacle dimensions |
| Max obstacle size | 150x150 | Largest obstacle dimensions |
| Edge buffer | 100px | Distance from arena edge |
| Max placement attempts | 100 | Per obstacle to find valid position |
| Bullet collision | Immediate | Bullet explodes on contact |
| Robot damage | velocity * 0.5 - 1 | Damage on collision |

## Testing Considerations

### Edge Cases Handled
- Obstacles cannot overlap each other
- Robots cannot spawn inside obstacles
- Obstacles cannot spawn outside arena
- Maximum placement attempts prevent infinite loops
- Multiple obstacles can exist per round

### Potential Issues
- Very dense obstacle layouts may trap bots
- Random placement may create unfair advantages
- Bots with simple AI may get stuck behind obstacles

## Future Enhancements

Possible improvements:
1. Make obstacle count configurable via URL parameter
2. Add obstacle shapes beyond rectangles (circles, triangles)
3. Destructible obstacles
4. Moving obstacles
5. Obstacle textures instead of solid colors
6. Different obstacle types with different properties

## Implementation Date
February 1, 2026

## Files Changed
- `js/duel.js` - Main obstacle logic
- `js/robotHandler.js` - Robot-obstacle collision

## Files Not Modified
- `js/utils.js` - Already had Rect class with needed methods
- `js/main.js` - No changes needed
- `index.html` - No changes needed
- `css/main.css` - No changes needed
