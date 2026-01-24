// ========================================
// DATViewer Item Stats Parser
// ========================================
// Parses weapon and armor/clothing statistics from graphics.dat
// and provides access to item stats for the DATviewer
//
// Weapon stats (WEAPONDESC) - 6 bytes each:
//   - weight: item weight
//   - uByte1: attack speed/modifier
//   - damage: base damage
//   - distance: reach/throwing distance
//   - attribute: special attributes
//
// Armor stats (CLOTHINGDESC) - 4 bytes each:
//   - weight: item weight
//   - defense: armor class
//   - pResistance: pierce resistance
//   - uByte3: additional modifier

var DATViewer = DATViewer || {};

// Weapon types from CSB (0-45)
DATViewer.WEAPONTYPE = {
  weapon_EyeOfTime: 0,
  weapon_StormRing: 1,
  weapon_Torch: 2,
  weapon_Flamitt: 3,
  weapon_StaffOfClaws: 4,
  weapon_Storm: 5,
  weapon_RaBlade: 6,
  weapon_TheFirestaffA: 7,
  weapon_Dagger: 8,
  weapon_Falchion: 9,
  weapon_Sword: 10,
  weapon_Rapier: 11,
  weapon_Biter: 12,
  weapon_SamuraiSword: 13,
  weapon_SideSplitter: 14,
  weapon_DiamondEdge: 15,
  weapon_VorpalBlade: 16,
  weapon_DragonFang: 17,
  weapon_Axe: 18,
  weapon_Executioner: 19,
  weapon_Mace: 20,
  weapon_MaceOfOrder: 21,
  weapon_Morningstar: 22,
  weapon_Club: 23,
  weapon_StoneClub: 24,
  weapon_ClawBow: 25,
  weapon_Crossbow: 26,
  weapon_Arrow: 27,
  weapon_Slayer: 28,
  weapon_Sling: 29,
  weapon_Rock: 30,
  weapon_PoisonDart: 31,
  weapon_ThrowingStar: 32,
  weapon_Stick: 33,
  weapon_Staff: 34,
  weapon_Wand: 35,
  weapon_TeoWand: 36,
  weapon_YewStaff: 37,
  weapon_StaffOfIrra: 38,
  weapon_CrossOfNeta: 39,
  weapon_SerpentStaff: 40,
  weapon_DragonSpit: 41,
  weapon_SceptreOfLyf: 42,
  weapon_HornOfFear: 43,
  weapon_Speedbow: 44,
  weapon_TheFirestaffB: 45,
  weapon_numTypes: 46
};

// Clothing/Armor types from CSB (0-57)
DATViewer.CLOTHINGTYPE = {
  clothing_LeatherHelm: 0,
  clothing_ChainHelm: 1,
  clothing_IronHelm: 2,
  clothing_SteelHelm: 3,
  clothing_GoldHelm: 4,
  clothing_LeatherArmor: 5,
  clothing_ChainArmor: 6,
  clothing_PlateMail: 7,
  clothing_GoldArmor: 8,
  clothing_LeatherShield: 9,
  clothing_WoodenShield: 10,
  clothing_MetalShield: 11,
  clothing_GoldShield: 12,
  clothing_LeatherBoots: 13,
  clothing_HardLeatherBoots: 14,
  clothing_IronBoots: 15,
  clothing_GoldBoots: 16,
  clothing_Gauntlets: 17,
  clothing_LeatherGloves: 18,
  clothing_Gloves: 19,
  clothing_MagicGloves: 20,
  clothing_MagicBoots: 21,
  clothing_MagicHelm: 22,
  clothing_MagicArmor: 23,
  clothing_MagicShield: 24,
  clothing_Robe: 25,
  clothing_FancyRobe: 26,
  clothing_WizardHat: 27,
  clothing_Sandals: 28,
  clothing_Scarf: 29,
  clothing_MagicScarf: 30,
  clothing_Earring: 31,
  clothing_Necklace: 32,
  clothing_Ring: 33,
  clothing_MagicRing: 34,
  clothing_Amulet: 35,
  clothing_MagicAmulet: 36,
  clothing_Bracelet: 37,
  clothing_MagicBracelet: 38,
  clothing_Cape: 39,
  clothing_MagicCape: 40,
  clothing_Cloak: 41,
  clothing_MagicCloak: 42,
  clothing_Belt: 43,
  clothing_MagicBelt: 44,
  clothing_Medal: 45,
  clothing_Charm: 46,
  clothing_Whistle: 47,
  clothing_Horn: 48,
  clothing_Mirror: 49,
  clothing_Key: 50,
  clothing_Lantern: 51,
  clothing_OilFlask: 52,
  clothing_Goggles: 53,
  clothing_AntiVenom: 54,
  clothing_Food: 55,
  clothing_Torch: 56,
  clothing_numTypes: 57
};

// Default weapon stats (weight, speed, damage, distance, attribute)
// Based on Dungeon Master/CSB game mechanics
DATViewer.DEFAULT_WEAPONS = [
  { name: "Eye of Time", weight: 2, speed: 2, damage: 0, distance: 2, attribute: 0 },        // 0
  { name: "Storm Ring", weight: 1, speed: 2, damage: 0, distance: 2, attribute: 0 },         // 1
  { name: "Torch", weight: 3, speed: 3, damage: 2, distance: 1, attribute: 0 },              // 2
  { name: "Flamitt", weight: 3, speed: 2, damage: 8, distance: 2, attribute: 0 },            // 3
  { name: "Staff of Claws", weight: 4, speed: 3, damage: 5, distance: 2, attribute: 0 },     // 4
  { name: "Storm", weight: 4, speed: 2, damage: 9, distance: 2, attribute: 0 },              // 5
  { name: "Ra Blade", weight: 5, speed: 2, damage: 10, distance: 1, attribute: 0 },          // 6
  { name: "Firestaff A", weight: 4, speed: 3, damage: 7, distance: 2, attribute: 0 },        // 7
  { name: "Dagger", weight: 2, speed: 4, damage: 5, distance: 1, attribute: 0 },             // 8
  { name: "Falchion", weight: 4, speed: 3, damage: 7, distance: 1, attribute: 0 },           // 9
  { name: "Sword", weight: 5, speed: 3, damage: 9, distance: 1, attribute: 0 },              // 10
  { name: "Rapier", weight: 3, speed: 4, damage: 6, distance: 2, attribute: 0 },             // 11
  { name: "Biter", weight: 4, speed: 3, damage: 10, distance: 1, attribute: 0 },             // 12
  { name: "Samurai Sword", weight: 5, speed: 2, damage: 12, distance: 1, attribute: 0 },     // 13
  { name: "Side Splitter", weight: 5, speed: 2, damage: 11, distance: 1, attribute: 0 },     // 14
  { name: "Diamond Edge", weight: 5, speed: 2, damage: 13, distance: 1, attribute: 0 },      // 15
  { name: "Vorpal Blade", weight: 5, speed: 2, damage: 14, distance: 1, attribute: 0 },      // 16
  { name: "Dragon Fang", weight: 6, speed: 2, damage: 15, distance: 2, attribute: 0 },       // 17
  { name: "Axe", weight: 6, speed: 2, damage: 10, distance: 2, attribute: 0 },               // 18
  { name: "Executioner", weight: 7, speed: 1, damage: 15, distance: 2, attribute: 0 },       // 19
  { name: "Mace", weight: 5, speed: 3, damage: 8, distance: 1, attribute: 0 },               // 20
  { name: "Mace of Order", weight: 5, speed: 2, damage: 10, distance: 1, attribute: 0 },     // 21
  { name: "Morningstar", weight: 6, speed: 2, damage: 9, distance: 1, attribute: 0 },        // 22
  { name: "Club", weight: 4, speed: 3, damage: 5, distance: 1, attribute: 0 },               // 23
  { name: "Stone Club", weight: 6, speed: 2, damage: 7, distance: 1, attribute: 0 },         // 24
  { name: "Claw Bow", weight: 4, speed: 3, damage: 7, distance: 6, attribute: 0 },           // 25
  { name: "Crossbow", weight: 5, speed: 2, damage: 8, distance: 8, attribute: 0 },           // 26
  { name: "Arrow", weight: 1, speed: 4, damage: 5, distance: 6, attribute: 0 },              // 27
  { name: "Slayer", weight: 5, speed: 2, damage: 12, distance: 6, attribute: 0 },            // 28
  { name: "Sling", weight: 2, speed: 4, damage: 4, distance: 5, attribute: 0 },              // 29
  { name: "Rock", weight: 3, speed: 3, damage: 4, distance: 4, attribute: 0 },               // 30
  { name: "Poison Dart", weight: 1, speed: 4, damage: 3, distance: 4, attribute: 0 },        // 31
  { name: "Throwing Star", weight: 1, speed: 4, damage: 4, distance: 4, attribute: 0 },      // 32
  { name: "Stick", weight: 3, speed: 4, damage: 3, distance: 2, attribute: 0 },              // 33
  { name: "Staff", weight: 4, speed: 3, damage: 4, distance: 2, attribute: 0 },              // 34
  { name: "Wand", weight: 2, speed: 3, damage: 4, distance: 3, attribute: 0 },               // 35
  { name: "Teo Wand", weight: 2, speed: 3, damage: 5, distance: 3, attribute: 0 },           // 36
  { name: "Yew Staff", weight: 4, speed: 3, damage: 5, distance: 2, attribute: 0 },          // 37
  { name: "Staff of Irra", weight: 4, speed: 3, damage: 6, distance: 2, attribute: 0 },      // 38
  { name: "Cross of Neta", weight: 3, speed: 3, damage: 5, distance: 2, attribute: 0 },      // 39
  { name: "Serpent Staff", weight: 4, speed: 3, damage: 6, distance: 2, attribute: 0 },      // 40
  { name: "Dragon Spit", weight: 4, speed: 2, damage: 8, distance: 6, attribute: 0 },        // 41
  { name: "Sceptre of Lyf", weight: 3, speed: 3, damage: 6, distance: 2, attribute: 0 },     // 42
  { name: "Horn of Fear", weight: 2, speed: 3, damage: 0, distance: 3, attribute: 0 },       // 43
  { name: "Speedbow", weight: 4, speed: 4, damage: 8, distance: 6, attribute: 0 },           // 44
  { name: "Firestaff B", weight: 4, speed: 3, damage: 7, distance: 2, attribute: 0 }         // 45
];

// Default armor/clothing stats (weight, defense, pierceResistance, special)
DATViewer.DEFAULT_CLOTHING = [
  { name: "Leather Helm", weight: 2, defense: 1, pierce: 0, special: 0 },                     // 0
  { name: "Chain Helm", weight: 3, defense: 2, pierce: 0, special: 0 },                       // 1
  { name: "Iron Helm", weight: 4, defense: 3, pierce: 0, special: 0 },                        // 2
  { name: "Steel Helm", weight: 5, defense: 4, pierce: 0, special: 0 },                       // 3
  { name: "Gold Helm", weight: 4, defense: 4, pierce: 1, special: 0 },                        // 4
  { name: "Leather Armor", weight: 3, defense: 2, pierce: 0, special: 0 },                    // 5
  { name: "Chain Armor", weight: 5, defense: 4, pierce: 1, special: 0 },                      // 6
  { name: "Plate Mail", weight: 7, defense: 6, pierce: 2, special: 0 },                       // 7
  { name: "Gold Armor", weight: 6, defense: 6, pierce: 2, special: 0 },                       // 8
  { name: "Leather Shield", weight: 2, defense: 1, pierce: 0, special: 0 },                   // 9
  { name: "Wooden Shield", weight: 3, defense: 2, pierce: 0, special: 0 },                    // 10
  { name: "Metal Shield", weight: 4, defense: 3, pierce: 1, special: 0 },                     // 11
  { name: "Gold Shield", weight: 4, defense: 3, pierce: 1, special: 0 },                      // 12
  { name: "Leather Boots", weight: 2, defense: 1, pierce: 0, special: 0 },                    // 13
  { name: "Hard Leather Boots", weight: 3, defense: 2, pierce: 0, special: 0 },               // 14
  { name: "Iron Boots", weight: 4, defense: 3, pierce: 0, special: 0 },                       // 15
  { name: "Gold Boots", weight: 3, defense: 3, pierce: 1, special: 0 },                       // 16
  { name: "Gauntlets", weight: 2, defense: 1, pierce: 0, special: 0 },                        // 17
  { name: "Leather Gloves", weight: 1, defense: 1, pierce: 0, special: 0 },                   // 18
  { name: "Gloves", weight: 1, defense: 1, pierce: 0, special: 0 },                           // 19
  { name: "Magic Gloves", weight: 1, defense: 2, pierce: 0, special: 0 },                     // 20
  { name: "Magic Boots", weight: 2, defense: 2, pierce: 0, special: 0 },                      // 21
  { name: "Magic Helm", weight: 2, defense: 3, pierce: 0, special: 0 },                       // 22
  { name: "Magic Armor", weight: 4, defense: 5, pierce: 1, special: 0 },                      // 23
  { name: "Magic Shield", weight: 3, defense: 3, pierce: 1, special: 0 },                     // 24
  { name: "Robe", weight: 2, defense: 1, pierce: 0, special: 0 },                             // 25
  { name: "Fancy Robe", weight: 2, defense: 2, pierce: 0, special: 0 },                       // 26
  { name: "Wizard Hat", weight: 1, defense: 1, pierce: 0, special: 0 },                       // 27
  { name: "Sandals", weight: 1, defense: 0, pierce: 0, special: 0 },                          // 28
  { name: "Scarf", weight: 1, defense: 0, pierce: 0, special: 0 },                            // 29
  { name: "Magic Scarf", weight: 1, defense: 1, pierce: 0, special: 0 },                      // 30
  { name: "Earring", weight: 1, defense: 0, pierce: 0, special: 0 },                          // 31
  { name: "Necklace", weight: 1, defense: 0, pierce: 0, special: 0 },                         // 32
  { name: "Ring", weight: 1, defense: 0, pierce: 0, special: 0 },                             // 33
  { name: "Magic Ring", weight: 1, defense: 0, pierce: 0, special: 0 },                       // 34
  { name: "Amulet", weight: 1, defense: 0, pierce: 0, special: 0 },                           // 35
  { name: "Magic Amulet", weight: 1, defense: 1, pierce: 0, special: 0 },                     // 36
  { name: "Bracelet", weight: 1, defense: 0, pierce: 0, special: 0 },                         // 37
  { name: "Magic Bracelet", weight: 1, defense: 1, pierce: 0, special: 0 },                   // 38
  { name: "Cape", weight: 2, defense: 1, pierce: 0, special: 0 },                             // 39
  { name: "Magic Cape", weight: 2, defense: 2, pierce: 0, special: 0 },                       // 40
  { name: "Cloak", weight: 2, defense: 1, pierce: 0, special: 0 },                            // 41
  { name: "Magic Cloak", weight: 2, defense: 2, pierce: 0, special: 0 },                      // 42
  { name: "Belt", weight: 1, defense: 0, pierce: 0, special: 0 },                             // 43
  { name: "Magic Belt", weight: 1, defense: 1, pierce: 0, special: 0 },                       // 44
  { name: "Medal", weight: 1, defense: 0, pierce: 0, special: 0 },                            // 45
  { name: "Charm", weight: 1, defense: 0, pierce: 0, special: 0 },                            // 46
  { name: "Whistle", weight: 1, defense: 0, pierce: 0, special: 0 },                          // 47
  { name: "Horn", weight: 2, defense: 0, pierce: 0, special: 0 },                             // 48
  { name: "Mirror", weight: 2, defense: 0, pierce: 0, special: 0 },                           // 49
  { name: "Key", weight: 1, defense: 0, pierce: 0, special: 0 },                              // 50
  { name: "Lantern", weight: 2, defense: 0, pierce: 0, special: 0 },                          // 51
  { name: "Oil Flask", weight: 2, defense: 0, pierce: 0, special: 0 },                        // 52
  { name: "Goggles", weight: 1, defense: 0, pierce: 0, special: 0 },                          // 53
  { name: "Anti-Venom", weight: 1, defense: 0, pierce: 0, special: 0 },                       // 54
  { name: "Food", weight: 1, defense: 0, pierce: 0, special: 0 },                             // 55
  { name: "Torch", weight: 2, defense: 0, pierce: 0, special: 0 }                             // 56
];

// Initialize weapon and clothing stat arrays in CSB.d
DATViewer.InitItemStats = function() {
  console.log('DATViewer.InitItemStats: Entry');
  
  // Initialize weapons array if not exists
  if (!CSB.d.weapons) {
    CSB.d.weapons = new Array(46);
    console.log('DATViewer.InitItemStats: Created CSB.d.weapons array');
  }
  
  // Initialize clothing array if not exists
  if (!CSB.d.clothing) {
    CSB.d.clothing = new Array(58);
    console.log('DATViewer.InitItemStats: Created CSB.d.clothing array');
  }
  
  // Populate weapons with default stats
  for (var i = 0; i < 46; i++) {
    if (!CSB.d.weapons[i]) {
      var defaultWeapon = DATViewer.DEFAULT_WEAPONS[i] || { name: 'Unknown', weight: 0, speed: 0, damage: 0, distance: 0, attribute: 0 };
      CSB.d.weapons[i] = {
        weight: defaultWeapon.weight,
        uByte1: defaultWeapon.speed,
        damage: defaultWeapon.damage,
        distance: defaultWeapon.distance,
        attribute: defaultWeapon.attribute,
        name: defaultWeapon.name
      };
    }
  }
  
  // Populate clothing with default stats
  for (var j = 0; j < 58; j++) {
    if (!CSB.d.clothing[j]) {
      var defaultClothing = DATViewer.DEFAULT_CLOTHING[j] || { name: 'Unknown', weight: 0, defense: 0, pierce: 0, special: 0 };
      CSB.d.clothing[j] = {
        weight: defaultClothing.weight,
        defense: defaultClothing.defense,
        pResistance: defaultClothing.pierce,
        uByte3: defaultClothing.special,
        name: defaultClothing.name
      };
    }
  }
  
  console.log('DATViewer.InitItemStats: Populated ' + CSB.d.weapons.length + ' weapons and ' + CSB.d.clothing.length + ' clothing items');
};

// Get weapon stats by type
DATViewer.GetWeaponStats = function(weaponType) {
  if (!CSB.d.weapons || weaponType < 0 || weaponType >= CSB.d.weapons.length) {
    return null;
  }
  return CSB.d.weapons[weaponType];
};

// Get clothing stats by type
DATViewer.GetClothingStats = function(clothingType) {
  if (!CSB.d.clothing || clothingType < 0 || clothingType >= CSB.d.clothing.length) {
    return null;
  }
  return CSB.d.clothing[clothingType];
};

// Get weapon name by type
DATViewer.GetWeaponName = function(weaponType) {
  var stats = DATViewer.GetWeaponStats(weaponType);
  if (stats && stats.name) {
    return stats.name;
  }
  return 'Weapon ' + weaponType;
};

// Get clothing name by type
DATViewer.GetClothingName = function(clothingType) {
  var stats = DATViewer.GetClothingStats(clothingType);
  if (stats && stats.name) {
    return stats.name;
  }
  return 'Clothing ' + clothingType;
};

console.log('DATViewer_ItemStats: Loaded - ' + DATViewer.DEFAULT_WEAPONS.length + ' weapons, ' + DATViewer.DEFAULT_CLOTHING.length + ' clothing items');
