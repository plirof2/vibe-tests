// Statistics.cpp - Game statistics tracking
// This file tracks and displays game statistics
// Reference: src/Statistics.cpp (182 lines)

var CSB = CSB || {};

// Constants from CSB.h
var NUM_MONSTER_TYPE = 27;
var EDT_Database = 0x01;
var EDBT_MonsterNames = 0x02;

// Monster names array (lines 16-45)
var monsterNames = [
  "Scorpion",
  "SlimeDevil",
  "Giggler",
  "FlyingEye",
  "PainRat",
  "Ruster",
  "Screamer",
  "RockPile",
  "Rive",
  "StoneGolem",
  "Mummy",
  "BlackFlame",
  "Skeleton",
  "Couatl",
  "Vexirk",
  "Worm",
  "Trolin",
  "Wasp",
  "DethKnight",
  "Zytaz",
  "WaterElemental",
  "Oitu",
  "Demon",
  "LordChaos",
  "Dragon",
  "25",
  "GreyLord"
];

// GetMonsterName - Lines 48-91
// Gets monster name from database or default array
// C++ Reference: Statistics.cpp:48
function GetMonsterName(monsterType, graphic) {
  var name = "";
  
  // Check if name is in expool database
  if (CSB.d && CSB.d.expool && typeof CSB.d.expool.Locate === 'function') {
    var key = (EDT_Database << 24) | (EDBT_MonsterNames << 16) | monsterType;
    var pRecord = [];
    var size = CSB.d.expool.Locate(key, pRecord);
    
    if (size >= 1) {
      var col = 0;
      var sizeInBytes = 4 * size;
      
      // Convert record array to text
      var pText = "";
      for (var i = 0; i < size; i++) {
        var word = pRecord[i] || 0;
        pText += String.fromCharCode(word & 0xff);
        pText += String.fromCharCode((word >> 8) & 0xff);
        pText += String.fromCharCode((word >> 16) & 0xff);
        pText += String.fromCharCode((word >> 24) & 0xff);
      }
      
      for (; graphic >= 0; graphic--) {
        for (; col < sizeInBytes; col++) {
          if (pText.charCodeAt(col) === 0) {
            col = sizeInBytes;
            break;
          }
          if (pText[col] === '|') {
            col++;
            break;
          }
          if (graphic === 0) {
            // Found the name
            var nameText = pText.substring(col);
            var nameEnd = 0;
            for (nameEnd = 0; nameEnd < nameText.length; nameEnd++) {
              var charCode = nameText.charCodeAt(nameEnd);
              if (charCode === 0 || nameText[nameEnd] === '|') {
                break;
              }
            }
            name = nameText.substring(0, nameEnd);
            return name;
          }
        }
      }
    }
  }
  
  // Fall back to default monster name array
  if (monsterType >= 0 && monsterType < monsterNames.length) {
    name = monsterNames[monsterType] + "(" + graphic + ")";
  } else {
    name = "Unknown(" + monsterType + "," + graphic + ")";
  }
  
  return name;
}

(function() {
  var gameStats = {
    totalMoves: 0,
    totalAttacks: 0,
    totalDamageDealt: 0,
    totalDamageTaken: 0,
    totalSpellsCast: 0,
    totalKeysFound: 0,
    totalDoorsOpened: 0,
    totalMonstersKilled: 0,
    totalItemsCollected: 0,
    totalDeaths: 0,
    totalTimePlayed: 0,
    startTime: null
  };

  CSB.StatisticsInit = function() {
    console.log('StatisticsInit: Stub - Initialize statistics tracking');
    gameStats.startTime = Date.now();
  };

  CSB.StatisticsCleanup = function() {
    console.log('StatisticsCleanup: Stub - Cleanup statistics');
  };

  CSB.RecordMove = function() {
    gameStats.totalMoves++;
  };

  CSB.RecordAttack = function(damage) {
    gameStats.totalAttacks++;
    if (damage > 0) {
      gameStats.totalDamageDealt += damage;
    }
  };

  CSB.RecordDamageTaken = function(damage) {
    gameStats.totalDamageTaken += damage;
  };

  CSB.RecordSpellCast = function() {
    gameStats.totalSpellsCast++;
  };

  CSB.RecordKeyFound = function() {
    gameStats.totalKeysFound++;
  };

  CSB.RecordDoorOpened = function() {
    gameStats.totalDoorsOpened++;
  };

  CSB.RecordMonsterKilled = function(monsterType) {
    gameStats.totalMonstersKilled++;
  };

  CSB.RecordItemCollected = function() {
    gameStats.totalItemsCollected++;
  };

  CSB.RecordDeath = function() {
    gameStats.totalDeaths++;
  };

  CSB.UpdatePlayTime = function() {
    if (gameStats.startTime) {
      gameStats.totalTimePlayed = Date.now() - gameStats.startTime;
    }
  };

  CSB.GetStatistics = function() {
    CSB.UpdatePlayTime();
    var statsCopy = {};
    for (var key in gameStats) {
      if (gameStats.hasOwnProperty(key)) {
        statsCopy[key] = gameStats[key];
      }
    }
    return statsCopy;
  };

  CSB.DisplayStatistics = function() {
    console.log('=== Game Statistics ===');
    console.log('Moves: ' + gameStats.totalMoves);
    console.log('Attacks: ' + gameStats.totalAttacks);
    console.log('Damage Dealt: ' + gameStats.totalDamageDealt);
    console.log('Damage Taken: ' + gameStats.totalDamageTaken);
    console.log('Spells Cast: ' + gameStats.totalSpellsCast);
    console.log('Keys Found: ' + gameStats.totalKeysFound);
    console.log('Doors Opened: ' + gameStats.totalDoorsOpened);
    console.log('Monsters Killed: ' + gameStats.totalMonstersKilled);
    console.log('Items Collected: ' + gameStats.totalItemsCollected);
    console.log('Deaths: ' + gameStats.totalDeaths);
    console.log('Time Played: ' + gameStats.totalTimePlayed + 'ms');
  };

  CSB.ResetStatistics = function() {
    gameStats = {
      totalMoves: 0,
      totalAttacks: 0,
      totalDamageDealt: 0,
      totalDamageTaken: 0,
      totalSpellsCast: 0,
      totalKeysFound: 0,
      totalDoorsOpened: 0,
      totalMonstersKilled: 0,
      totalItemsCollected: 0,
      totalDeaths: 0,
      totalTimePlayed: 0,
      startTime: Date.now()
    };
  };

  CSB._getGameStats = function() {
    return gameStats;
  };

  // Export GetMonsterName function
  CSB.GetMonsterName = GetMonsterName;

  // Statistics - Lines 94-181
  // Displays game statistics menu
  // C++ Reference: Statistics.cpp:94
  // Note: Simplified version without LISTING class
  CSB.Statistics = function() {
    var statsData = [];
    var maxLen = 0;
    
    // Collect statistics for all monster types
    for (var i = 0; i < NUM_MONSTER_TYPE; i++) {
      for (var j = 0; j < 4; j++) {
        var total = 0;
        
        // Try to get stats from database
        if (CSB.d && CSB.d.expool && typeof CSB.d.expool.Locate === 'function') {
          for (var why = 0; why < 16; why++) {
            var key = (1 << 24) + (3 << 16) + (why << 8) + i;
            var pRecord = [];
            var len = CSB.d.expool.Locate(key, pRecord);
            if (len >= 4 && pRecord[j]) {
              total += pRecord[j];
            }
          }
        }
        
        if (total !== 0) {
          var mName = GetMonsterName(i, j);
          if (mName.length > maxLen) {
            maxLen = mName.length;
          }
          statsData.push({
            monsterType: i,
            graphic: j,
            name: mName,
            total: total
          });
        }
      }
    }
    
    // Build header
    var header = "";
    for (var h = 0; h < maxLen; h++) header += " ";
    header += "   Total";
    
    // Build statistics lines
    var lines = [header];
    for (var s = 0; s < statsData.length; s++) {
      var line = "";
      var data = statsData[s];
      line += data.name;
      
      // Pad name to maxLen
      while (line.length < maxLen) {
        line += " ";
      }
      
      line += " " + String(data.total);
      lines.push(line);
    }
    
    // Output to console (simplified - would use LISTING class in full implementation)
    console.log("=== Statistics ===");
    for (var l = 0; l < lines.length; l++) {
      console.log(lines[l]);
    }
    
    return lines;
  };
})();
