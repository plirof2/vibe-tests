# Space Explorer - Game Documentation

## Game Overview

**Space Explorer** is a turn-based grid-based space exploration game where players scan planets, establish colonies, and build a galactic empire through strategic resource management.

## Game Goal

The primary objective is to become the most powerful space empire by:
- Exploring the galaxy and discovering new planets
- Scanning planets to reveal their properties
- Colonizing planets to gather resources
- Upgrading your ship and technology
- Completing missions for rewards
- Building a thriving galactic empire

## How to Play

### Starting the Game

1. Open `index.html` in a web browser
2. You begin with:
   - **Level 1** explorer
   - **500 gold** to spend on upgrades
   - **100 minerals**, **200 energy**, **10 rare resources**
   - A **spaceship** with scanning, colonization, and harvesting abilities

### The Galaxy Grid

The main game area is an **8x8 galaxy grid**. Each cell represents a sector of space that may contain:
- **Stars** - Celestial bodies (cannot be visited)
- **Planets** - Colonizable worlds with resources
- **Empty space** - Free to move through

- **Click on a planet** to see its detailed information
- Your current position is marked with a **green border**

### Actions

#### Scan
- Costs **10 energy**
- Reveals planets within scanning range
- Discovers planet properties: type, temperature, atmosphere, gravity, resources
- May discover alien life (15% chance)

#### Move
- Costs **5 energy per tile**
- Move to adjacent sectors (North, East, South, West)
- Exploring new sectors reveals what's there

#### Colonize
- Costs **30 energy**
- Establishes a colony on the current planet
- Requires appropriate technology level for the planet's atmosphere
- Colonized planets produce resources each turn
- Can be upgraded up to level 5

#### Harvest
- Costs **15 energy**
- Collects resources from the current planet
- Resources go into your ship's cargo

#### Next Turn
- Regenerates **20 energy** for your ship
- All colonized planets produce resources
- Check mission progress

### Planet Types

| Type | Special Traits |
|------|----------------|
| **Terran** | Good minerals and food |
| **Volcanic** | High energy and minerals, low food |
| **Ice** | High energy and rare resources, low food |
| **Gas** | Very high energy, no minerals or food |
| **Barren** | Minimal resources |

### Atmosphere & Colonization

Different atmospheres require different technology levels:

| Atmosphere | Required Tech Level |
|------------|---------------------|
| Breathable | 1 (automatic) |
| Thin | 2 |
| Dense | 3 |
| Toxic | 4 |
| Corrosive | 5 |
| None | 6 |

### Resources

- **Minerals** - Used for building and upgrades
- **Energy** - Powers your ship and colony
- **Rare** - Valuable for advanced technology
- **Artifacts** - Obtained from special missions

### Ship Upgrades

Purchase upgrades from the Ship Shop using gold:

| Upgrade | Cost | Effect |
|---------|------|--------|
| Engine Upgrade | 200 | +1 Movement range |
| Scanner Upgrade | 250 | +1 Scanning range |
| Cargo Expansion | 300 | +50 Cargo capacity |
| Energy Core | 350 | +50 Max energy |

### Technology Tree

Research points from missions and colonization unlock new technologies:

| Technology | Required Level | Effect |
|------------|---------------|--------|
| Atmospheric Processing | 2 | Colonize toxic atmospheres |
| Deep Space Sensors | 3 | Increase scanning range |
| Advanced Life Support | 4 | Colonize thin atmospheres |
| Warp Drive | 5 | Increase movement range |
| Planetary Terraforming | 6 | Colonize dense atmospheres |
| Exotic Matter Harvesting | 7 | Increase rare resource yield |
| Diplomatic Programs | 8 | Unlock alien diplomacy |

### Missions

Generate new missions to earn rewards:
- **Explore** - Travel to a specific sector
- **Colonize** - Establish a colony on a planet
- **Harvest** - Collect specific resources
- **Research** - Study special planet features
- **Rescue** - Recover lost probes

Mission rewards include:
- Experience (levels up your explorer)
- Gold
- Research points (advances technology)
- Bonus resources

### Progression

1. **Explore** - Scan and discover planets
2. **Colonize** - Establish colonies on suitable worlds
3. **Harvest** - Gather resources to fund upgrades
4. **Research** - Advance your technology
5. **Expand** - Build a galactic empire

## Controls

- **Click planet** - View planet information
- **Action buttons** - Perform actions (Scan, Move, Colonize, Harvest)
- **Next Turn** - Advance time and collect production
- **Ship Shop** - Buy ship upgrades
- **Tech Tree** - View available technologies
- **New Mission** - Get a new mission

## Tips for Success

1. **Scan first** - Always scan planets before attempting to colonize
2. **Match atmosphere** - Ensure you have the right tech level
3. **Manage energy** - Don't get stranded without energy
4. **Complete missions** - They provide valuable rewards
5. **Upgrade wisely** - Focus on what you need most
6. **Build colonies** - They generate passive income
7. **Research** - Higher tech level = more colonization options

## Winning the Game

There is no explicit "win" condition - the game is designed for continued play. Aim to:
- Discover all planet types
- Colonize planets with all atmosphere types
- Complete all technology research
- Build the ultimate galactic empire!
