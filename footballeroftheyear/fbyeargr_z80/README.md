# FB Year - Football Management Game

A web-based football management game inspired by the ZX Spectrum classic "FbYearGR.z80" from 1980.

## About

This is a modern web recreation of a ZX Spectrum football management game. The original was discovered in a Z80 snapshot file (FbYearGR.z80) containing:

- **245+ football teams** from multiple leagues:
  - English Premier League (Man Utd, Liverpool, Arsenal, Chelsea, etc.)
  - Greek League (Olympiakos, Panathinaikos, PAOK, AEK, etc.)
  - European Teams (Real Madrid, Barcelona, Juventus, AC Milan, etc.)
  - National Teams (England, Brazil, Argentina, Germany, etc.)

- **Game features**:
  - Team selection
  - Match simulation
  - League standings
  - Season progression
  - Retro ZX Spectrum styling

## Screenshots

The game features:
- Authentic ZX Spectrum visual style (black background, bright colors)
- Team selection interface
- League standings table
- Match simulation with real-time events
- Results tracking

## How to Play

1. **Open the game**: Open `index.html` in a web browser
2. **Select a league**: Choose from English Premier, Greek League, European Cup, or All Teams
3. **Pick your team**: Select the team you want to manage
4. **Play matches**:
   - Click "NEXT WEEK" to simulate all matches
   - Click "PLAY MATCH" to play your team's game specifically
   - Click "RESULTS" to see recent match results
5. **Manage your team**: Watch your team climb the standings!

## Game Mechanics

- **Points system**: 3 points for a win, 1 point for a draw
- **Standings**: Sorted by points, then goal difference, then goals scored
- **Seasons**: Each season runs for (number of teams - 1) weeks
- **Match simulation**: Based on random factors with realistic score ranges

## Files

- `index.html` - Main game interface
- `style.css` - ZX Spectrum styling
- `teams.js` - Team database (245+ teams)
- `game.js` - Game logic and simulation engine

## Technical Details

### Original Z80 File Analysis

The original game was extracted from `FbYearGR.z80` (34,171 bytes):
- **Format**: Z80 v1 snapshot (uncompressed)
- **Structure**: Partial 48K ZX Spectrum memory dump
- **Memory range**: 0x4000 - 0xC55F (33.3 KB)
- **Team data**: Located at addresses 0x4676 - 0x5100
- **Screen data**: 6,506 non-zero bytes in screen memory area

### Disassembly Process

1. Extracted Z80 header and memory dump
2. Located team names in memory (9-character strings)
3. Categorized teams by league
4. Analyzed game structure and logic
5. Recreated game mechanics in JavaScript

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (responsive design)

## Controls

- Use mouse to click buttons
- Keyboard buttons shown on screen (for ZX Spectrum authenticity)

## Future Enhancements

Possible improvements:
- Player stats and transfers
- Cup competitions
- Save game functionality
- More detailed match commentary
- Team budget management

## Credits

- **Original game**: Unknown ZX Spectrum programmer (1980)
- **Web port**: Modern recreation from Z80 disassembly
- **Team data**: Extracted from original FbYearGR.z80 file

## License

This is a fan-made recreation for educational purposes. The original ZX Spectrum game and team names remain property of their respective owners.

---

Enjoy managing your football team in retro style! ⚽🏆