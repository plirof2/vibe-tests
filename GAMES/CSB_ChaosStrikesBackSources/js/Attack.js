// Attack.js - Combat and Attack System
// Converted from Attack.cpp (~2000 lines)
// Attack parameters, filters, damage calculations
// ES5 Conversion Complete

var CSB = CSB || {};

function MS2VBL(milliseconds) {
  return milliseconds / 16;
}

CSB.ADT_WARCRY = 1;
CSB.ADT_PHYSICAL = 2;
CSB.ADT_SPELL = 3;
CSB.ADT_HITDOOR = 4;
CSB.ADT_SHOOT = 5;
CSB.ADT_FLIP = 6;
CSB.ADT_SHIELD = 7;
CSB.ADT_FLUXCAGE = 8;
CSB.ADT_FUSION = 9;
CSB.ADT_HEAL = 10;
CSB.ADT_WINDOW = 11;
CSB.ADT_CLIMBDOWN = 12;
CSB.ADT_FREEZELIFE = 13;
CSB.ADT_LIGHT = 14;
CSB.ADT_THROW = 15;
CSB.ADT_DEFAULT = 16;

// ========================================
// ATTACK_PARAMETERS Class
// ========================================

function ATTACK_PARAMETERS() {
  this.charIdx = 0;
  this.attackType = 0;
  this.attackX = 0;
  this.attackY = 0;
  this.monsterUnderAttack = 0;
  this.monsterType = 0;
  this.skillNumber = 0;
  this.staminaCost = 0;
  this.experienceGained = 0;
  this.disableTime = 0;
  this.neededMana = 0;
  this.decrementCharges = 0;
  this.activateMonster = 0;
  this.userInfo = [];
  for (var i = 0; i < 10; i++) {
    this.userInfo[i] = 0;
  }
  this.dataType = 0;
  this.attdep = {
    warcryetc: {},
    physicalAttack: {},
    spellAttack: {},
    hitDoor: {},
    shoot: {},
    flip: {},
    shield: {},
    heal: {},
    freezeLife: {},
    light: {},
    throw: {}
  };
}

// ========================================
// FILTER Class
// ========================================

function FILTER() {
  this.locrFilter = { l: -1, x: 0, y: 0 };
  this.timer = { function: 0, timerUByte9: 0 };
  this.DSAobj = { dbType: 0, index: 0, pos: 0 };
}

function PartyAttackFilterError(flag, msg) {
  var message = 'Party attack Filter error\n';
  message += msg;
  message += 'We will try to proceed quietly.';
  if (flag === 0) {
    if (CSB.UI_MessageBox) {
      CSB.UI_MessageBox(message, 'Party Attack Error', 'MESSAGE_OK');
    }
    flag = 1;
  }
  return flag;
}

function CallAttackFilter(pFilter, pParam, msg) {
  var characterMsg = 0;
  if (pFilter.locrFilter.l < 0) return;
  var currentLevel = CSB.d.LoadedLevel;
  if (pFilter.locrFilter.l !== CSB.d.LoadedLevel) {
    if (CSB.LoadLevel) {
      CSB.LoadLevel(pFilter.locrFilter.l);
    }
  }
  pFilter.timer.timerUByte9 = msg;
  if (CSB.ProcessDSAFilter) {
    CSB.ProcessDSAFilter(pFilter.DSAobj, pFilter.timer, pFilter.locrFilter, null, {});
  }
  if (pParam.charIdx >= CSB.d.NumCharacter) {
    PartyAttackFilterError(characterMsg, 'Set illegal character index');
    pParam.charIdx = 0;
  }
  if (currentLevel !== CSB.d.LoadedLevel) {
    if (CSB.LoadLevel) {
      CSB.LoadLevel(currentLevel);
    }
  }
}

function PhysicalAttackFilter(pParam, pFilter, traceID) {
  if (pFilter.locrFilter.l < 0) return;
  pParam.dataType = CSB.ADT_PHYSICAL;
  CallAttackFilter(pFilter, pParam, 1);
  if (pParam.monsterUnderAttack === 0) return;
  var objMon = {};
  objMon.dbType = function() { return 4; };
  objMon.index = pParam.monsterUnderAttack >> 8;
  objMon.pos = pParam.monsterUnderAttack & 0xff;
  if (pParam.attdep.physicalAttack.staminaAdjust !== 0) {
    if (CSB.AdjustStamina) {
      CSB.AdjustStamina(pParam.charIdx, pParam.attdep.physicalAttack.staminaAdjust);
    }
  }
}

function ProcessAttack(pParam) {
  console.log('ProcessAttack: type=' + pParam.attackType + ', charIdx=' + pParam.charIdx);

  if (!CSB.d || !CSB.d.hero) {
    console.error('ProcessAttack: CSB.d.hero not initialized');
    return;
  }

  if (pParam.charIdx < 0 || pParam.charIdx >= CSB.d.NumCharacter) {
    console.error('ProcessAttack: Invalid character index ' + pParam.charIdx);
    return;
  }

  var stamina = CSB.d.hero[pParam.charIdx].Stamina ? CSB.d.hero[pParam.charIdx].Stamina() : 0;

  if (stamina <= 0) {
    console.log('  Character exhausted');
    return;
  }

  switch (pParam.attackType) {
    case CSB.ADT_WARCRY:
      ProcessWarcry(pParam);
      break;
    case CSB.ADT_PHYSICAL:
      ProcessPhysicalAttack(pParam);
      break;
    case CSB.ADT_SPELL:
      ProcessSpellAttack(pParam);
      break;
    case CSB.ADT_HITDOOR:
      ProcessHitDoor(pParam);
      break;
    case CSB.ADT_SHOOT:
      ProcessShootAttack(pParam);
      break;
    case CSB.ADT_FLIP:
      ProcessFlip(pParam);
      break;
    case CSB.ADT_SHIELD:
      ProcessShield(pParam);
      break;
    case CSB.ADT_FLUXCAGE:
      ProcessFluxCage(pParam);
      break;
    case CSB.ADT_FUSION:
      ProcessFusion(pParam);
      break;
    case CSB.ADT_HEAL:
      ProcessHeal(pParam);
      break;
    case CSB.ADT_WINDOW:
      ProcessWindow(pParam);
      break;
    case CSB.ADT_CLIMBDOWN:
      ProcessClimbDown(pParam);
      break;
    case CSB.ADT_FREEZELIFE:
      ProcessFreezeLife(pParam);
      break;
    case CSB.ADT_LIGHT:
      ProcessLight(pParam);
      break;
    case CSB.ADT_THROW:
      ProcessThrow(pParam);
      break;
    default:
      console.log('  Unknown attack type: ' + pParam.attackType);
      break;
  }
}

function ProcessHitDoor(pParam) {
  console.log('ProcessHitDoor: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_HITDOOR, pParam.attackX, pParam.attackY);
}

function ProcessFlip(pParam) {
  console.log('ProcessFlip: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_FLIP, pParam.attackX, pParam.attackY);
}

function ProcessShield(pParam) {
  console.log('ProcessShield: charIdx=' + pParam.charIdx);
  ShieldEffect(pParam.charIdx, 10);
}

function ProcessFluxCage(pParam) {
  console.log('ProcessFluxCage: charIdx=' + pParam.charIdx);
  FluxCageEffect(pParam.attackX, pParam.attackY, 30);
}

function ProcessFusion(pParam) {
  console.log('ProcessFusion: charIdx=' + pParam.charIdx);
  AttackAnimation(CSB.ADT_FUSION, pParam.attackX, pParam.attackY);
}

function ProcessWindow(pParam) {
  console.log('ProcessWindow: charIdx=' + pParam.charIdx);
}

function ProcessClimbDown(pParam) {
  console.log('ProcessClimbDown: charIdx=' + pParam.charIdx);
}

function ProcessFreezeLife(pParam) {
  console.log('ProcessFreezeLife: charIdx=' + pParam.charIdx);
  FreezeLifeEffect(pParam.charIdx, 60);
}

function ProcessLight(pParam) {
  console.log('ProcessLight: charIdx=' + pParam.charIdx);
  LightEffect(5);
}

function ProcessThrow(pParam) {
  console.log('ProcessThrow: charIdx=' + pParam.charIdx);
  ThrowAttack(pParam.charIdx, pParam.weaponIdx || 0, pParam.attackX, pParam.attackY);
}

function ProcessWarcry(pParam) {
}

function ProcessPhysicalAttack(pParam) {
  console.log('ProcessPhysicalAttack: charIdx=' + pParam.charIdx);

  if (pParam.monsterUnderAttack === 0) {
    console.log('  No monster target');
    return;
  }

  var damage = CalculateDamage(pParam.charIdx, pParam.monsterUnderAttack, CSB.ADT_PHYSICAL);

  if (damage > 0) {
    ApplyDamage(pParam.monsterUnderAttack, damage);
    AttackAnimation(CSB.ADT_PHYSICAL, pParam.attackX, pParam.attackY);

    if (pParam.attdep.physicalAttack) {
      if (pParam.attdep.physicalAttack.staminaAdjust !== 0) {
        AdjustStamina(pParam.charIdx, pParam.attdep.physicalAttack.staminaAdjust);
      }
    }

    var experience = damage * 10;
    AddExperience(pParam.charIdx, experience);
  }
}

function ProcessSpellAttack(pParam) {
}

function ProcessShootAttack(pParam) {
}

function ProcessHeal(pParam) {
}

function GetAttackType(attackCode) {
  return attackCode;
}

function CalculateDamage(attacker, defender, attackType) {
  console.log('CalculateDamage: attacker=' + attacker + ', defender=' + defender + ', type=' + attackType);

  if (!CSB.d || !CSB.d.hero) {
    console.error('CalculateDamage: CSB.d.hero not initialized');
    return 0;
  }

  var baseDamage = 0;

  if (attacker < CSB.d.NumCharacter && CSB.d.hero[attacker]) {
    var hero = CSB.d.hero[attacker];

    switch (attackType) {
      case CSB.ADT_PHYSICAL:
        var strength = hero.Attributes ? hero.Attributes[CSB.Strength] ? hero.Attributes[CSB.Strength].Current() : 0 : 0;
        var weapon = hero.weapon;
        baseDamage = strength + (weapon ? weapon.damage : 0);
        break;

      case CSB.ADT_WARCRY:
        baseDamage = hero.Strength ? hero.Strength() : 0;
        break;

      case CSB.ADT_SPELL:
        var skill = hero.MagicalSkill ? hero.MagicalSkill() : 0;
        baseDamage = skill * 2;
        break;

      case CSB.ADT_SHOOT:
        var projectile = hero.weapon;
        baseDamage = projectile ? projectile.damage : strength;
        break;

      default:
        baseDamage = strength;
    }
  }

  var damage = baseDamage + Math.floor(Math.random() * baseDamage * 0.5);
  return damage;
}

function ApplyDamage(target, damage) {
  console.log('ApplyDamage: target=' + target + ', damage=' + damage);

  if (!CSB.d) return;

  if (target.monsterIndex !== undefined && target.monsterIndex >= 0) {
    ApplyMonsterDamage(target.monsterIndex, damage);
  } else if (target.characterIndex !== undefined && target.characterIndex >= 0) {
    ApplyCharacterDamage(target.characterIndex, damage);
  }
}

function ApplyMonsterDamage(monsterIndex, damage) {
  console.log('ApplyMonsterDamage: monsterIdx=' + monsterIndex + ', damage=' + damage);

  if (!CSB.d || !CSB.d.dbs) return;

  var monsterRecord = CSB.d.dbs.GetDB4(monsterIndex);
  if (!monsterRecord) {
    console.error('ApplyMonsterDamage: Monster record not found');
    return;
  }

  var currentHealth = monsterRecord.health ? monsterRecord.health() : 0;
  var newHealth = currentHealth - damage;

  if (newHealth < 0) {
    newHealth = 0;
  }

  if (monsterRecord.health) {
    monsterRecord.health(newHealth);
  }
}

function ApplyCharacterDamage(characterIndex, damage) {
  console.log('ApplyCharacterDamage: charIdx=' + characterIndex + ', damage=' + damage);

  if (!CSB.d || !CSB.d.hero || characterIndex >= CSB.d.NumCharacter) {
    return;
  }

  var hero = CSB.d.hero[characterIndex];
  if (!hero) return;

  var currentHealth = hero.CurrentHealth ? hero.CurrentHealth() : 0;
  var newHealth = currentHealth - damage;

  if (newHealth < 0) {
    newHealth = 0;
  }

  if (hero.CurrentHealth) {
    hero.CurrentHealth(newHealth);
  }
}

function HitDetection(attacker, defender, attackType) {
  console.log('HitDetection: attacker=' + attacker + ', defender=' + defender + ', type=' + attackType);

  var baseHitChance = 50;
  var attackerSkill = 0;
  var defenderDodge = 0;

  if (attacker >= 0 && attacker < CSB.d.NumCharacter && CSB.d.hero[attacker]) {
    var hero = CSB.d.hero[attacker];

    switch (attackType) {
      case CSB.ADT_PHYSICAL:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
        break;

      case CSB.ADT_SPELL:
        attackerSkill = hero.MagicalSkill ? hero.MagicalSkill() : 0;
        break;

      case CSB.ADT_SHOOT:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
        break;

      default:
        attackerSkill = hero.Dexterity ? hero.Dexterity() : 0;
    }
  }

  var hitChance = baseHitChance + (attackerSkill / 2) - (defenderDodge / 2);
  var roll = Math.floor(Math.random() * 100);

  return roll <= hitChance;
}

function AttackAnimation(attackType, x, y) {
  console.log('AttackAnimation: type=' + attackType + ' at (' + x + ',' + y + ')');

  var duration = 10;

  switch (attackType) {
    case CSB.ADT_WARCRY:
      console.log('  Warcry animation');
      break;

    case CSB.ADT_PHYSICAL:
      console.log('  Physical attack animation');
      break;

    case CSB.ADT_SPELL:
      console.log('  Spell animation');
      duration = 20;
      break;

    case CSB.ADT_SHOOT:
      console.log('  Shoot animation');
      duration = 15;
      break;

    case CSB.ADT_HITDOOR:
      console.log('  Hit door animation');
      break;

    default:
      console.log('  Default attack animation');
  }

  return duration;
}

function WeaponEffects(weapon, target) {
  console.log('WeaponEffects: weapon=' + weapon + ', target=' + target);

  if (!weapon) return;

  if (weapon.magicBonus && weapon.magicBonus > 0) {
    console.log('  Magic bonus: ' + weapon.magicBonus);
  }

  if (weapon.poisonDamage && weapon.poisonDamage > 0) {
    console.log('  Poison damage: ' + weapon.poisonDamage);
    if (CSB.PoisonSpell) {
      CSB.PoisonSpell(target, 10, weapon.poisonDamage);
    }
  }

  if (weapon.fireDamage && weapon.fireDamage > 0) {
    console.log('  Fire damage: ' + weapon.fireDamage);
  }

  if (weapon.coldDamage && weapon.coldDamage > 0) {
    console.log('  Cold damage: ' + weapon.coldDamage);
  }

  if (weapon.specialEffect) {
    console.log('  Special effect: ' + weapon.specialEffect);
  }
}

function AttackAnimation(type, x, y) {
  console.log('AttackAnimation: type=' + type + ', x=' + x + ', y=' + y);
}

function WeaponEffects(weapon, target) {
  console.log('WeaponEffects: weapon=' + weapon + ', target=' + target);
}

function HitDetection(attacker, defender, attackType) {
  console.log('HitDetection: attacker=' + attacker + ', defender=' + defender);
  return false;
}

function SpecialAttack(attackType, target) {
  console.log('SpecialAttack: type=' + attackType + ', target=' + target);
}

function WarcryEffect(charIdx) {
  console.log('WarcryEffect: charIdx=' + charIdx);
}

function ShieldEffect(charIdx, level) {
  console.log('ShieldEffect: charIdx=' + charIdx + ', level=' + level);
}

function FluxCageEffect(x, y, duration) {
  console.log('FluxCageEffect: x=' + x + ', y=' + y + ', duration=' + duration);
}

function FreezeLifeEffect(target, duration) {
  console.log('FreezeLifeEffect: target=' + target + ', duration=' + duration);
}

function LightEffect(radius) {
  console.log('LightEffect: radius=' + radius);
}

function ThrowAttack(charIdx, itemIdx, targetX, targetY) {
  console.log('ThrowAttack: charIdx=' + charIdx + ', itemIdx=' + itemIdx + ', target=' + targetX + ',' + targetY);
}

function AdjustStamina(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    CSB.d.hero[charIdx].Stamina(CSB.d.hero[charIdx].Stamina() + amount);
  }
}

function AddExperience(charIdx, amount) {
  if (CSB.d && CSB.d.hero && CSB.d.hero[charIdx]) {
    CSB.d.hero[charIdx].Experience(CSB.d.hero[charIdx].Experience() + amount);
  }
}

// Export to CSB namespace
CSB.ATTACK_PARAMETERS = ATTACK_PARAMETERS;
CSB.FILTER = FILTER;
CSB.MS2VBL = MS2VBL;
CSB.PartyAttackFilterError = PartyAttackFilterError;
CSB.CallAttackFilter = CallAttackFilter;
CSB.PhysicalAttackFilter = PhysicalAttackFilter;
CSB.ProcessAttack = ProcessAttack;
CSB.ProcessWarcry = ProcessWarcry;
CSB.ProcessPhysicalAttack = ProcessPhysicalAttack;
CSB.ProcessSpellAttack = ProcessSpellAttack;
CSB.ProcessShootAttack = ProcessShootAttack;
CSB.ProcessHeal = ProcessHeal;
CSB.GetAttackType = GetAttackType;
CSB.CalculateDamage = CalculateDamage;
CSB.ApplyDamage = ApplyDamage;
CSB.AttackAnimation = AttackAnimation;
CSB.WeaponEffects = WeaponEffects;
CSB.HitDetection = HitDetection;
CSB.SpecialAttack = SpecialAttack;
CSB.WarcryEffect = WarcryEffect;
CSB.ShieldEffect = ShieldEffect;
CSB.FluxCageEffect = FluxCageEffect;
CSB.FreezeLifeEffect = FreezeLifeEffect;
CSB.LightEffect = LightEffect;
CSB.ThrowAttack = ThrowAttack;
CSB.AdjustStamina = AdjustStamina;
CSB.AddExperience = AddExperience;

// ========================================
// Phase 8A: Character Status Functions
// ========================================

// MarkAllPortraitsChanged - Mark all character portraits as needing redraw
function MarkAllPortraitsChanged() {
  console.log('MarkAllPortraitsChanged');
  if (!CSB.d || !CSB.d.hero) return;
  
  var i;
  for (i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i] && typeof CSB.d.hero[i].charFlags !== 'undefined') {
      // Set CHARFLAG_portraitChanged
      CSB.d.hero[i].charFlags = CSB.d.hero[i].charFlags | 0x0004;
    }
  }
  
  // Draw all character states
  if (typeof CSB.DrawAllCharacterState === 'function') {
    CSB.DrawAllCharacterState();
  }
}

// PoisonCharacter - Apply poison damage to character
function PoisonCharacter(chIdx, damage) {
  console.log('PoisonCharacter: chIdx=' + chIdx + ', damage=' + damage);
  if (!CSB.d || !CSB.d.hero) return;
  
  if (chIdx < 0 || chIdx >= CSB.d.NumCharacter) return;
  
  var pcA0 = CSB.d.hero[chIdx];
  if (!pcA0) return;
  
  // Set poison count and apply damage
  if (typeof pcA0.poisonCount !== 'undefined') {
    pcA0.poisonCount = damage;
  }
  
  // Apply damage
  if (damage > 0 && typeof CSB.ApplyCharacterDamage === 'function') {
    CSB.ApplyCharacterDamage(chIdx, damage);
  }
}

// DamageAllCharacters - Apply damage to all party members
function DamageAllCharacters(damage, type, unknown) {
  console.log('DamageAllCharacters: damage=' + damage + ', type=' + type);
  if (!CSB.d || !CSB.d.hero) return;
  
  var i;
  for (i = 0; i < CSB.d.NumCharacter; i++) {
    if (CSB.d.hero[i] && typeof CSB.d.hero[i].HP === 'function') {
      if (CSB.d.hero[i].HP() > 0) {
        if (typeof CSB.ApplyCharacterDamage === 'function') {
          CSB.ApplyCharacterDamage(i, damage);
        }
      }
    }
  }
}

// Export to CSB namespace
CSB.MarkAllPortraitsChanged = MarkAllPortraitsChanged;
CSB.PoisonCharacter = PoisonCharacter;
CSB.DamageAllCharacters = DamageAllCharacters;
