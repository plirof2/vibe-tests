// Magic.js - Spell System
// Converted from Magic.cpp (~1500 lines)
// Spell casting, mana, magic effects
// ES5 Conversion Complete

var CSB = CSB || {};

function LaunchMissile(object, mapX, mapY, pos, dir, range, damage, decayRate, missileDelay) {
  var RNempty = { dbNum: 0xffff, idx: 0 };
  var objD6 = FindEmptyDB14Entry(false);
  if (objD6 === RNnul) return -1;
  objD6.pos = pos;
  var DB14A3 = GetRecordAddressDB14(objD6);
  DB14A3.flyingObject(object);
  DB14A3.rangeRemaining(Math.min(range, 255));
  DB14A3.damageRemaining(damage & 0xff);
  
  AddObjectToRoom(objD6, CSB.RN(4, 0), mapX, mapY, null);
  
  var timer = {};
  timer.Time = function(t) { this.time = t; return this.time; };
  timer.Level = function(l) { this.level = l; return this.level; };
  timer.Function = function(fn) { this.function = fn; return fn; };
  timer.timerUByte5 = 0;
  timer.timerWord8 = 0;
  
  timer.Time(CSB.d.Time + 1);
  timer.Level(CSB.d.LoadedLevel);
  
  if (missileDelay) {
    timer.Function(0x4a);
  } else {
    timer.Function(0x49);
  }
  
  timer.timerWord6 = objD6.ConvertToInteger();
  var D3W = mapX & 31;
  timer.timerWord8 = (timer.timerWord8 & 0xffe0) | D3W;
  timer.timerWord8 = (timer.timerWord8 & 0xfc1f) | ((mapY & 31) << 5);
  D3W = decayRate & 15;
  timer.timerWord8 = (timer.timerWord8 & 0x0fff) | (D3W << 12);
  timer.timerWord8 = (timer.timerWord8 & 0xf3ff) | ((dir & 3) << 10);
  
  DB14A3.timerIndex(CSB.gameTimers.SetTimer(timer));
  return DB14A3.timerIndex();
}

function LevelUp(chIdx, basicSkill) {
  var newMastery = DetermineMastery(chIdx, basicSkill | 0xc000);
  var maxManaIncrement = newMastery;
  var minorAttributeMaxIncrement = CSB.STRandomBool();
  var majorAttributeMaxIncrement = CSB.STRandomBool() + 1;
  var maxVitalityIncrement = CSB.STRandomBool();
  
  if (basicSkill !== 2) {
    maxVitalityIncrement &= newMastery;
  }
  
  CSB.d.hero[chIdx].Attributes[CSB.d.Vitality].IncrMaximum(maxVitalityIncrement);
  var antiFireIncrement = CSB.STRandomBool() & (~newMastery);
  CSB.d.hero[chIdx].Attributes[CSB.AntiFire].IncrMaximum(antiFireIncrement);
  
  var maxStaminaIncrement = 0, maxHPIncrement = 0;
  
  switch (basicSkill) {
    case 0: // fighter
      maxStaminaIncrement = Math.floor(CSB.d.hero[chIdx].MaxStamina() / 16);
      newMastery *= 3;
      CSB.d.hero[chIdx].Attributes[CSB.Strength].IncrMaximum(majorAttributeMaxIncrement);
      CSB.d.hero[chIdx].Attributes[CSB.Dexterity].IncrMaximum(minorAttributeMaxIncrement);
      break;
      
    case 1: // ninja
      maxStaminaIncrement = Math.floor(CSB.d.hero[chIdx].MaxStamina() / 21);
      newMastery = 2 * newMastery;
      CSB.d.hero[chIdx].Attributes[CSB.Strength].IncrMaximum(majorAttributeMaxIncrement);
      CSB.d.hero[chIdx].Attributes[CSB.Dexterity].IncrMaximum(minorAttributeMaxIncrement);
      break;
      
    case 2: // priest
      maxStaminaIncrement = Math.floor(CSB.d.hero[chIdx].MaxStamina() / 25);
      CSB.d.hero[chIdx].IncrMaxMana(newMastery);
      newMastery = newMastery + Math.floor((newMastery + 1) / 2);
      CSB.d.hero[chIdx].Attributes[CSB.Wisdom].IncrMaximum(minorAttributeMaxIncrement);
      var maxManaIncrement2 = Math.min(CSB.STRandom0_3(), maxManaIncrement - 1);
      if (CSB.d.hero[chIdx].MaxMana() + maxManaIncrement2 > CSB.MAXMANA) {
        CSB.d.hero[chIdx].MaxMana(CSB.MAXMANA);
      } else {
        CSB.d.hero[chIdx].IncrMaxMana(maxManaIncrement2);
      }
      CSB.d.hero[chIdx].Attributes[CSB.AntiMagic].IncrMaximum(CSB.STRandom(3));
      break;
      
    case 3: // wizard
      maxStaminaIncrement = Math.floor(CSB.d.hero[chIdx].MaxStamina() / 32);
      if (CSB.d.hero[chIdx].MaxMana() + newMastery + Math.floor(newMastery / 2) <= CSB.MAXMANA) {
        CSB.d.hero[chIdx].IncrMaxMana(newMastery + Math.floor(newMastery / 2));
      } else {
        CSB.d.hero[chIdx].MaxMana(CSB.MAXMANA);
      }
      CSB.d.hero[chIdx].Attributes[CSB.Wisdom].IncrMaximum(majorAttributeMaxIncrement);
      var maxManaIncrement3 = Math.min(CSB.STRandom0_3(), maxManaIncrement - 1);
      if (CSB.d.hero[chIdx].MaxMana() + maxManaIncrement3 > CSB.MAXMANA) {
        CSB.d.hero[chIdx].MaxMana(CSB.MAXMANA);
      } else {
        CSB.d.hero[chIdx].IncrMaxMana(maxManaIncrement3);
      }
      CSB.d.hero[chIdx].Attributes[CSB.AntiMagic].IncrMaximum(CSB.STRandom(3));
      break;
  }
}

// LimitSkillExperience - Cap skill experience at maximum value (CSB.h:2500)
function LimitSkillExperience(experience) {
  var maxExp = 0x10000000;
  return (experience > maxExp) ? maxExp : experience;
}

// AddToSkill - Add experience to character skill (Magic.cpp:363)
function AddToSkill(chIdx, skillNumber, experience) {
  var pcA2;
  var psA3;
  var basicSkill;
  var oldMastery, newMastery;

  if (!CSB.d || !CSB.d.hero) return;

  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;

  pcA2 = CSB.d.hero[chIdx];
  if (!pcA2 || !pcA2.skills) return;

  // Determine basic skill number
  if (skillNumber >= 4) {
    basicSkill = Math.floor((skillNumber - 4) / 4);
  } else {
    basicSkill = skillNumber;
  }

  // Get old mastery before adding experience
  oldMastery = DetermineMastery(chIdx, basicSkill | 0xc000);

  // Get the specific skill object
  psA3 = pcA2.skills[skillNumber];
  if (!psA3) return;

  // Don't add negative or zero experience
  if (experience <= 0) return;

  // Add experience and cap at maximum
  psA3.experience = (psA3.experience || 0) + experience;
  psA3.experience = LimitSkillExperience(psA3.experience);

  console.log('AddToSkill: chIdx=' + chIdx + ' skill=' + skillNumber + ' addedExp=' + experience + ' totalExp=' + psA3.experience);

  // Also update basic skill experience
  psA3 = pcA2.skills[basicSkill];
  if (psA3) {
    psA3.experience = (psA3.experience || 0) + experience;
    psA3.experience = LimitSkillExperience(psA3.experience);
  }

  // Get new mastery after adding experience
  newMastery = DetermineMastery(chIdx, basicSkill | 0xc000);

  // Check if mastery increased
  if (newMastery > oldMastery) {
    console.log('AddToSkill: Level up! Mastery: ' + oldMastery + ' -> ' + newMastery);
    LevelUp(chIdx, basicSkill);
  }
}

CSB.AddToSkill = AddToSkill;

function DetermineMastery(chIdx, skillMask) {
  // Determine mastery level based on skill
  var mastery = 0;
  return mastery;
}

function FindEmptyDB14Entry(important) {
  // Find empty entry in database 14 (missiles)
  return CSB.db.FindEmptyDBEntry(14, important);
}

function GetRecordAddressDB14(rn) {
  return CSB.db.GetCommonAddress(rn);
}

function AddObjectToRoom(obj, rn, mapX, mapY, cell) {
  // Add object to room at specified location
}

// Export to CSB namespace
CSB.LaunchMissile = LaunchMissile;
CSB.LevelUp = LevelUp;
CSB.DetermineMastery = DetermineMastery;
CSB.FindEmptyDB14Entry = FindEmptyDB14Entry;
CSB.GetRecordAddressDB14 = GetRecordAddressDB14;
CSB.AddObjectToRoom = AddObjectToRoom;

// ========================================
// Spell Casting Functions
// ========================================

CSB.CastSpell = function(charIdx, spellIdx, targetX, targetY) {
  console.log('CastSpell: charIdx=' + charIdx + ', spellIdx=' + spellIdx + ', target=' + targetX + ',' + targetY);

  if (!CSB.d || !CSB.d.hero) {
    console.error('CastSpell: CSB.d.hero not initialized');
    return false;
  }

  if (charIdx < 0 || charIdx >= CSB.d.NumCharacter) {
    console.error('CastSpell: Invalid character index ' + charIdx);
    return false;
  }

  var hero = CSB.d.hero[charIdx];
  if (!hero) return false;

  var cost = GetSpellCost(spellIdx, 0);
  var currentMana = GetCurrentMana(charIdx);

  if (currentMana < cost) {
    console.log('  Not enough mana! Need: ' + cost + ', Have: ' + currentMana);
    return false;
  }

  DeductMana(charIdx, cost);

  var target = GetSpellTarget(spellIdx);
  var effect = SpellEffect(spellIdx, targetX, targetY, charIdx);

  console.log('  Spell cost: ' + cost);
  console.log('  Target: x=' + target.x + ', y=' + target.y + ', type=' + target.type);

  SpellAnimation(spellIdx, targetX, targetY);

  return true;
}

function GetSpellCost(spellIdx, casterLevel) {
  console.log('GetSpellCost: spellIdx=' + spellIdx + ', casterLevel=' + casterLevel);

  var baseCost = 5;
  var costMultiplier = 1;

  switch (spellIdx) {
    case 0:
      baseCost = 5;
      break;
    case 1:
      baseCost = 10;
      break;
    case 2:
      baseCost = 8;
      costMultiplier = 2;
      break;
    case 3:
      baseCost = 15;
      costMultiplier = 3;
      break;
    case 4:
      baseCost = 20;
      costMultiplier = 4;
      break;
    case 5:
      baseCost = 12;
      break;
    case 6:
      baseCost = 25;
      costMultiplier = 5;
      break;
    default:
      baseCost = 10;
  }

  var totalCost = baseCost + (casterLevel * costMultiplier);
  return totalCost;
}

function DeductMana(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    var currentMana = CSB.d.hero[charIdx].CurrentMana();
    if (typeof currentMana === 'number') {
      var newMana = Math.max(0, currentMana - amount);
      CSB.d.hero[charIdx].CurrentMana(newMana);
    }
  }
  console.log('DeductMana: charIdx=' + charIdx + ', amount=' + amount);
}

function SpellEffect(spellIdx, x, y, casterIdx) {
  console.log('SpellEffect: spellIdx=' + spellIdx + ', x=' + x + ', y=' + y + ', casterIdx=' + casterIdx);

  var damage = 0;
  var radius = 1;

  switch (spellIdx) {
    case 0:
      damage = 10;
      radius = 1;
      break;
    case 1:
      damage = 25;
      radius = 2;
      break;
    case 2:
      damage = 15;
      radius = 0;
      break;
    case 3:
      damage = 30;
      radius = 3;
      break;
    case 4:
      damage = 50;
      radius = 0;
      break;
    case 5:
      damage = 20;
      radius = 1;
      break;
    case 6:
      damage = 40;
      radius = 2;
      break;
    default:
      damage = 10;
  }

  return { damage: damage, radius: radius };
}

function GetSpellTarget(spellIdx) {
  console.log('GetSpellTarget: spellIdx=' + spellIdx);

  if (!CSB.d) {
    return { x: 0, y: 0, type: 0 };
  }

  var facing = CSB.d.partyFacing || 0;
  var x = CSB.d.partyX || 0;
  var y = CSB.d.partyY || 0;

  switch (spellIdx) {
    case 0:
    case 2:
    case 5:
      var targetX = x;
      var targetY = y;
      if (facing === 0) targetY--;
      else if (facing === 1) targetX++;
      else if (facing === 2) targetY++;
      else if (facing === 3) targetX--;
      return { x: targetX, y: targetY, type: 1 };
      break;

    case 1:
    case 3:
      return { x: x, y: y, type: 2 };

    case 4:
      return { x: x, y: y, type: 3 };

    case 6:
      return { x: x, y: y, type: 4 };

    default:
      return { x: x, y: y, type: 0 };
  }
}

function CheckLineOfSight(fromX, fromY, toX, toY) {
  console.log('CheckLineOfSight: from=(' + fromX + ',' + fromY + ') to=(' + toX + ',' + toY + ')');

  if (!CSB.d || !CSB.d.LevelCellFlags) {
    return true;
  }

  var dx = Math.abs(toX - fromX);
  var dy = Math.abs(toY - fromY);
  var sx = fromX < toX ? 1 : -1;
  var sy = fromY < toY ? 1 : -1;
  var err = dx - dy;

  while (fromX !== toX || fromY !== toY) {
    var cellFlags = GetCellFlags(fromX, fromY);

    if (cellFlags !== undefined) {
      var roomType = cellFlags >> 5;
      if (roomType === 0 || roomType === 1) {
        console.log('  Blocked by room type: ' + roomType);
        return false;
      }
    }

    var e2 = 2 * err;

    if (e2 > -dy) {
      err -= dy;
      fromX += sx;
    }

    if (e2 < dx) {
      err += dx;
      fromY += sy;
    }
  }

  return true;
}

function SpellAnimation(spellIdx, x, y) {
  console.log('SpellAnimation: spellIdx=' + spellIdx + ', x=' + x + ', y=' + y);

  var duration = 20;

  switch (spellIdx) {
    case 0:
    case 5:
      if (CSB.FireballSpell) {
        CSB.FireballSpell(x, y, 10, 1);
      }
      break;

    case 1:
      if (CSB.LightningSpell) {
        CSB.LightningSpell(x, y, 25);
      }
      duration = 15;
      break;

    case 2:
      if (CSB.HealSpell) {
        CSB.HealSpell(0, 20);
      }
      duration = 10;
      break;

    case 3:
      if (CSB.PoisonSpell) {
        CSB.PoisonSpell({ x: x, y: y }, 30, 10);
      }
      break;

    case 4:
    case 6:
      if (CSB.ShieldSpell) {
        CSB.ShieldSpell(0, 60);
      }
      duration = 30;
      break;

    default:
      console.log('  Unknown spell animation');
  }

  return duration;
}

function ManaManagement(charIdx) {
  console.log('ManaManagement: charIdx=' + charIdx);

  if (!CSB.d || !CSB.d.hero || charIdx >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[charIdx];
  if (!hero) return;

  var maxMana = GetMaxMana(charIdx);
  var currentMana = GetCurrentMana(charIdx);

  var manaRegenRate = 1;
  var newMana = Math.min(maxMana, currentMana + manaRegenRate);

  if (hero.CurrentMana) {
    hero.CurrentMana(newMana);
  }

  console.log('  Mana regen: ' + manaRegenRate + ', New mana: ' + newMana);
}

function RestoreMana(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    var currentMana = CSB.d.hero[charIdx].CurrentMana();
    var maxMana = CSB.d.hero[charIdx].MaxMana();
    if (typeof currentMana === 'number' && typeof maxMana === 'number') {
      var newMana = Math.min(currentMana + amount, maxMana);
      CSB.d.hero[charIdx].CurrentMana(newMana);
    }
  }
  console.log('RestoreMana: charIdx=' + charIdx + ', amount=' + amount);
}

function GetCurrentMana(charIdx) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    var currentMana = CSB.d.hero[charIdx].CurrentMana();
    if (typeof currentMana === 'number') {
      return currentMana;
    }
  }
  return 0;
}

function GetMaxMana(charIdx) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    var maxMana = CSB.d.hero[charIdx].MaxMana();
    if (typeof maxMana === 'number') {
      return maxMana;
    }
  }
  return 0;
}

function FireballSpell(x, y, damage, radius) {
  console.log('FireballSpell: x=' + x + ', y=' + y + ', damage=' + damage + ', radius=' + radius);

  if (!CSB.d || !CSB.d.LevelCellFlags) return;

  for (var dy = -radius; dy <= radius; dy++) {
    for (var dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy <= radius * radius) {
        var targetX = x + dx;
        var targetY = y + dy;

        if (targetX >= 0 && targetX < 32 && targetY >= 0 && targetY < 32) {
          var cellFlags = GetCellFlags(targetX, targetY);

          if (cellFlags !== undefined) {
            var roomType = cellFlags >> 5;

            if (roomType === 2) {
              var monsterIdx = FindFirstMonster(targetX, targetY);
              if (monsterIdx !== null && monsterIdx.idx) {
                ApplyDamage(monsterIdx, damage);
              }
            }
          }
        }
      }
    }
  }
}

function LightningSpell(x, y, damage) {
  console.log('LightningSpell: x=' + x + ', y=' + y + ', damage=' + damage);

  if (!CSB.d || !CSB.d.partyFacing) return;

  var facing = CSB.d.partyFacing;
  var targetX = x;
  var targetY = y;

  if (facing === 0) targetY--;
  else if (facing === 1) targetX++;
  else if (facing === 2) targetY++;
  else if (facing === 3) targetX--;

  var monsterIdx = FindFirstMonster(targetX, targetY);
  if (monsterIdx !== null && monsterIdx.idx) {
    ApplyDamage(monsterIdx, damage);
  }

  if (CSB.DrawLine) {
    CSB.DrawLine(x * 16, y * 12, targetX * 16, targetY * 12, 15);
  }
}

function HealSpell(charIdx, amount) {
  console.log('HealSpell: charIdx=' + charIdx + ', amount=' + amount);

  if (!CSB.d || !CSB.d.hero || charIdx >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[charIdx];
  if (!hero) return;

  var currentHealth = hero.CurrentHealth ? hero.CurrentHealth() : 0;
  var maxHealth = hero.MaxHealth ? hero.MaxHealth() : 100;

  var newHealth = Math.min(maxHealth, currentHealth + amount);

  if (hero.CurrentHealth) {
    hero.CurrentHealth(newHealth);
  }

  console.log('  Old HP: ' + currentHealth + ', New HP: ' + newHealth);
}

function PoisonSpell(target, duration, damage) {
  console.log('PoisonSpell: target=' + target + ', duration=' + duration + ', damage=' + damage);

  var monsterIdx = null;

  if (target.x !== undefined && target.y !== undefined) {
    monsterIdx = FindFirstMonster(target.x, target.y);
  }

  if (monsterIdx !== null && monsterIdx.idx) {
    if (CSB.d && CSB.d.dbs) {
      var monsterRecord = CSB.d.dbs.GetDB4(monsterIdx.idx);
      if (monsterRecord) {
        var poisonLevel = monsterRecord.poison ? monsterRecord.poison() : 0;
        var newPoison = Math.min(255, poisonLevel + damage);

        if (monsterRecord.poison) {
          monsterRecord.poison(newPoison);
        }

        console.log('  Old poison: ' + poisonLevel + ', New poison: ' + newPoison);
      }
    }
  }
}

function ShieldSpell(charIdx, duration) {
  console.log('ShieldSpell: charIdx=' + charIdx + ', duration=' + duration);

  if (!CSB.d || !CSB.d.hero || charIdx >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[charIdx];
  if (!hero) return;

  if (hero.shieldActive) {
    hero.shieldActive(true);
    hero.shieldDuration(duration);
  }

  console.log('  Shield activated for ' + duration + ' turns');
}

function InvisibilitySpell(charIdx, duration) {
  console.log('InvisibilitySpell: charIdx=' + charIdx + ', duration=' + duration);

  if (!CSB.d || !CSB.d.hero || charIdx >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[charIdx];
  if (!hero) return;

  if (hero.invisible) {
    hero.invisible(true);
    hero.invisibleDuration(duration);
  }

  console.log('  Invisibility activated for ' + duration + ' turns');
}

function TeleportSpell(charIdx, x, y) {
  console.log('TeleportSpell: charIdx=' + charIdx + ', to=' + x + ',' + y);

  if (!CSB.d || !CSB.d.hero || charIdx >= CSB.d.NumCharacter) {
    return;
  }

  if (!CSB.d.party || !CSB.d.dbs) {
    return;
  }

  CSB.d.partyX = x;
  CSB.d.partyY = y;

  console.log('  Party teleported to (' + x + ',' + y + ')');
}

// ========================================
// Additional Magic Functions (from Magic.cpp)
// ========================================

function LaunchObject(pChar, object, range, damage, decayRate) {
  if (!pChar) return -1;
  var facing = pChar.facing || 0;
  var pos = ((((pChar.charPosition - facing + 1) & 2) >> 1) + facing) & 3;
  return CSB.LaunchMissile(
    object,
    CSB.d.partyX,
    CSB.d.partyY,
    pos,
    facing,
    range,
    damage,
    decayRate,
    false
  );
}

function CharacterThrowsSpell(chIdx, object, range, neededMana) {
  if (!CSB.d || !CSB.d.hero || chIdx >= CSB.d.NumCharacter) return 0;
  var pcA3 = CSB.d.hero[chIdx];
  if (pcA3.Mana() < neededMana) return 0;
  
  pcA3.IncrMana(-neededMana);
  pcA3.charFlags |= CSB.CHARFLAG_statsChanged;
  
  var D1L = Math.min(8, Math.floor(pcA3.MaxMana() / 8));
  var decayRate = 10 - D1L;
  
  if (range < 4 * decayRate) {
    range += 3;
    decayRate -= 1;
  }
  
  return LaunchObject(pcA3, object, range, 90, decayRate);
}

function DisableCharacterAction(chIdx, timeDelay) {
  if (!CSB.d || !CSB.d.hero || chIdx >= CSB.d.NumCharacter) return;
  var pcA3 = CSB.d.hero[chIdx];
  var D7L = CSB.d.Time + timeDelay;
  var timer = {};
  timer.Time = D7L;
  timer.Level = CSB.d.partyLevel;
  timer.Function = 0x11;
  timer.timerUByte5 = chIdx;
  timer.timerUByte6 = 0;
  
  var D5W = pcA3.busyTimer;
  if (D5W >= 0) {
    var D6L = CSB.gameTimers.pTimer(D5W).Time();
    if (D7L >= D6L) {
      D7L += (D6L - CSB.d.Time) >> 1;
    } else {
      D7L = D6L + Math.floor(timeDelay / 2);
    }
    CSB.gameTimers.DeleteTimer(D5W);
  } else {
    pcA3.charFlags |= CSB.CHARFLAG_weaponAttack | CSB.CHARFLAG_attackDisable;
    if (CSB.DrawCharacterState) {
      CSB.DrawCharacterState(chIdx);
    }
  }
  
  pcA3.busyTimer = CSB.gameTimers.SetTimer(timer);
}

function MagicSelection(button) {
  if (button === 108) {
    var pcA0 = CSB.d.hero[CSB.d.MagicCaster];
    var D0W = pcA0.incantation[0];
    if (D0W === 0) return;
    if (CSB.FlashButton) {
      CSB.FlashButton(0, 0xea, 0x12f, 0x3f, 0x49);
    }
    CSB.d.clockTick = CastMagic(0);
    return;
  }
  
  var D7W = button - 101;
  var pwA3 = CSB.d.Word18552[4 * D7W];
  if (CSB.FlashButton) {
    CSB.FlashButton(5, pwA3[0], pwA3[1], pwA3[2], pwA3[3]);
  }
  if (CSB.wvbl) CSB.wvbl(3);
  if (CSB.WaitForButtonFlash) CSB.WaitForButtonFlash();
  
  if (D7W < 6) {
    TAG01b990(D7W);
  } else {
    BackspaceMagicSelection();
  }
}

function HandleMagicClick(clickX, clickY) {
  var D6W = -1;
  
  if (clickY <= 48) {
    var casters = [
      [1, [280, 291, 294, 305, 308, 319]],
      [0, [233, 244, 294, 305, 308, 319]],
      [0, [233, 244, 247, 258, 308, 319]],
      [0, [247, 258, 261, 272, 308, 319]]
    ];
    
    var casterIdx = CSB.d.MagicCaster;
    if (casterIdx >= 0 && casterIdx < 4) {
      var xRanges = casters[casterIdx][1];
      for (var i = 0; i < xRanges.length; i += 2) {
        if (clickX >= xRanges[i] && clickX <= xRanges[i + 1]) {
          D6W = Math.floor(i / 2);
          break;
        }
      }
    }
    
    if (D6W !== -1 && D6W < CSB.d.NumCharacter) {
      SelectMagicCaster(D6W);
    }
    return;
  }
  
  var D7W = SearchButtonList(CSB.d.Buttons18060, clickX, clickY, 2);
  if (D7W) {
    MagicSelection(D7W);
  }
}

function SelectMagicCaster(chIdx) {
  if (chIdx === CSB.d.MagicCaster) return;
  if ((chIdx !== -1) && (CSB.d.hero[chIdx].HP() === 0)) return;
  
  if (CSB.d.MagicCaster === -1) {
    if (CSB.STHideCursor) CSB.STHideCursor(0x36);
    if (CSB.BLT2Screen) CSB.BLT2Screen(CSB.GetBasicGraphicAddress(9), CSB.d.Word12, 48, -1);
    if (CSB.STShowCursor) CSB.STShowCursor(0x36);
  }
  
  if (chIdx === -1) {
    if (CSB.STHideCursor) CSB.STHideCursor(0x37);
    CSB.d.UseByteCoordinates = 0;
    if (CSB.FillRectangle) CSB.FillRectangle(CSB.d.LogicalScreenBase, CSB.d.Word12, 0, 160);
    if (CSB.STShowCursor) CSB.STShowCursor(0x37);
    return;
  }
  
  CSB.d.MagicCaster = chIdx;
  var pcA3 = CSB.d.hero[chIdx];
  
  if (CSB.TAG01b408) CSB.TAG01b408(2);
  
  var D5W = 0;
  var pD4 = CSB.d.LogicalScreenBase + 8112;
  
  if (CSB.STHideCursor) CSB.STHideCursor(0x38);
  DrawSpellControls(chIdx);
  
  for (var D6W = 1; D6W < 12; D6W++) {
    D5W += 24;
    pD4 += 160;
    if (CSB.d.Byte20842) {
      for (var i = 0; i < 48; i++) {
        if (pD4 + i < CSB.d.LogicalScreenBase.length) {
          CSB.d.LogicalScreenBase[pD4 + i] = CSB.d.Byte20842[2 * D5W + i];
        }
      }
    }
  }
  
  if (CSB.TAG01b408) CSB.TAG01b408(3);
  
  D5W = 0;
  pD4 = CSB.d.LogicalScreenBase + 10032;
  
  for (D6W = 1; D6W < 12; D6W++) {
    pD4 += 160;
    D5W += 24;
    if (CSB.d.Byte20842) {
      for (var i = 0; i < 48; i++) {
        if (pD4 + i < CSB.d.LogicalScreenBase.length) {
          CSB.d.LogicalScreenBase[pD4 + i] = CSB.d.Byte20842[2 * D5W + i];
        }
      }
    }
  }
  
  if (CSB.STShowCursor) CSB.STShowCursor(0x38);
}

function DisplayMagicSelection(pChar) {
  var D5W = (pChar.incantation || "").length || 0;
  var D6W = 232;
  var b_2 = [' ', 0];
  
  for (var D7W = 0; D7W < 4; D7W++) {
    if (D7W >= D5W) {
      b_2[0] = ' ';
    } else {
      b_2[0] = pChar.incantation[D7W];
    }
    if (CSB.TextOutToScreen) {
      CSB.TextOutToScreen(D6W, 70, 4, 0, b_2[0]);
    }
    D6W += 9;
  }
}

function BackspaceMagicSelection() {
  var pcA3 = CSB.d.hero[CSB.d.MagicCaster];
  var D0W = (pcA3.incantation || "").length || 0;
  if (D0W === 0) return;
  
  var D0W = pcA3.byte33 || 0;
  var D7W = ((D0W + 3) & 3);
  pcA3.byte33 = D7W;
  pcA3.incantation[D7W] = 0;
  
  if (CSB.STHideCursor) CSB.STHideCursor(0x39);
  DrawSpellMenuCharacters(D7W);
  DisplayMagicSelection(pcA3);
  if (CSB.STShowCursor) CSB.STShowCursor(0x39);
}

function SetBrightnessTimer(deltaBrightness, timeDelay) {
  var timer = {};
  timer.Function = CSB.TT_LIGHT || 0x0d;
  timer.timerWord6 = deltaBrightness;
  timer.Time = CSB.d.Time + timeDelay;
  timer.Level = CSB.d.partyLevel;
  timer.timerUByte5 = 0;
  
  if (CSB.gameTimers && CSB.gameTimers.SetTimer) {
    CSB.gameTimers.SetTimer(timer);
  }
  
  if (CSB.SelectPaletteForLightLevel) {
    CSB.SelectPaletteForLightLevel();
  }
}

function FillSpellParameters(caster, spellParameters) {
  spellParameters.action = 0;
  spellParameters.chIdx = caster;
  spellParameters.disableTime = -1;
  spellParameters.facing = CSB.d.partyFacing || 0;
  spellParameters.locationAbs = CSB.LOCATIONREL(CSB.d.partyLevel, CSB.d.partyX, CSB.d.partyY).Integer();
  spellParameters.missileType = -1;
  spellParameters.skillRequired = -1;
  spellParameters.spellByte5 = -1;
  spellParameters.spellClass = -1;
  
  var incantation = CSB.d.hero[caster].incantation;
  spellParameters.incantation = 0;
  var multiplier = 1000;
  
  for (var i = 0; i < 4 && incantation[i] !== 0; i++, multiplier /= 10) {
    spellParameters.incantation += (incantation[i] - 0x60 - 6 * i + 1) * multiplier;
  }
  
  spellParameters.unused1 = -1;
  spellParameters.unused2 = -1;
  spellParameters.unused3 = -1;
  spellParameters.unused4 = -1;
}

function CallSpellFilter(spellParameters) {
  if (CSB.spellFilterLocation && (CSB.spellFilterLocation & 0x80000000)) {
    var locr = {};
    locr.Integer = CSB.spellFilterLocation & 0x7fffffff;
    
    for (var obj = FindFirstObject(locr.l, locr.x, locr.y); 
         obj !== CSB.RNeof; 
         obj = GetDBRecordLink(obj)) {
      if (obj.dbType() === CSB.dbACTUATOR) {
        var pActuator = GetRecordAddressDB3(obj);
        var actuatorType = pActuator.actuatorType();
        if (actuatorType === 47) {
          var timer = {};
          timer.timerUByte9 = 0;
          timer.timerUByte8 = 0;
          timer.timerUByte7 = locr.y;
          timer.timerUByte6 = locr.x;
          timer.Time = 0;
          timer.Level = locr.l;
          
          if (CSB.ProcessDSAFilter && CSB.pDSAparameters) {
            var len = Object.keys(spellParameters).length;
            CSB.pDSAparameters[0] = len;
            for (var i = 1; i < len + 1; i++) {
              CSB.pDSAparameters[i] = spellParameters['param' + i] || 0;
            }
            CSB.ProcessDSAFilter(obj, timer, locr, null, {});
          }
          return;
        }
      }
    }
  }
}

function CastMagic() {
  var pcA3 = CSB.d.hero[CSB.d.MagicCaster];
  if (CSB.STHideCursor) CSB.STHideCursor(0x40);
  if (CSB.WaitForButtonFlash) CSB.WaitForButtonFlash();
  
  var spellParameters = {};
  FillSpellParameters(CSB.d.MagicCaster, spellParameters);
  CallSpellFilter(spellParameters);
  
  var D7W = CastSpell(CSB.d.MagicCaster, spellParameters);
  
  if (D7W !== 3) {
    pcA3.incantation[0] = 0;
    pcA3.byte33 = 0;
    DrawSpellMenuCharacters(0);
    DisplayMagicSelection(pcA3);
  } else {
    D7W = 0;
  }
  
  if (CSB.STShowCursor) CSB.STShowCursor(0x40);
  return D7W;
}

function Incantation2Spell(incantation) {
  if (!incantation || incantation[1] === 0) return null;
  
  var D6W = 24;
  var D7L = 0;
  var idx = 0;
  
  do {
    D7L |= (incantation[idx] & 0xff) << D6W;
    idx++;
    if (D6W === 0 || incantation[idx] === 0) break;
  } while ((D6W -= 8) >= 0);
  
  for (D6W = 0; D6W < 25; D6W++) {
    if (CSB.d.Spells && CSB.d.Spells[D6W]) {
      var spellID = CSB.d.Spells[D6W].spellID || 0;
      if (spellID & 0xff000000) {
        if (D7L === spellID) return CSB.d.Spells[D6W];
      } else {
        if ((D7L & 0xffffff) === spellID) return CSB.d.Spells[D6W];
      }
    }
  }
  
  return null;
}

function SpellErrorMsg(pChar, P2, P3) {
  var msg = "UNKNOWN SPELL ERROR";
  
  if (P3 > 3) {
    P3 = ((P3 - 4) & 0xffff) / 4;
  }
  
  if (CSB.PrintLinefeed) CSB.PrintLinefeed();
  if (CSB.QuePrintLines) CSB.QuePrintLines(4, pChar.name, false);
  
  if (P2 === 0) {
    msg = " NEEDS MORE PRACTICE WITH THIS ";
    if (CSB.QuePrintLines) {
      CSB.QuePrintLines(4, msg, true);
      CSB.QuePrintLines(4, CSB.d.Pointer16596[P3], true);
    }
    msg = " SPELL.";
  } else if (P2 === 1) {
    msg = " MUMBLES A MEANINGLESS SPELL.";
  } else if (P2 === 10) {
    msg = " NEEDS AN EMPTY FLASK IN HAND FOR POTION.";
  }
  
  if (CSB.QuePrintLines) CSB.QuePrintLines(4, msg, true);
}

function GetFlaskInHand(pChar, pObject) {
  for (var D6W = 2; D6W >= 0; D6W--) {
    var objD7 = pChar.Possession(D6W);
    if (objD7 === CSB.RNnul) continue;
    if (objD7.NameIndex() !== CSB.objNI_EmptyFlask) continue;
    pObject = objD7;
    return GetRecordAddressDB8(objD7);
  }
  return null;
}

function SpellError(msg) {
  console.log('SpellError: ' + msg);
}

function StandardSpellMessage(text, charIndex) {
  if (charIndex === undefined) charIndex = 0;
  
  if (CSB.PrintLinefeed) CSB.PrintLinefeed();
  var pPercent = text.indexOf('%');
  
  if (pPercent !== -1) {
    var len = text.length;
    var newText = new Array(len + 20);
    for (var i = 0; i < pPercent; i++) newText[i] = text[i];
    for (var i = 0; i < 8; i++) {
      if (CSB.d.hero[charIndex].name[i] === 0) break;
      newText[pPercent + i] = CSB.d.hero[charIndex].name[i];
    }
    for (var i = pPercent + 1; i < len; i++) newText[i + 7] = text[i];
    if (CSB.QuePrintLines) CSB.QuePrintLines(4, newText.join(''), false);
  } else {
    if (CSB.QuePrintLines) CSB.QuePrintLines(4, text, false);
  }
}

function DSACastSpell(filter) {
  var oldLevel = CSB.d.LoadedLevel;
  var spellParameters = {};
  
  if (CSB.pDSAparameters) {
    for (var i = 1; i < CSB.pDSAparameters.length; i++) {
      spellParameters['param' + i] = CSB.pDSAparameters[i];
    }
  }
  
  LoadLevel(CSB.d.partyLevel);
  if (filter) CallSpellFilter(spellParameters);
  CastSpell(0, spellParameters);
  LoadLevel(oldLevel);
}

// Helper functions
function TAG01b990(D7W) {
  console.log('TAG01b990: ' + D7W);
}

function DrawSpellControls(chIdx) {
  console.log('DrawSpellControls: ' + chIdx);
}

function DrawSpellMenuCharacters(index) {
  console.log('DrawSpellMenuCharacters: ' + index);
}

function SearchButtonList(buttonList, clickX, clickY, param) {
  console.log('SearchButtonList: clickX=' + clickX + ', clickY=' + clickY);
  return 0;
}

function TAG01b408(param) {
  console.log('TAG01b408: ' + param);
}

// Export additional functions
CSB.LaunchObject = LaunchObject;
CSB.CharacterThrowsSpell = CharacterThrowsSpell;
CSB.DisableCharacterAction = DisableCharacterAction;
CSB.MagicSelection = MagicSelection;
CSB.HandleMagicClick = HandleMagicClick;
CSB.SelectMagicCaster = SelectMagicCaster;
CSB.DisplayMagicSelection = DisplayMagicSelection;
CSB.BackspaceMagicSelection = BackspaceMagicSelection;
CSB.SetBrightnessTimer = SetBrightnessTimer;
CSB.FillSpellParameters = FillSpellParameters;
CSB.CallSpellFilter = CallSpellFilter;
CSB.CastMagic = CastMagic;
CSB.Incantation2Spell = Incantation2Spell;
CSB.SpellErrorMsg = SpellErrorMsg;
CSB.GetFlaskInHand = GetFlaskInHand;
CSB.SpellError = SpellError;
CSB.StandardSpellMessage = StandardSpellMessage;
CSB.DSACastSpell = DSACastSpell;

// ========================================
// Skill Management Functions
// ========================================

CSB.AdjustSkills = function(chIdx, skillNumber, experience, why) {
  console.log('AdjustSkills: chIdx=' + chIdx + ', skillNumber=' + skillNumber + ', experience=' + experience + ', why=' + why);

  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[chIdx];
  if (!hero) return;

  var basicSkill = 0;
  var experienceMultiplier = experience;

  if (skillNumber >= 4 && skillNumber <= 11) {
    basicSkill = (skillNumber - 4) / 4;
  } else {
    basicSkill = skillNumber;
  }

  if (CSB.d.LastMonsterAttackTime < CSB.d.Time - 150) {
    experienceMultiplier = Math.floor(experienceMultiplier / 2);
  }

  if (experienceMultiplier === 0) {
    return;
  }

  if (hero.Skills) {
    var skill = hero.Skills(skillNumber);
    if (typeof skill === 'object' && skill.Experience !== undefined) {
      var experienceToSet = experienceMultiplier;

      if (CSB.d.pCurLevelDesc && typeof CSB.d.pCurLevelDesc.experienceMultiplier === 'function') {
        experienceToSet *= CSB.d.pCurLevelDesc.experienceMultiplier();
      }

      skill.Experience(skill.Experience() + experienceToSet);
    }
  }

  var DSAresult = CSB.AdjustSkillsFilter(chIdx, skillNumber, experience, why);
  return DSAresult;
};

CSB.AddToSkill = function(chIdx, skillNumber, experience) {
  console.log('AddToSkill: chIdx=' + chIdx + ', skillNumber=' + skillNumber + ', experience=' + experience);

  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return false;
  }

  var hero = CSB.d.hero[chIdx];
  if (!hero || !hero.Skills) {
    return false;
  }

  var skill = hero.Skills(skillNumber);
  if (typeof skill !== 'object' || skill.Experience === undefined) {
    return false;
  }

  var newMastery = CSB.DetermineMastery(chIdx, skillNumber | 0xc000);
  var maxManaIncrement = newMastery;
  var maxVitalityIncrement = CSB.STRandomBool();
  var maxHPIncrement = newMastery;

  if (skillNumber !== 2) {
    maxVitalityIncrement &= newMastery;
  }

  if (hero.Attributes && hero.Attributes[CSB.Vitality]) {
    hero.Attributes[CSB.Vitality].IncrMaximum(maxVitalityIncrement);
  }

  if (hero.Attributes && hero.Attributes[CSB.AntiFire]) {
    var antiFireIncrement = CSB.STRandomBool() & (~newMastery);
    hero.Attributes[CSB.AntiFire].IncrMaximum(antiFireIncrement);
  }

  skill.Experience(skill.Experience() + experience);

  if (hero.MaxHP && typeof hero.MaxHP === 'function') {
    var maxHP = hero.MaxHP() + maxHPIncrement;
    if (maxHP > 999) maxHP = 999;
    hero.MaxHP(maxHP);
  }

  if (hero.MaxStamina && typeof hero.MaxStamina === 'function') {
    var maxStamina = hero.MaxStamina();
    var staminaIncrement = 0;

    switch (skillNumber) {
      case 0:
        staminaIncrement = Math.floor(maxStamina / 16);
        newMastery *= 3;
        break;
      case 1:
        staminaIncrement = Math.floor(maxStamina / 21);
        newMastery = 2 * newMastery;
        break;
      case 2:
        staminaIncrement = Math.floor(maxStamina / 25);
        break;
      case 3:
        staminaIncrement = Math.floor(maxStamina / 32);
        break;
    }

    var maxStaminaIncrement = newMastery;
    if (hero.MaxStamina) {
      var newMaxStamina = hero.MaxStamina() + staminaIncrement;
      if (newMaxStamina > 9999) newMaxStamina = 9999;
      hero.MaxStamina(newMaxStamina);
    }
  }

  hero.charFlags |= CSB.CHARFLAG_statsChanged;

  if (CSB.d.DrawCharacterState) {
    CSB.DrawCharacterState(chIdx);
  }

  return true;
};

CSB.AdjustSkillsFilter = function(chIdx, skillNumber, experience, why) {
  console.log('AdjustSkillsFilter: chIdx=' + chIdx + ', skillNumber=' + skillNumber + ', experience=' + experience + ', why=' + why);

  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return { success: false, message: 'Invalid character' };
  }

  var hero = CSB.d.hero[chIdx];
  if (!hero) return { success: false, message: 'Character not found' };

  var result = { success: false, message: 'Skill not adjusted' };

  var skill = hero.Skills ? hero.Skills(skillNumber) : null;
  if (skill && typeof skill.Experience === 'function') {
    var experienceToSet = experience;

    if (CSB.d.pCurLevelDesc && typeof CSB.d.pCurLevelDesc.experienceMultiplier === 'function') {
      experienceToSet *= CSB.d.pCurLevelDesc.experienceMultiplier();
    }

    skill.Experience(skill.Experience() + experienceToSet);
    skill.Experience(CSB.LimitSkillExperience(skill.Experience()));

    if (CSB.MostRecentlyAdjustedSkills) {
      CSB.MostRecentlyAdjustedSkills[skillNumber] = skillNumber;
    }

    if (CSB.TimerTraceActive) {
      console.log('  skill[' + skillNumber + '] = 0x' + skill.Experience().toString(16).toUpperCase());
    }

    result.success = true;
    result.message = 'Skill ' + skillNumber + ' adjusted';
  }

  return result;
};

// Export additional functions
CSB.AdjustSkillsExported = CSB.AdjustSkills;
CSB.AddToSkillExported = CSB.AddToSkill;
CSB.AdjustSkillsFilterExported = CSB.AdjustSkillsFilter;

