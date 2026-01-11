// Statistics.cpp stub - Game statistics tracking
// This file tracks and displays game statistics

var CSB = CSB || {};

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
})();
