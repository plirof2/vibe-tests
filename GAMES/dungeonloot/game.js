class DungeonLoot {
    constructor() {
        this.gridSize = { rows: 5, cols: 7 }; // Default 7x5 grid
        this.grid = [];
        this.tileInteractionCounts = [];
        this.tileStates = [];
        this.lastRevealedTile = null;
        this.levelConfig = {
            keyLocationType: null,
            keyPosition: null,
            enemyKeyReward: null,
            enemyKeyIndex: null
        };
        this.player = {
            hp: 100,
            maxHp: 100,
            attack: 10,
            defense: 5,
            tempDefense: 5,
            gold: 0,
            level: 1,
            hasKey: false,
            equipment: {
                weapon: null,
                shield: null,
                wand: null
            },
            spellCooldowns: {
                heal: 0,
                reveal: 0,
                strength: 0,
                shield: 0
            },
            spellEffects: {
                strength: 0,
                shield: 0
            }
        };
        this.gameOver = false;
        this.messageLog = [];
        this.gridTileElements = new Map();
        this.highestLevel = 1;
        this.completedLevels = [];
        this.loadProgress();
        this.init();
    }
    
    init() {
        this.renderGrid();
        this.updateUI();
        this.addEventListeners();
        this.showMainMenu();
    }
    
    generateGrid() {
        const totalTiles = this.gridSize.rows * this.gridSize.cols;
        this.grid = [];
        this.tileInteractionCounts = new Array(totalTiles).fill(0);
        this.tileStates = new Array(totalTiles).fill('hidden');

        // Define tile types and their probabilities
        const tileTypes = [
            { type: 'empty', probability: 0.45 },
            { type: 'treasure', probability: 0.15 },
            { type: 'enemy', probability: 0.15 },
            { type: 'weapon', probability: 0.1 },
            { type: 'shield', probability: 0.1 },
            { type: 'wand', probability: 0.05 }
        ];

        // Generate tiles based on probabilities
        for (let i = 0; i < totalTiles; i++) {
            const random = Math.random();
            let cumulativeProbability = 0;

            for (const tileType of tileTypes) {
                cumulativeProbability += tileType.probability;
                if (random <= cumulativeProbability) {
                    this.grid.push({
                        id: i,
                        type: tileType.type,
                        revealed: false,
                        content: this.generateContent(tileType.type)
                    });
                    break;
                }
            }
        }

        // Ensure at least one exit exists
        let hasExit = this.grid.some(tile => tile.type === 'exit');

        // Find random empty tiles to place exit if missing
        const emptyTileIndices = [];
        this.grid.forEach((tile, index) => {
            if (tile.type === 'empty') {
                emptyTileIndices.push(index);
            }
        });

        // Shuffle empty tile indices
        for (let i = emptyTileIndices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [emptyTileIndices[i], emptyTileIndices[j]] = [emptyTileIndices[j], emptyTileIndices[i]];
        }

        // Add exit if missing
        if (!hasExit && emptyTileIndices.length > 0) {
            const exitIndex = emptyTileIndices.pop();
            this.grid[exitIndex].type = 'exit';
            this.grid[exitIndex].content = this.generateContent('exit');
        }

        // Shuffle grid
        for (let i = this.grid.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.grid[i], this.grid[j]] = [this.grid[j], this.grid[i]];
        }

        // Generate level configuration (key location)
        this.generateLevelConfig();
    }

    generateLevelConfig() {
        // Reset key tracking
        this.levelConfig.keyPosition = null;
        this.levelConfig.enemyKeyReward = null;
        this.levelConfig.enemyKeyIndex = null;

        // Randomly decide if key is on a hidden tile or will be enemy reward
        const keyLocationType = Math.random() < 0.5 ? 'hidden' : 'enemy-reward';
        this.levelConfig.keyLocationType = keyLocationType;

        if (keyLocationType === 'hidden') {
            // Find all empty tiles for key placement
            const emptyTiles = [];
            this.grid.forEach((tile, index) => {
                if (tile.type === 'empty' && !tile.revealed) {
                    emptyTiles.push(index);
                }
            });

            if (emptyTiles.length > 0) {
                const randomIndex = Math.floor(Math.random() * emptyTiles.length);
                const keyIndex = emptyTiles[randomIndex];
                this.grid[keyIndex].type = 'key';
                this.grid[keyIndex].content = this.generateContent('key');
                this.levelConfig.keyPosition = keyIndex;
            }
        } else {
            // Key will be dropped by an enemy
            const enemyTiles = [];
            this.grid.forEach((tile, index) => {
                if (tile.type === 'enemy' && !tile.revealed) {
                    enemyTiles.push(index);
                }
            });

            if (enemyTiles.length > 0) {
                const randomIndex = Math.floor(Math.random() * enemyTiles.length);
                const enemyIndex = enemyTiles[randomIndex];
                const enemyTypes = ['Goblin', 'Skeleton', 'Zombie'];
                const randomEnemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
                this.grid[enemyIndex].content.type = randomEnemyType;
                this.grid[enemyIndex].content.icon = this.getEnemyIcon(randomEnemyType);
                this.levelConfig.enemyKeyReward = randomEnemyType;
                this.levelConfig.enemyKeyIndex = enemyIndex;
            }
        }

        // Reset player key status
        this.player.hasKey = false;
    }

    getEnemyIcon(type) {
        const iconMap = {
            'Goblin': '👺',
            'Skeleton': '💀',
            'Zombie': '🧟'
        };
        return iconMap[type] || '👹';
    }
    
    generateContent(type) {
        switch (type) {
            case 'enemy':
                // Different enemy types based on level
                const enemyTypes = this.getEnemyTypes();
                const randomEnemy = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
                return {
                    type: randomEnemy.name,
                    maxHp: randomEnemy.hp,
                    hp: randomEnemy.hp,
                    attack: randomEnemy.attack,
                    icon: randomEnemy.icon
                };
            case 'treasure':
                const baseGold = Math.floor(Math.random() * 50) + 10;// Math.floor(Math.random() * 8) + 1  //(1-8 gold)
                const levelMultiplier = 1 + (this.player.level - 1) * 0.1;
                return Math.floor(baseGold * levelMultiplier); // 10-60 gold +10% per level
            case 'weapon':
                return {
                    bonus: Math.floor(Math.random() * 2) + 1, // +1-2 attack
                    rarity: this.getItemRarity()
                };
            case 'shield':
                return {
                    bonus: Math.floor(Math.random() * 2) + 1, // +1-2 defense
                    rarity: this.getItemRarity()
                };
            case 'wand':
                return {
                    type: this.getWandType(),
                    rarity: this.getItemRarity()
                };
            default:
                return null;
        }
    }
    
    getEnemyTypes() {
        const baseDifficulty = 1 + (this.player.level * 0.2);
        
        return [
            { name: 'Goblin', hp: Math.floor(15 * baseDifficulty), attack: Math.floor(2 * baseDifficulty), icon: '👺' },
            { name: 'Skeleton', hp: Math.floor(25 * baseDifficulty), attack: Math.floor(3 * baseDifficulty), icon: '💀' },
            { name: 'Zombie', hp: Math.floor(35 * baseDifficulty), attack: Math.floor(4 * baseDifficulty), icon: '🧟' }
        ];
    }
    
    getItemRarity() {
        const random = Math.random();
        if (random < 0.6) return 'common';
        if (random < 0.9) return 'rare';
        return 'legendary';
    }
    
    getWandType() {
        const wands = ['fire', 'ice', 'lightning', 'healing'];
        return wands[Math.floor(Math.random() * wands.length)];
    }
    
    renderGrid() {
        const gridContainer = document.getElementById('gameGrid');
        gridContainer.innerHTML = '';
        gridContainer.style.gridTemplateColumns = `repeat(${this.gridSize.cols}, 1fr)`;

        this.grid.forEach((tile, index) => {
            const tileElement = document.createElement('div');
            tileElement.className = 'tile';
            tileElement.dataset.index = index;

            if (tile.revealed) {
                tileElement.classList.add('revealed');
                this.renderTileContent(tileElement, tile, index);
            }

            gridContainer.appendChild(tileElement);
        });
    }
    
    renderTileContent(tileElement, tile, index) {
        // Store the tile element reference for this grid position
        this.gridTileElements.set(index, tileElement);

        switch (tile.type) {
            case 'empty':
                tileElement.classList.add('empty');
                tileElement.dataset.label = 'EMPTY';
                break;
            case 'treasure':
                tileElement.classList.add('treasure');
                tileElement.dataset.label = 'GOLD';
                tileElement.innerHTML = '<div class="chest-body"></div><div class="chest-lid"></div><div class="chest-lock"></div>';
                break;
            case 'enemy':
                tileElement.classList.add('enemy', tile.content.type.toLowerCase());
                tileElement.dataset.label = tile.content.type.substring(0, 3).toUpperCase();

                // Create enemy graphics based on type
                if (tile.content.type === 'Goblin') {
                    tileElement.innerHTML = `
                        <div class="goblin-body"></div>
                        <div class="goblin-ears"></div>
                        <div class="goblin-arms"></div>
                        <div class="goblin-legs"></div>
                        <div class="goblin-head"></div>
                        <div class="goblin-eyes"></div>
                        <div class="goblin-brows"></div>
                        <div class="goblin-mouth"></div>
                    `;
                } else if (tile.content.type === 'Skeleton') {
                    tileElement.innerHTML = `
                        <div class="skeleton-ribcage"></div>
                        <div class="skeleton-arms"></div>
                        <div class="skeleton-legs"></div>
                        <div class="skeleton-skull"></div>
                        <div class="skeleton-eyes"></div>
                        <div class="skeleton-glow"></div>
                    `;
                } else if (tile.content.type === 'Zombie') {
                    tileElement.innerHTML = `
                        <div class="zombie-clothes"></div>
                        <div class="zombie-arms"></div>
                        <div class="zombie-legs"></div>
                        <div class="zombie-head"></div>
                        <div class="zombie-eyes"></div>
                        <div class="zombie-mouth"></div>
                    `;
                }

                // Add HP and Attack stats overlay
                const maxHp = tile.content.maxHp;
                const attackValue = tile.content.attack;
                tileElement.innerHTML = `
                    ${tileElement.innerHTML}
                    <div class="enemy-stats-overlay">
                        <span class="enemy-hp">HP: ${tile.content.hp}/${maxHp}</span>
                        <span class="enemy-atk">ATK: ${attackValue}</span>
                    </div>
                `;

                // Check if this enemy can drop the key
                if (this.levelConfig.enemyKeyReward === tile.content.type) {
                    tileElement.classList.add('key-drop-enemy');
                }
                break;
            case 'key':
                tileElement.classList.add('key');
                tileElement.dataset.label = 'KEY';
                tileElement.innerHTML = '<div class="key-ring"></div><div class="key-shaft"></div><div class="key-head"></div><div class="key-teeth"></div>';
                break;
            case 'exit':
                tileElement.classList.add('exit');
                tileElement.dataset.label = 'EXIT';
                tileElement.innerHTML = '<div class="door-frame"></div><div class="door"></div><div class="door-handle"></div>';
                break;
            case 'weapon':
                tileElement.classList.add('weapon', tile.content.rarity);
                tileElement.dataset.label = 'AXE';
                tileElement.innerHTML = '<div class="axe-blade"></div><div class="axe-edge"></div><div class="axe-handle"></div>';
                break;
            case 'shield':
                tileElement.classList.add('shield', tile.content.rarity);
                tileElement.dataset.label = 'SHIELD';
                tileElement.innerHTML = '<div class="shield-body"></div><div class="shield-boss"></div>';
                break;
            case 'wand':
                tileElement.classList.add('wand', tile.content.type);
                tileElement.dataset.label = 'WAND';
                tileElement.innerHTML = '<div class="wand-shaft"></div><div class="wand-gem"></div>';
                break;
        }
    }
    
    updateUI() {
        document.getElementById('hp').textContent = this.player.hp;
        document.getElementById('attack').textContent = this.player.attack + (this.player.spellEffects.strength || 0);
        document.getElementById('defense').textContent = this.player.tempDefense + (this.player.spellEffects.shield || 0);
        document.getElementById('gold').textContent = this.player.gold;
        document.getElementById('level').textContent = this.player.level;
        document.getElementById('key').textContent = this.player.hasKey ? '✅' : '❌';
    }
    
    addEventListeners() {
        document.getElementById('gameGrid').addEventListener('click', (e) => {
            const tileElement = e.target.closest('.tile');
            if (tileElement) {
                const index = parseInt(tileElement.dataset.index);
                const tile = this.grid[index];
                this.lastRevealedTile = index;

                if (!tile.revealed) {
                    this.revealHiddenTile(index);
                } else {
                    this.interactWithRevealedTile(index, tile);
                }
            }
        });

        document.getElementById('toggleGridBtn').addEventListener('click', () => this.toggleGridDimensions());
        document.getElementById('mainMenuBtn').addEventListener('click', () => this.showMainMenu());
        document.getElementById('healBtn').addEventListener('click', () => this.castSpell('heal'));
        document.getElementById('revealBtn').addEventListener('click', () => this.castSpell('reveal'));
        document.getElementById('strengthBtn').addEventListener('click', () => this.castSpell('strength'));
        document.getElementById('shieldBtn').addEventListener('click', () => this.castSpell('shield'));

        document.getElementById('upgradeBtn').addEventListener('click', () => this.levelUp());
        document.getElementById('startGameBtn').addEventListener('click', () => this.startGameAtLevel());
        document.getElementById('resetProgressBtn').addEventListener('click', () => this.resetAllProgress());
    }
    
    revealHiddenTile(index) {
        const tile = this.grid[index];
        if (tile.revealed) return;

        tile.revealed = true;
        this.tileInteractionCounts[index]++;
        this.tileStates[index] = 'revealed';

        this.renderGrid();
        this.updateClickHint(index);
    }

    interactWithRevealedTile(index, tile) {
        if (!tile.revealed) return;

        const interactionCount = this.tileInteractionCounts[index];

        switch (tile.type) {
            case 'enemy':
                this.handleEnemyInteraction(tile, index, interactionCount);
                break;
            case 'treasure':
                this.handleTreasureInteraction(tile, index, interactionCount);
                break;
            case 'key':
                this.player.hasKey = true;
                this.levelConfig.keyPosition = null;
                this.addMessage('You found the key! Find the exit!', 'success');
                break;
            case 'exit':
                if (this.player.hasKey) {
                    this.nextLevel();
                } else {
                    this.addMessage('You need a key to exit!');
                }
                break;
            case 'weapon':
                this.handleItemCollection(tile, index, 'weapon');
                break;
            case 'shield':
                this.handleItemCollection(tile, index, 'shield');
                break;
            case 'wand':
                this.handleItemCollection(tile, index, 'wand');
                break;
            case 'empty':
                this.addMessage('You found nothing.');
                break;
        }

        this.updateUI();
    }

    handleItemCollection(tile, index, itemType) {
        const itemContent = tile.content;
        const itemRarity = itemContent.rarity;

        if (itemType === 'weapon') {
            this.player.attack += itemContent.bonus;
            this.player.equipment.weapon = itemContent.bonus;
            this.addMessage(`Found ${itemRarity} weapon! +${itemContent.bonus} Attack`, 'item');
        } else if (itemType === 'shield') {
            this.player.defense += itemContent.bonus;
            this.player.equipment.shield = itemContent.bonus;
            this.player.tempDefense = this.player.defense;
            this.addMessage(`Found ${itemRarity} shield! +${itemContent.bonus} Defense`, 'item');
        } else if (itemType === 'wand') {
            this.player.equipment.wand = itemContent.type;
            this.addMessage(`Found ${itemRarity} ${itemContent.type} wand! Spells enhanced!`, 'item');
        }

        // Transform tile to empty
        tile.type = 'empty';
        tile.content = null;
        tile.revealed = true;
        this.tileInteractionCounts[index]++;
        this.tileStates[index] = 'revealed';

        this.renderGrid();
        this.updateClickHint(index);
    }

    handleEnemyInteraction(tile, index, interactionCount) {
        if (interactionCount === 0) {
            this.tileStates[index] = 'combat-ready';
            const enemyType = tile.content.type;
            const isKeyEnemy = (this.levelConfig.enemyKeyReward === enemyType);

            if (isKeyEnemy) {
                this.addMessage(`${enemyType} appears! This enemy might drop the key! Click again to fight!`, 'combat');
            } else {
                this.addMessage(`${enemyType} appears! Click again to fight!`, 'combat');
            }
        } else {
            this.startCombat(tile, index);
        }
        this.updateClickHint(index);
    }

    handleTreasureInteraction(tile, index, interactionCount) {
        if (interactionCount === 0) {
            this.addMessage('A treasure chest! Click again to collect gold!', 'treasure');
        } else {
            const gold = tile.content;
            this.player.gold += gold;

            // Transform tile to empty after collecting gold
            tile.type = 'empty';
            tile.content = null;
            tile.revealed = true;
            this.tileInteractionCounts[index]++;
            this.tileStates[index] = 'revealed';

            this.renderGrid();
            this.addMessage(`You found ${gold} gold!`, 'treasure');
            this.updateClickHint(index);
        }
    }

    updateClickHint(index) {
        const tileElement = document.querySelector(`.tile[data-index="${index}"]`);
        if (tileElement) {
            const tile = this.grid[index];

            // Remove all existing hint classes
            tileElement.classList.remove('combat-ready', 'clickable');

            // Add combat-ready if enemy and first click
            if (tile.type === 'enemy' && !tile.revealed && this.tileStates[index] === 'combat-ready') {
                const isKeyEnemy = (this.levelConfig.enemyKeyReward === tile.content.type);
                if (isKeyEnemy) {
                    tileElement.classList.add('combat-ready');
                    tileElement.title = 'Click to fight! (May drop key!)';
                } else {
                    tileElement.classList.add('combat-ready');
                    tileElement.title = 'Click to fight!';
                }
            }
            // Add clickable if first click (any revealed tile)
            else if (this.tileInteractionCounts[index] === 0) {
                tileElement.classList.add('clickable');
                tileElement.title = 'Click to interact!';
            }

            // Remove title attribute after interaction
            if (this.tileInteractionCounts[index] > 0) {
                tileElement.title = '';
            }
        }
    }
    
    startCombat(enemy, index) {
        const enemyType = enemy.content.type;
        const enemyHp = enemy.content.hp;
        const enemyAttack = enemy.content.attack;

        this.addMessage(`Combat! ${enemyType} appears! HP: ${enemyHp}, Attack: ${enemyAttack}`, 'combat');

        // Player attacks first
        const playerDamage = this.player.attack + (this.player.equipment.weapon || 0);
        enemy.content.hp -= playerDamage;
        this.addMessage(`You deal ${playerDamage} damage to ${enemyType}!`, 'combat');

        if (enemy.content.hp <= 0) {
            this.handleEnemyDefeat(index, enemyType);
            return;
        }

        // Enemy retaliates
        this.player.tempDefense -= enemyAttack;
        if (this.player.tempDefense < 0) {
            const hpDamage = Math.abs(this.player.tempDefense);
            this.player.hp -= hpDamage;
            this.addMessage(`${enemyType} attacks for ${enemyAttack} damage! Defense absorbs ${enemyAttack}, HP reduced by ${hpDamage}!`, 'combat');
            this.player.tempDefense = 0;
        } else {
            this.addMessage(`${enemyType} attacks for ${enemyAttack} damage! Defense absorbs all damage.`, 'combat');
        }

        if (this.player.hp <= 0) {
            this.player.hp = 0;
            this.gameOver = true;
            this.updateUI();
            this.handleGameOver();
            return;
        }

        this.addMessage(`${enemyType} HP: ${enemy.content.hp}/${enemyHp}`, 'combat');
        this.updateEnemyStats(index);
        this.updateUI();
    }

    updateEnemyStats(index) {
        const tileElement = this.gridTileElements.get(index);
        if (!tileElement) return;

        const tile = this.grid[index];
        if (tile.type !== 'enemy' || !tile.content) return;

        const maxHp = tile.content.maxHp;
        const currentHp = tile.content.hp;
        const attackValue = tile.content.attack;

        const hpElement = tileElement.querySelector('.enemy-hp');
        const atkElement = tileElement.querySelector('.enemy-atk');

        if (hpElement && atkElement) {
            hpElement.textContent = `HP: ${currentHp}/${maxHp}`;
            atkElement.textContent = `ATK: ${attackValue}`;
        }
    }

    handleEnemyDefeat(index, enemyType) {
        const isKeyEnemy = (this.levelConfig.enemyKeyReward === enemyType);
        const goldReward = Math.floor(Math.random() * 15) + 5; // 5-20 gold
        this.player.gold += goldReward;

        if (isKeyEnemy) {
            // Enemy drops the key
            this.addMessage(`You defeated the ${enemyType}! The key is yours!`, 'success');

            // Remove enemy and replace with key
            this.grid[index].type = 'key';
            this.grid[index].content = this.generateContent('key');
            this.grid[index].revealed = true;
            this.grid[index].interactionCount = 1;
            this.grid[index].state = 'revealed';

            this.levelConfig.keyPosition = index;
            this.levelConfig.enemyKeyReward = null;
        } else {
            // Random reward: 40% treasure, 60% empty
            const shouldSpawnTreasure = Math.random() < 0.4;
            this.addMessage(`You defeated the ${enemyType}! +${goldReward} gold`, 'success');

            if (shouldSpawnTreasure) {
                // Spawn treasure with gold
                this.grid[index].type = 'treasure';
                const baseGold = Math.floor(Math.random() * 50) + 10;
                const levelMultiplier = 1 + (this.player.level - 1) * 0.1;
                const goldAmount = Math.floor(baseGold * levelMultiplier);
                this.grid[index].content = goldAmount;
                this.grid[index].revealed = true;
                this.grid[index].interactionCount = 1;
                this.grid[index].state = 'revealed';

                this.addMessage(`A treasure chest appears!`, 'treasure');
            } else {
                // Spawn empty tile
                this.grid[index].type = 'empty';
                this.grid[index].content = null;
                this.grid[index].revealed = true;
                this.grid[index].interactionCount = 1;
                this.grid[index].state = 'revealed';

                this.addMessage(`Nothing remains...`, 'normal');
            }
        }

        this.renderGrid();
        this.updateClickHint(index);
        this.updateUI();
    }
    
    castSpell(spellType) {
        const now = Date.now();
        const cooldown = this.player.spellCooldowns[spellType] || 0;
        
        if (cooldown > now) {
            this.addMessage(`Spell on cooldown: ${Math.ceil((cooldown - now) / 1000)}s remaining`);
            return;
        }
        
        switch (spellType) {
            case 'heal':
                if (this.player.hp < this.player.maxHp) {
                    const healAmount = 25;
                    this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmount);
                    this.addMessage(`Healed for ${healAmount} HP`, 'success');
                    this.player.spellCooldowns.heal = now + 10000; // 10 seconds cooldown
                } else {
                    this.addMessage('Already at full health!');
                }
                break;
            case 'reveal':
                this.revealAdjacentTiles();
                this.player.spellCooldowns.reveal = now + 15000; // 15 seconds cooldown
                break;
            case 'strength':
                this.player.spellEffects.strength = 3;
                this.addMessage('Strength activated! +3 Attack for 3 turns', 'item');
                setTimeout(() => {
                    this.player.spellEffects.strength = 0;
                    this.addMessage('Strength effect ended');
                    this.updateUI();
                }, 9000); // 3 turns (assuming 3 seconds per turn)
                this.player.spellCooldowns.strength = now + 20000; // 20 seconds cooldown
                break;
            case 'shield':
                this.player.spellEffects.shield = 3;
                this.player.tempDefense += 3;
                this.addMessage('Shield activated! +3 Defense for 3 turns', 'item');
                setTimeout(() => {
                    this.player.spellEffects.shield = 0;
                    this.player.tempDefense = Math.max(0, this.player.tempDefense - 3);
                    this.addMessage('Shield effect ended');
                    this.updateUI();
                }, 9000); // 3 turns
                this.player.spellCooldowns.shield = now + 20000; // 20 seconds cooldown
                break;
        }
        
        this.updateUI();
    }
    
    revealAdjacentTiles() {
        let revealedCount = 0;
        const revealedIndices = [];
        
        this.grid.forEach((tile, index) => {
            if (!tile.revealed && revealedCount < 3) {
                // Check if tile is adjacent to any revealed tile
                const row = Math.floor(index / this.gridSize.cols);
                const col = index % this.gridSize.cols;
                let hasAdjacentRevealed = false;
                
                // Check all 8 directions
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        
                        const newRow = row + dr;
                        const newCol = col + dc;
                        
                        if (newRow >= 0 && newRow < this.gridSize.rows && 
                            newCol >= 0 && newCol < this.gridSize.cols) {
                            const adjacentIndex = newRow * this.gridSize.cols + newCol;
                            if (this.grid[adjacentIndex].revealed) {
                                hasAdjacentRevealed = true;
                                break;
                            }
                        }
                    }
                    if (hasAdjacentRevealed) break;
                }
                
                if (hasAdjacentRevealed) {
                    tile.revealed = true;
                    revealedIndices.push(index);
                    revealedCount++;
                }
            }
        });
        
        if (revealedIndices.length > 0) {
            this.renderGrid();
            this.addMessage(`Revealed ${revealedCount} adjacent tiles`);
        } else {
            this.addMessage('No adjacent tiles to reveal');
        }
    }
    
    nextLevel() {
        // Update highest level completed
        const currentLevel = this.player.level;
        if (!this.completedLevels.includes(currentLevel)) {
            this.completedLevels.push(currentLevel);
        }
        this.highestLevel = Math.max(this.highestLevel, currentLevel + 1);
        this.saveProgress();

        this.player.level++;
        this.player.hasKey = false;
        this.addMessage(`Level ${this.player.level} started!`, 'success');

        // Increase difficulty
        this.player.attack += 1;
        this.player.defense += 1;
        this.player.tempDefense = this.player.defense;

        // Optionally rotate grid
        if (this.player.level % 2 === 0) {
            this.rotateGrid();
        }

        this.generateGrid();
        this.renderGrid();
        this.updateUI();
    }

    toggleGridDimensions() {
        const currentGridSize = { ...this.gridSize };

        if (this.gridSize.rows === 5) {
            this.gridSize = { rows: 7, cols: 5 };
            this.addMessage('Grid switched to 7×5! Existing grid will be regenerated.', 'success');
        } else {
            this.gridSize = { rows: 5, cols: 7 };
            this.addMessage('Grid switched to 5×7! Existing grid will be regenerated.', 'success');
        }

        this.generateGrid();
        this.renderGrid();
        this.updateUI();
    }
    
    rotateGrid() {
        const temp = this.gridSize.rows;
        this.gridSize.rows = this.gridSize.cols;
        this.gridSize.cols = temp;
        this.addMessage('Grid rotated for new perspective!');
    }
    
    newGame() {
        this.player.hp = this.player.maxHp;
        this.player.tempDefense = this.player.defense;
        this.player.hasKey = false;
        this.gameOver = false;
        this.messageLog = [];
        this.levelConfig = {
            keyLocationType: null,
            keyPosition: null,
            enemyKeyReward: null,
            enemyKeyIndex: null
        };
        this.generateGrid();
        this.renderGrid();
        this.updateUI();
        this.addMessage('New game started!', 'success');
    }

    showMainMenu() {
        const overlay = document.getElementById('mainMenuOverlay');
        const gameOverMessage = document.getElementById('gameOverMessage');
        const gameContainer = document.getElementById('gameContainer');

        if (this.gameOver) {
            gameOverMessage.classList.remove('menu-hidden');
        } else {
            gameOverMessage.classList.add('menu-hidden');
        }

        this.updateMenuStats();
        this.populateLevelSelector();
        overlay.classList.remove('menu-hidden');
        gameContainer.classList.add('menu-hidden');
    }

    hideMainMenu() {
        const overlay = document.getElementById('mainMenuOverlay');
        const gameContainer = document.getElementById('gameContainer');

        overlay.classList.add('menu-hidden');
        gameContainer.classList.remove('menu-hidden');
    }

    updateMenuStats() {
        document.getElementById('menuPlayerLevel').textContent = this.player.level;
        document.getElementById('menuGold').textContent = this.player.gold;
        document.getElementById('menuAttack').textContent = this.player.attack;
        document.getElementById('menuDefense').textContent = this.player.defense;
        document.getElementById('menuMaxHp').textContent = this.player.maxHp;
        document.getElementById('menuHighestLevel').textContent = this.highestLevel;

        const upgradeCost = 50 * this.player.level;
        document.getElementById('upgradeCost').textContent = upgradeCost;

        const upgradeBtn = document.getElementById('upgradeBtn');
        upgradeBtn.textContent = `Level Up! (${upgradeCost} Gold)`;
        upgradeBtn.disabled = this.player.gold < upgradeCost;
    }

    populateLevelSelector() {
        const selector = document.getElementById('levelSelector');
        selector.innerHTML = '';

        for (let i = 1; i <= this.highestLevel + 1; i++) {
            const option = document.createElement('option');
            option.value = i;
            if (i === this.highestLevel + 1) {
                option.textContent = `Level ${i} (Next)`;
                option.selected = true;
            } else {
                option.textContent = `Level ${i}`;
            }
            selector.appendChild(option);
        }
    }

    levelUp() {
        const cost = 50 * this.player.level;

        if (this.player.gold >= cost) {
            this.player.gold -= cost;
            this.player.level++;
            this.player.attack += 1;
            this.player.defense += 1;
            this.player.maxHp += 10;
            this.player.hp = this.player.maxHp;
            this.player.tempDefense = this.player.defense;

            this.updateMenuStats();
            this.saveProgress();

            const newCost = 50 * this.player.level;
            document.getElementById('upgradeCost').textContent = newCost;
            document.getElementById('upgradeBtn').textContent = `Level Up! (${newCost} Gold)`;
            document.getElementById('upgradeBtn').disabled = this.player.gold < newCost;
        }
    }

    startGameAtLevel() {
        const selector = document.getElementById('levelSelector');
        const levelNumber = parseInt(selector.value);

        this.player.level = levelNumber;
        this.player.hp = this.player.maxHp;
        this.player.tempDefense = this.player.defense;
        this.player.hasKey = false;

        this.player.spellCooldowns = {
            heal: 0,
            reveal: 0,
            strength: 0,
            shield: 0
        };
        this.player.spellEffects = {
            strength: 0,
            shield: 0
        };

        this.gameOver = false;
        this.messageLog = [];
        this.levelConfig = {
            keyLocationType: null,
            keyPosition: null,
            enemyKeyReward: null,
            enemyKeyIndex: null
        };

        this.hideMainMenu();
        this.generateGrid();
        this.renderGrid();
        this.updateUI();
        this.addMessage(`Started at Level ${levelNumber}!`, 'success');
    }

    handleGameOver() {
        this.saveProgress();
        this.showMainMenu();
    }

    resetAllProgress() {
        if (confirm('Are you sure you want to reset all progress? This will reset your gold, level, and stats!')) {
            this.player = {
                hp: 100,
                maxHp: 100,
                attack: 10,
                defense: 5,
                tempDefense: 5,
                gold: 0,
                level: 1,
                hasKey: false,
                equipment: {
                    weapon: null,
                    shield: null,
                    wand: null
                },
                spellCooldowns: {
                    heal: 0,
                    reveal: 0,
                    strength: 0,
                    shield: 0
                },
                spellEffects: {
                    strength: 0,
                    shield: 0
                }
            };
            this.highestLevel = 1;
            this.completedLevels = [];
            this.saveProgress();
            this.updateMenuStats();
            this.populateLevelSelector();
            this.addMessage('All progress has been reset!', 'normal');
        }
    }

    saveProgress() {
        const progress = {
            player: {
                maxHp: this.player.maxHp,
                attack: this.player.attack,
                defense: this.player.defense,
                gold: this.player.gold,
                level: this.player.level
            },
            highestLevel: this.highestLevel,
            completedLevels: this.completedLevels
        };
        localStorage.setItem('dungeonLootProgress', JSON.stringify(progress));
    }

    loadProgress() {
        const savedProgress = localStorage.getItem('dungeonLootProgress');
        if (savedProgress) {
            try {
                const progress = JSON.parse(savedProgress);
                if (progress.player) {
                    this.player.maxHp = progress.player.maxHp;
                    this.player.attack = progress.player.attack;
                    this.player.defense = progress.player.defense;
                    this.player.gold = progress.player.gold;
                    this.player.level = progress.player.level;
                }
                if (progress.highestLevel) {
                    this.highestLevel = progress.highestLevel;
                }
                if (progress.completedLevels) {
                    this.completedLevels = progress.completedLevels;
                }
            } catch (e) {
                console.error('Error loading progress:', e);
            }
        }
    }
    
    addMessage(message, type = 'normal') {
        this.messageLog.push(message);
        const messageLog = document.getElementById('messageLog');
        const messageElement = document.createElement('div');
        messageElement.className = `message ${type}`;
        messageElement.textContent = message;
        messageLog.appendChild(messageElement);
        messageLog.scrollTop = messageLog.scrollHeight;
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new DungeonLoot();
});