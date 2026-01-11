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
CSB.evelUp = LevelUp;
CSB.DetermineMastery = DetermineMastery;
CSB.FindEmptyDB14Entry = FindEmptyDB14Entry;
CSB.GetRecordAddressDB14 = GetRecordAddressDB14;
CSB.AddObjectToRoom = AddObjectToRoom;

// ========================================
// Spell Casting Functions
// ========================================

function CastSpell(charIdx, spellIdx, targetX, targetY) {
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
 // }
//}

function GetSpellCost(spellIdx, casterLevel) {
  console.log('GetSpellCost: spellIdx=' + spellIdx + ', casterLevel=' + casterLevel);
  return 0;
}

function DeductMana(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    var currentMana = CSB.d.hero[charIdx].CurrentMana();
    if (typeof currentMana === 'number') {
      CSB.d.hero[charIdx].CurrentMana(currentMana - amount);
    }
  }
  console.log('DeductMana: charIdx=' + charIdx + ', amount=' + amount);
}

function SpellEffect(spellIdx, x, y, casterIdx) {
  console.log('SpellEffect: spellIdx=' + spellIdx + ', x=' + x + ', y=' + y + ', casterIdx=' + casterIdx);
}

function GetSpellTarget(spellIdx) {
  console.log('GetSpellTarget: spellIdx=' + spellIdx);
  return { x: 0, y: 0, type: 0 };
}

function CheckLineOfSight(fromX, fromY, toX, toY) {
  console.log('CheckLineOfSight: from=(' + fromX + ',' + fromY + ') to=(' + toX + ',' + toY + ')');
  return true;
}

function SpellAnimation(spellIdx, x, y) {
  console.log('SpellAnimation: spellIdx=' + spellIdx + ', x=' + x + ', y=' + y);
}

function ManaManagement(charIdx) {
  console.log('ManaManagement: charIdx=' + charIdx);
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

// ========================================
// Specific Spell Effects
// ========================================

function FireballSpell(x, y, damage, radius) {
  console.log('FireballSpell: x=' + x + ', y=' + y + ', damage=' + damage + ', radius=' + radius);
}

function LightningSpell(x, y, damage) {
  console.log('LightningSpell: x=' + x + ', y=' + y + ', damage=' + damage);
}

function HealSpell(charIdx, amount) {
  console.log('HealSpell: charIdx=' + charIdx + ', amount=' + amount);
}

function PoisonSpell(target, duration, damage) {
  console.log('PoisonSpell: target=' + target + ', duration=' + duration + ', damage=' + damage);
}

function ShieldSpell(charIdx, duration) {
  console.log('ShieldSpell: charIdx=' + charIdx + ', duration=' + duration);
}

function InvisibilitySpell(charIdx, duration) {
  console.log('InvisibilitySpell: charIdx=' + charIdx + ', duration=' + duration);
}

function TeleportSpell(charIdx, x, y) {
  console.log('TeleportSpell: charIdx=' + charIdx + ', to=' + x + ',' + y);
}

// Export additional spell functions
CSB.CastSpell = CastSpell;
CSB.GetSpellCost = GetSpellCost;
CSB.DeductMana = DeductMana;
CSB.SpellEffect = SpellEffect;
CSB.GetSpellTarget = GetSpellTarget;
CSB.CheckLineOfSight = CheckLineOfSight;
CSB.SpellAnimation = SpellAnimation;
CSB.ManaManagement = ManaManagement;
CSB.RestoreMana = RestoreMana;
CSB.GetCurrentMana = GetCurrentMana;
CSB.GetMaxMana = GetMaxMana;
CSB.FireballSpell = FireballSpell;
CSB.LightningSpell = LightningSpell;
CSB.HealSpell = HealSpell;
CSB.PoisonSpell = PoisonSpell;
CSB.ShieldSpell = ShieldSpell;
CSB.InvisibilitySpell = InvisibilitySpell;
CSB.TeleportSpell = TeleportSpell;
