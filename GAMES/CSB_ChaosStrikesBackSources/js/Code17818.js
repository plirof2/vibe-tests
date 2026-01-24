// Code17818.cpp - Mastery determination and 10-second update
// TAG015f1e, TAG017818
// ES5 Conversion Complete

var CSB = CSB || {};

// Stub functions for dependencies
function GetBasicGraphicAddress(index) {
  // Return address of basic graphic
  return new Uint8Array(128 * 16);
}

function DeleteFootprintEntry(index) {
  if (!CSB.d || !CSB.d.footprintQueue || index < 0 || index >= CSB.d.footprintQueue.length) {
    return;
  }
  
  // Remove footprint from queue
  var footprint = CSB.d.footprintQueue[index];
  if (footprint) {
    // Clear footprint at this location
    if (typeof CSB.ClearFootprint === 'function') {
      CSB.ClearFootprint(footprint.x, footprint.y, footprint.level);
    }
    
    // Remove from queue
    CSB.d.footprintQueue[index] = null;
    
    // Compact queue if needed
    var hasNulls = false;
    for (var i = 0; i < CSB.d.footprintQueue.length; i++) {
      if (CSB.d.footprintQueue[i] === null) {
        hasNulls = true;
        break;
      }
    }
    
    if (hasNulls) {
      var newQueue = [];
      for (var i = 0; i < CSB.d.footprintQueue.length; i++) {
        if (CSB.d.footprintQueue[i] !== null) {
          newQueue.push(CSB.d.footprintQueue[i]);
        }
      }
      CSB.d.footprintQueue = newQueue;
    }
    
    console.log('DeleteFootprintEntry: Removed footprint at index ' + index);
  }
}

//   TAG015f1e
function DetermineMastery(chIdx, skill, traceID) {
  var experience = 0;
  var mastery = 1;
  var objNID4 = 0;
  var objNID5 = 0;
  var ignorePossessions = 0;
  var ignoreTemporaryAdjustments = 0;

  if (traceID !== null) {
    console.log(traceID + "Enter DetermineMastery(hero=" + CSB.d.hero[chIdx].name + ", skill=" + skill + ")");
  }

  if (CSB.d.PartySleeping !== 0) {
    if (traceID !== null) {
      console.log(traceID + "Party sleeping. Report mastery=1.");
    }
    return 1;
  }

  ignoreTemporaryAdjustments = (skill & 0x8000);
  ignorePossessions = (skill & 0x4000);
  skill &= 0x3fff;

  if (traceID !== null) {
    console.log(traceID + "Extract two flags from skill number.");
    console.log(traceID + "flag8000 = skill&0x8000 --> " + ignoreTemporaryAdjustments);
    console.log(traceID + "flag4000 = skill&0x4000 --> " + ignorePossessions);
    console.log(traceID + "SkillNumber = " + skill);
  }

  var pChar = CSB.d.hero[chIdx];
  var pSkill = pChar.skills92[skill];
  experience = pSkill.experience;
  if (ignoreTemporaryAdjustments === 0) {
    experience += pSkill.tempAdjust;
  }
  if (skill > 3) {
    pSkill = pChar.skills92[(skill - 4) / 4];
    experience += pSkill.experience;
    if (ignoreTemporaryAdjustments === 0) {
      experience += pSkill.tempAdjust;
    }
    experience >>= 1;
  }

  for (mastery = 1; experience >= 500; mastery++) {
    experience >>= 1;
  }

  if (traceID !== null) {
    console.log(traceID + "Mastery = log2(Experience=" + experience + ") --> " + mastery);
  }

  if (ignorePossessions === 0) {
    objNID4 = pChar.Possession(1).NameIndex();
    if (objNID4 === 44) { // objNI_TheFirestaff_a
      mastery++;
      if (traceID !== null) {
        console.log(traceID + "flag4000==0 and Firestaff_a so increment mastery->" + mastery);
      }
    } else if (objNID4 === 45) { // objNI_TheFirestaff_b
      mastery += 2;
      if (traceID !== null) {
        console.log(traceID + "flag4000==0 and Firestaff_b so add 2 to mastery -->" + mastery);
      }
    }

    objNID5 = pChar.Possession(10).NameIndex();
    switch (skill) {
      case 3: // SKILL_Wizard
        if (objNID5 === 30) { // objNI_PendantFeral
          mastery++;
          if (traceID !== null) {
            console.log(traceID + "flag4000==0 and skill==3 and wearing PendantFeral so Increment mastery -->" + mastery);
          }
        }
        break;

      case 15: // Priestly skill (defend)
        if (objNID5 === 14) { // objNI_EkkhardCross
          mastery++;
          if (traceID !== null) {
            console.log(traceID + "flag4000==0 and skill=15 and wearing EkkhardCross so increment mastery --> " + mastery);
          }
        }
        break;

      case 13: // Priestly skill (heal)
        if (objNID5 === 13 || objNID4 === 20) { // objNI_GemOfAges or objNI_SceptreOfLyf
          if (traceID !== null) {
            console.log(traceID + "flag4000==0 and skill==13 and wearing GemOfAges or using SceptreOfLyf so increment mastery --> " + mastery);
          }
          mastery++;
        }
        break;

      case 14: // Priestly skill (influence)
        if (objNID5 === 21) { // objNI_Moonstone
          mastery++;
          if (traceID !== null) {
            console.log(traceID + "flag4000==0 and skill==14 and wearing Moonstone so increment mastery --> " + mastery);
          }
        }
        break;
    }
  }

  if (traceID !== null) {
    console.log(traceID + "Mastery of skill " + skill + " is " + mastery);
  }

  return mastery;
}

//   TAG017818 - 2.5 seconds while sleeping
function TenSecondUpdate() {
  if (CSB.d.NumCharacter === 0) return;

  // Update footprints
  var LOCAL_6 = 0x2bad;
  var D3W = CSB.d.partyX & 31;
  LOCAL_6 = (LOCAL_6 & 0xffe0) | D3W;
  var D4W = CSB.d.partyY & 31;
  LOCAL_6 = (LOCAL_6 & 0xfc1f) | (D4W << 5);
  LOCAL_6 = (LOCAL_6 & 0x03ff) | ((CSB.d.partyLevel & 63) << 10);

  for (var i = 0; i < CSB.d.NumFootprintEnt - 1; i++) {
    var pwA1 = CSB.d.PartyFootprints[i];
    var D0L = 0;
    var D0W = (CSB.d.Byte13220[i] - 1);
    var result = Math.max(0, D0W);
    CSB.d.Byte13220[i] = result;
    if (result !== 0) continue;
    if (i !== 0) continue;
    DeleteFootprintEntry(0);
    break;
  }

  // Calculate random value from time
  var random112 = (CSB.d.Time & 0x40) | ((CSB.d.Time & 0x80) >> 2) | ((CSB.d.Time & 0x100) >> 4);

  // Update each character
  for (var chIdx = 0; chIdx < CSB.d.NumCharacter; chIdx++) {
    var pcA3 = CSB.d.hero[chIdx];
    if (pcA3.HP() === 0) continue;
    if (chIdx + 1 === CSB.d.PotentialCharacterOrdinal) continue;

    // Mana regeneration
    if (pcA3.Mana() < pcA3.MaxMana()) {
      var magicMastery = DetermineMastery(chIdx, 3) + DetermineMastery(chIdx, 14);
      var magicMasteryPlusWisdom = magicMastery + pcA3.Attributes[1].Current(); // Wisdom
      if (random112 >= magicMasteryPlusWisdom) {
        if (pcA3.Mana() > pcA3.MaxMana()) {
          pcA3.IncrMana(-1);
        }
      } else {
        var manaAdjust = pcA3.MaxMana() / 40;
        var actualManaAdjust = CSB.d.PartySleeping ? manaAdjust * 2 : manaAdjust + 1;
        var staminaAdjust = manaAdjust * Math.max(7, 16 - magicMastery);
        pcA3.Mana(pcA3.Mana() + Math.min(actualManaAdjust, pcA3.MaxMana() - pcA3.Mana()));
      }
    } else {
      if (pcA3.Mana() > pcA3.MaxMana()) {
        pcA3.IncrMana(-1);
      }
    }

    // Decay temporary skill adjustments
    for (var i = 19; i >= 0; i--) {
      if (pcA3.skills92[i].tempAdjust > 0) {
        pcA3.skills92[i].tempAdjust--;
      }
    }

    // Stamina and food/water management
    var maxStamina = pcA3.MaxStamina();
    var targetStamina = pcA3.Stamina();
    var staminaLoss = 0;
    for (var D4W = maxStamina >> 8; D4W > 0; D4W--, targetStamina < maxStamina) {
      staminaLoss++;
    }

    // Limit to between 1 and 6
    var LOCAL_4 = ApplyLimits(1, (pcA3.MaxStamina() >> 8) - 1, 6);
    if (CSB.d.PartySleeping) {
      LOCAL_4 <<= 1;
    }

    var D5W = CSB.d.Time - CSB.d.LastPartyMoveTime;
    if (D5W > 80) {
      LOCAL_4++;
    }
    if (D5W > 250) {
      LOCAL_4++;
    }

    // Food consumption
    do {
      var needFood = (pcA3.MaxStamina() <= 4) ? 1 : 0;
      if (pcA3.food < -512) {
        if (needFood) {
          staminaLoss = staminaLoss + LOCAL_4;
          pcA3.food -= 2;
        }
      } else {
        if (pcA3.food >= 0) {
          staminaLoss = staminaLoss - LOCAL_4;
        }
        var foodLoss = needFood ? LOCAL_4 : pcA3.MaxStamina() / 2;
        pcA3.food -= foodLoss;
      }
    } while (pcA3.Stamina() < pcA3.MaxStamina() + staminaLoss);

    // Water consumption
    do {
      var needWater = (pcA3.MaxStamina() <= 2) ? 1 : 0;
      if (pcA3.water < -512) {
        if (needWater) {
          staminaLoss = staminaLoss + LOCAL_4;
          pcA3.water--;
        }
      } else {
        if (pcA3.water >= 0) {
          staminaLoss = staminaLoss - LOCAL_4;
        }
        var waterLoss = needWater ? LOCAL_4 : pcA3.MaxStamina() / 4;
        pcA3.water -= waterLoss;
      }
    } while (pcA3.Stamina() < pcA3.MaxStamina() + staminaLoss);

    // Apply stamina loss
    AdjustStamina(chIdx, staminaLoss);

    // Clamp food/water
    if (pcA3.food < -1024) {
      pcA3.food = -1024;
    }
    if (pcA3.water < -1024) {
      pcA3.water = -1024;
    }

    // HP regeneration
    if (pcA3.HP() < pcA3.MaxHP()) {
      var currentStamina = pcA3.Stamina();
      var staminaThreshold = pcA3.MaxStamina() / 4;
      if (currentStamina >= staminaThreshold) {
        var hpGain = random112;
        var wisdomThreshold = pcA3.Attributes[1].Current() + 12;
        if (hpGain < wisdomThreshold) {
          var hpIncrement = (pcA3.MaxHP() >> 7) + 1;
          if (CSB.d.PartySleeping) {
            hpIncrement = hpIncrement * 2;
          }
          var objNID0 = pcA3.Possession(10).NameIndex(); // necklace
          if (objNID0 === 14) { // objNI_EkkhardCross
            hpIncrement = hpIncrement + (hpIncrement / 2) + 1;
          }
          var hpGain = Math.min(hpIncrement, pcA3.MaxHP() - pcA3.HP());
          pcA3.HP(pcA3.HP() + hpGain);
        }
      }
    }

    // Word11750 countdown
    if (CSB.d.Word11750 !== 0) {
      CSB.d.Word11750--;
      if (CSB.d.Word11750 === 0) {
        CSB.d.CanRestartFromSavegame = 0;
        DamageAllCharacters(0x1000, 0, 0);
      }
    }

    // Attribute regeneration
    var D0L = CSB.d.Time;
    var D1W = CSB.d.PartySleeping ? 63 : 255;
    if ((D0L & D1W) === 0) {
      for (var i = 0; i <= 6; i++) {
        var ptA2 = pcA3.Attributes[i];
        var maximum = ptA2.Maximum();
        var current = ptA2.Current();
        if (current < maximum) {
          ptA2.IncrCurrent(1);
        } else {
          if (current > maximum) {
            var decrement = current / (maximum === 0 ? 1 : maximum);
            ptA2.IncrCurrent(-decrement);
          }
        }
      }
    }

    // Update facing if party not sleeping
    if (CSB.d.PartySleeping === 0) {
      var facing = pcA3.facing;
      if (facing !== CSB.d.partyFacing) {
        var D0L = CSB.d.LastMonsterAttackTime;
        var D1L = CSB.d.Time - 60;
        if (D0L < D1L) {
          pcA3.facing = CSB.d.partyFacing;
          pcA3.maxRecentDamage = 0;
          pcA3.charFlags |= 1; // CHARFLAG_positionChanged
        }
      }
    }

    pcA3.charFlags |= 4; // CHARFLAG_statsChanged

    // Set chest/scroll flag
    var D0W = chIdx + 1;
    if (D0W === CSB.d.SelectedCharacterOrdinal) {
      if (CSB.d.PressingMouth || CSB.d.PressingEye || CSB.d.DisplayResurrectChestOrScroll === 0) {
        pcA3.charFlags |= 2; // CHARFLAG_chestOrScroll
      }
    }
  }

  DrawAllCharacterState();
}

// Stub functions for dependencies
function ApplyLimits(min, val, max) {
  return Math.max(min, Math.min(val, max));
}

function AdjustStamina(chIdx, amount) {
  if (!CSB.d || !CSB.d.hero || chIdx < 0 || chIdx >= CSB.d.NumCharacter) {
    return;
  }
  
  var character = CSB.d.hero[chIdx];
  if (!character) return;
  
  // Get current stamina
  var currentStamina = 0;
  var maxStamina = 100;
  
  if (character.Stamina && typeof character.Stamina === 'function') {
    currentStamina = character.Stamina();
  } else if (character.stamina !== undefined) {
    currentStamina = character.stamina;
  }
  
  if (character.MaxStamina && typeof character.MaxStamina === 'function') {
    maxStamina = character.MaxStamina();
  } else if (character.maxStamina !== undefined) {
    maxStamina = character.maxStamina;
  }
  
  // Adjust stamina
  var newStamina = Math.max(0, Math.min(maxStamina, currentStamina + amount));
  
  // Set new stamina
  if (character.SetStamina && typeof character.SetStamina === 'function') {
    character.SetStamina(newStamina);
  } else if (character.stamina !== undefined) {
    character.stamina = newStamina;
  }
  
  console.log('AdjustStamina: Character ' + chIdx + ' stamina changed by ' + amount + ' to ' + newStamina);
}

function DamageAllCharacters(damage, unknown1, unknown2) {
  if (!CSB.d || !CSB.d.hero || damage <= 0) {
    return 0;
  }
  
  var totalDamageDealt = 0;
  
  for (var i = 0; i < CSB.d.NumCharacter; i++) {
    var character = CSB.d.hero[i];
    if (!character || !character.IsAlive) continue;
    
    // Check if character is alive
    var isAlive = true;
    if (typeof character.IsAlive === 'function') {
      isAlive = character.IsAlive();
    } else if (character.isAlive !== undefined) {
      isAlive = character.isAlive;
    }
    
    if (!isAlive) continue;
    
    // Get current health
    var currentHealth = 0;
    var maxHealth = 100;
    
    if (character.Health && typeof character.Health === 'function') {
      currentHealth = character.Health();
    } else if (character.health !== undefined) {
      currentHealth = character.health;
    }
    
    if (character.MaxHealth && typeof character.MaxHealth === 'function') {
      maxHealth = character.MaxHealth();
    } else if (character.maxHealth !== undefined) {
      maxHealth = character.maxHealth;
    }
    
    // Apply damage (could be modified by armor, resistances, etc.)
    var actualDamage = damage;
    
    // Apply damage
    var newHealth = Math.max(0, currentHealth - actualDamage);
    
    // Set new health
    if (character.SetHealth && typeof character.SetHealth === 'function') {
      character.SetHealth(newHealth);
    } else if (character.health !== undefined) {
      character.health = newHealth;
    }
    
    totalDamageDealt += actualDamage;
    
    // Check if character died
    if (newHealth <= 0 && isAlive) {
      if (character.SetAlive && typeof character.SetAlive === 'function') {
        character.SetAlive(false);
      } else if (character.isAlive !== undefined) {
        character.isAlive = false;
      }
      console.log('DamageAllCharacters: Character ' + i + ' has died');
    }
    
    console.log('DamageAllCharacters: Character ' + i + ' took ' + actualDamage + ' damage, health now ' + newHealth);
  }
  
  // Trigger character state redraw
  if (typeof CSB.DrawAllCharacterState === 'function') {
    CSB.DrawAllCharacterState();
  }
  
  return totalDamageDealt;
}

function DrawAllCharacterState() {
  if (!CSB.d || !CSB.d.hero) {
    return;
  }
  
  // Redraw all character portraits and status displays
  for (var i = 0; i < CSB.d.NumCharacter; i++) {
    var character = CSB.d.hero[i];
    if (!character) continue;
    
    // Draw character portrait
    if (typeof CSB.DrawCharacterPortrait === 'function') {
      CSB.DrawCharacterPortrait(i);
    }
    
    // Draw character stats
    if (typeof CSB.DrawCharacterStats === 'function') {
      CSB.DrawCharacterStats(i);
    }
  }
  
  // Update UI
  if (typeof CSB.Invalidate === 'function') {
    CSB.Invalidate();
  }
  
  console.log('DrawAllCharacterState: Redrawn all character states');
}

// Export to CSB namespace
CSB.DetermineMastery = DetermineMastery;
CSB.TenSecondUpdate = TenSecondUpdate;
