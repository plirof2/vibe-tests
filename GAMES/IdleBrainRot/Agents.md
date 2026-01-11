# Agents.md

## Overview
This document provides instructions for an AI agent to generate a vanilla JavaScript (ES5-compatible) idle game based on the "Brain Rot" theme. The game, titled **Brain Rot Stealer**, is an idle clicker where players accumulate "brain rot" points over time. The core mechanic involves stealing or acquiring "brainrot characters" to boost production. Players can win through luck-based events (e.g., random drops) or by purchasing/acquiring characters using accumulated brain rot points.

The game must be built using pure vanilla JavaScript (ES5 syntax only—no ES6+ features like arrow functions, let/const, or classes). Use basic HTML for the structure and CSS for minimal styling if needed. The AI agent should parse this file and the project folder to generate the necessary files (e.g., `index.html`, `script.js`).

### Game Mechanics
- **Idle Progression**: Brain rot points generate automatically over time (e.g., 1 point per second base rate).
- **Clicking**: Players can click a main button to manually gain brain rot points.
- **Characters**: Players acquire "brainrot characters" to multiplier production. Acquisition methods:
  - **Buy**: Spend brain rot points to purchase characters.
  - **Luck**: Random events (e.g., every 10-30 seconds) have a chance to drop a character for free.
  - **Steal**: A mini-game or button that allows attempting to "steal" brain rot from characters, with a luck-based success rate.
- **Winning Condition**: Collect all brainrot characters or reach a total of 1,000,000 brain rot points. Display a win message and reset option.
- **UI Elements**:
  - Display current brain rot points.
  - List of owned characters with their effects.
  - Buttons for buying/stealing.
  - Progress bar or counter toward winning.
- **Saving**: Use localStorage to save progress (ES5-compatible implementation).
- **Theme Integration**: All text and elements should reference "brain rot" humorously, e.g., "Your brain is rotting away... profit from it!" Incorporate meme-like descriptions for characters.

## Brainrot Characters List
Below is a list of 10 brainrot characters, each with unique characteristics. Each character provides a passive boost to brain rot production (e.g., multipliers or additives). Characteristics include:
- **Name**: Meme-inspired name.
- **Cost**: Brain rot points to buy.
- **Boost**: Effect on production (e.g., +X points per second or X% multiplier).
- **Luck Chance**: Percentage chance to acquire via luck events (higher for rarer characters).
- **Description**: Flavor text for UI display.
- **Steal Risk**: When stealing, success rate (luck-based) and potential penalty (e.g., lose points on failure).

| Name              | Cost (Brain Rot Points) | Boost                          | Luck Chance | Description                                      | Steal Risk (Success % / Penalty) |
|-------------------|--------------------------|--------------------------------|-------------|--------------------------------------------------|----------------------------------|
| Skibidi Toilet    | 100                     | +1 point/second                | 20%        | The flushing menace that clogs your mind.        | 50% / Lose 50 points            |
| Ohio Rizzler      | 500                     | 1.5x multiplier on clicks      | 15%        | Charms your brain into submission with rizz.     | 40% / Lose 200 points           |
| Sigma Mew         | 1,000                   | +5 points/second               | 10%        | The lone wolf cat that mews away your IQ.        | 30% / Lose 500 points           |
| Fanum Taxer       | 2,500                   | 2x multiplier on idle production | 8%         | Taxes your thoughts for ultimate brain drain.    | 25% / Lose 1,000 points         |
| Grimace Shaker    | 5,000                   | +10 points/second              | 5%         | Shakes up your neurons with purple vibes.        | 20% / Lose 2,000 points         |
| Goon Cave Dweller | 10,000                  | 2.5x multiplier on all boosts  | 3%         | Lurks in the depths of your subconscious.        | 15% / Lose 5,000 points         |
| Aura Breaker      | 25,000                  | +25 points/second              | 2%         | Shatters your mental aura for profit.            | 10% / Lose 10,000 points        |
| Mogger Supreme    | 50,000                  | 3x multiplier on clicks        | 1%         | Mogs your brain into eternal rot.                | 5% / Lose 25,000 points         |
| Edge Lord         | 100,000                 | +50 points/second              | 0.5%       | Edges your sanity to the brink.                  | 2% / Lose 50,000 points         |
| Ultimate Rot King | 500,000                 | 5x multiplier on everything    | 0.1%       | The final boss of brain decay—steal at your peril.| 1% / Lose 100,000 points        |

- **Acquisition Logic**: Players can own multiple instances of the same character (stacking boosts additively). Limit to 10 max per character to prevent overflow.
- **Luck Events**: Every 10-60 seconds (random interval), roll for a character drop based on luck chance. Higher-tier characters are rarer.
- **Stealing Mechanic**: Button triggers a random check. On success, gain the character for free; on failure, apply penalty.

## Implementation Instructions
The AI agent should generate the game files based on these steps. Use ES5 syntax only (e.g., `var` instead of `let/const`, no arrow functions).

### 1. Project Structure
- `index.html`: Basic HTML with game UI.
- `script.js`: All JavaScript logic.
- `styles.css` (optional): Minimal styling.

### 2. HTML Skeleton (in `index.html`)
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Brain Rot Stealer</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <h1>Brain Rot Stealer</h1>
    <p id="brainRotDisplay">Brain Rot: 0</p>
    <button id="clickButton">Steal Brain Rot!</button>
    <button id="stealButton">Attempt Steal</button>
    <div id="charactersList"></div>
    <p id="winMessage" style="display:none;">You win! All brain rot stolen.</p>
    <script src="script.js"></script>
</body>
</html>
```

### 3. JavaScript Logic (in `script.js`)
Use ES5 syntax. Key functions/variables:
- **Variables**:
  - `var brainRot = 0;` (current points)
  - `var productionRate = 1;` (points per second)
  - `var characters = {};` (object tracking owned characters, e.g., {SkibidiToilet: 0})
  - Character data as an array of objects (based on the list above).
- **Idle Loop**: Use `setInterval` to add points every second.
  ```javascript
  setInterval(function() {
      brainRot += productionRate;
      updateDisplay();
  }, 1000);
  ```
- **Click Handler**:
  ```javascript
  document.getElementById('clickButton').onclick = function() {
      brainRot += 1; // Base click, modify with multipliers
      updateDisplay();
  };
  ```
- **Buy Function**: For each character, generate buy buttons in UI. Check cost, deduct points, increment count, update production.
- **Luck Event**: `setInterval` for random drops.
  ```javascript
  setInterval(function() {
      // Random roll for character drop based on luck chances
  }, Math.floor(Math.random() * 50000) + 10000); // 10-60 seconds
  ```
- **Steal Function**: On click, select random character, roll success based on steal risk.
- **Update Production**: Recalculate `productionRate` based on owned characters' boosts.
- **Win Check**: If all characters acquired or brainRot >= 1000000, show win message.
- **Save/Load**: Use `localStorage.setItem('brainRotSave', JSON.stringify({...}))` and `getItem`.

### 4. Additional Rules for AI Agent
- Parse project folder for existing files; overwrite only if necessary.
- Ensure game is playable in modern browsers but ES5-compatible.
- Test for bugs: No infinite loops, handle large numbers (use Math.floor where needed).
- Add humor: Random pop-up messages like "Your brain is melting—+10 rot!"
- If folder contains assets (e.g., images), integrate them as character icons if relevant.
- Generate a session.md file where you will always update your progress there so the user can continue in a new session.

This completes the instructions. Generate the game accordingly.