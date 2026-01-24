// Objects.js - Game Object Definitions (ES5 version)
// Converted from Objects.h (663 lines)
// Defines all game object types and enums

var CSB = CSB || {};

// ========================================
// Enums
// ========================================

CSB.SCROLLTYPE = {
  scroll_OpenScroll: 0
};

CSB.CHESTTYPE = {
  chest_Chest: 0
};

CSB.POTIONTYPE = {
  potion_MonPotionA: 0,
  potion_UmPotion: 1,
  potion_DesPotion: 2,
  potion_VenPotion: 3,
  potion_SarPotion: 4,
  potion_ZoPotion: 5,
  potion_RosPotion: 6,
  potion_KuPotion: 7,
  potion_DanePotion: 8,
  potion_NetaPotion: 9,
  potion_AntiVenin: 10,
  potion_MonPotionB: 11,
  potion_YaPotion: 12,
  potion_EEPotion: 13,
  potion_ViPotion: 14,
  potion_WaterFlask: 15,
  potion_KathBomb: 16,
  potion_PewBomb: 17,
  potion_RaBomb: 18,
  potion_FulBomb: 19,
  potion_EmptyFlask: 20
};

CSB.WEAPONTYPE = {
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

CSB.CLOTHINGTYPE = {
  clothing_Cape: 0,
  clothing_CloakOfNight: 1,
  clothing_TatteredPants: 2,
  clothing_Sandals: 3,
  clothing_LeatherBoots: 4,
  clothing_TatteredShirt: 5,
  clothing_Robe: 6,
  clothing_FineRobeA: 7,
  clothing_FineRobeB: 8,
  clothing_Kirtle: 9,
  clothing_SilkShirt: 10,
  clothing_Tabard: 11,
  clothing_Gunna: 12,
  clothing_ElvenDoublet: 13,
  clothing_ElvenHuke: 14,
  clothing_ElvenBoots: 15,
  clothing_LeatherJerkin: 16,
  clothing_LeatherPants: 17,
  clothing_SuedeBoots: 18,
  clothing_BluePants: 19,
  clothing_Tunic: 20,
  clothing_Ghi: 21,
  clothing_GhiTrousers: 22,
  clothing_Calista: 23,
  clothing_CrownOfNerra: 24,
  clothing_BezerkerHelm: 25,
  clothing_Helmet: 26,
  clothing_Basinet: 27,
  clothing_NetaShield: 28,
  clothing_CrystalShield: 29,
  clothing_WoodenShield: 30,
  clothing_SmallShield: 31,
  clothing_MailAketon: 32,
  clothing_LegMail: 33,
  clothing_MithralAketon: 34,
  clothing_MithralMail: 35,
  clothing_CasqueNCoif: 36,
  clothing_Hosen: 37,
  clothing_Armet: 38,
  clothing_TorsoPlate: 39,
  clothing_LegPlate: 40,
  clothing_FootPlate: 41,
  clothing_SarShield: 42,
  clothing_HelmOfRa: 43,
  clothing_PlateOfRa: 44,
  clothing_PoleynOfRa: 45,
  clothing_GreaveOfRa: 46,
  clothing_ShieldOfRa: 47,
  clothing_DragonHelm: 48,
  clothing_DragonPlate: 49,
  clothing_DragonPoleyn: 50,
  clothing_DragonGreave: 51,
  clothing_DragonShield: 52,
  clothing_Dexhelm: 53,
  clothing_Flamebain: 54,
  clothing_PowerTowers: 55,
  clothing_BootsOfSpeed: 56,
  clothing_Halter: 57,
  clothing_numTypes: 58
};

CSB.MONSTERTYPE = {
  mon_Scorpion: 0,
  mon_SlimeDevil: 1,
  mon_Giggler: 2,
  mon_FlyingEye: 3,
  mon_PainRat: 4,
  mon_Ruster: 5,
  mon_Screamer: 6,
  mon_RockPile: 7,
  mon_Rive: 8,
  mon_StoneGolem: 9,
  mon_Mummy: 10,
  mon_BlackFlame: 11,
  mon_Skeleton: 12,
  mon_Couatl: 13,
  mon_Vexirk: 14,
  mon_Worm: 15,
  mon_Trolin: 16,
  mon_Wasp: 17,
  mon_AnimatedArmour: 18,
  mon_Zytaz: 19,
  mon_WaterElemental: 20,
  mon_Oitu: 21,
  mon_Demon: 22,
  mon_LordChaos: 23,
  mon_Dragon: 24,
  mon_25: 25,
  mon_GreyLord: 26,
  mon_undefined: 0x63
};

CSB.MISCTYPE = {
  misc_Compass: 0,
  misc_Waterskin: 1,
  misc_JewelSymal: 2,
  misc_Illumulet: 3,
  misc_Ashes: 4,
  misc_BonesOfHero: 5,
  misc_SarCoin: 6,
  misc_SilverCoin: 7,
  misc_GorCoin: 8,
  misc_IronKey: 9,
  misc_KeyOfB: 10,
  misc_SolidKey: 11,
  misc_SquareKey: 12,
  misc_TourquoiseKey: 13,
  misc_CrossKey: 14,
  misc_OnyxKey: 15,
  misc_SkeletonKey: 16,
  misc_GoldKey: 17,
  misc_WingedKey: 18,
  misc_TopazKey: 19,
  misc_SapphireKey: 20,
  misc_EmeraldKey: 21,
  misc_RubyKey: 22,
  misc_RaKey: 23,
  misc_MasterKey: 24,
  misc_Boulder: 25,
  misc_BlueGem: 26,
  misc_OrangeGem: 27,
  misc_GreenGem: 28,
  misc_Apple: 29,
  misc_Corn: 30,
  misc_Bread: 31,
  misc_Cheese: 32,
  misc_ScreamerSlice: 33,
  misc_WormRound: 34,
  misc_Shank: 35,
  misc_DragonSteak: 36,
  misc_GemOfAges: 37,
  misc_EkkhardCross: 38,
  misc_Moonstone: 39,
  misc_TheHellion: 40,
  misc_PendantFeral: 41,
  misc_MagicalBoxA: 42,
  misc_MagicalBoxB: 43,
  misc_MirrorOfDawn: 44,
  misc_Rope: 45,
  misc_RabbitsFoot: 46,
  misc_Corbum: 47,
  misc_Choker: 48,
  misc_LockPicks: 49,
  misc_Magnifier: 50,
  misc_ZokathraSpell: 51,
  misc_Bones: 52,
  misc_numTypes: 53
};

// Object Description Index (offsets into description table)
// Base offsets:
// 0 = scroll type (1 scroll)
// 1 = chest type (1 chest)
// 2 = potion type (21 potions)
// 23 = weapon type (46 weapons)
// 69 = clothing type (58 clothing)
// 127 = food/misc type (53 misc)
CSB.OBJ_DESC_INDEX = {
  // Scroll types (offset 0)
  objDI_Scroll: 0,
  objDI_Chest: 1,

  // Potion types (offset 2)
  objDI_MonPotionA: 2,
  objDI_UmPotion: 3,
  objDI_DesPotion: 4,
  objDI_VenPotion: 5,
  objDI_SarPotion: 6,
  objDI_ZoPotion: 7,
  objDI_RosPotion: 8,
  objDI_KuPotion: 9,
  objDI_DanePotion: 10,
  objDI_NetaPotion: 11,
  objDI_AntiVenin: 12,
  objDI_MonPotionB: 13,
  objDI_YaPotion: 14,
  objDI_EEPotion: 15,
  objDI_ViPotion: 16,
  objDI_WaterFlask: 17,
  objDI_KathBomb: 18,
  objDI_PewBomb: 19,
  objDI_RaBomb: 20,
  objDI_FulBomb: 21,
  objDI_EmptyFlask: 22,

  // Weapon types (offset 23)
  objDI_EyeOfTime: 23,
  objDI_StormRing: 24,
  objDI_Torch: 25,
  objDI_Flamitt: 26,
  objDI_StaffOfClaws: 27,
  objDI_Storm: 28,
  objDI_RaBlade: 29,
  objDI_TheFirestaffA: 30,
  objDI_Dagger: 31,
  objDI_Falchion: 32,
  objDI_Sword: 33,
  objDI_Rapier: 34,
  objDI_Biter: 35,
  objDI_SamuraiSword: 36,
  objDI_SideSplitter: 37,
  objDI_DiamondEdge: 38,
  objDI_VorpalBlade: 39,
  objDI_DragonFang: 40,
  objDI_Axe: 41,
  objDI_Executioner: 42,
  objDI_Mace: 43,
  objDI_MaceOfOrder: 44,
  objDI_Morningstar: 45,
  objDI_Club: 46,
  objDI_StoneClub: 47,
  objDI_ClawBow: 48,
  objDI_Crossbow: 49,
  objDI_Arrow: 50,
  objDI_Slayer: 51,
  objDI_Sling: 52,
  objDI_Rock: 53,
  objDI_PoisonDart: 54,
  objDI_ThrowingStar: 55,
  objDI_Stick: 56,
  objDI_Staff: 57,
  objDI_Wand: 58,
  objDI_TeoWand: 59,
  objDI_YewStaff: 60,
  objDI_StaffOfIrra: 61,
  objDI_CrossOfNeta: 62,
  objDI_SerpentStaff: 63,
  objDI_DragonSpit: 64,
  objDI_SceptreOfLyf: 65,
  objDI_HornOfFear: 66,
  objDI_Speedbow: 67,
  objDI_TheFirestaffB: 68,

  // Clothing types (offset 69)
  objDI_Cape: 69,
  objDI_CloakOfNight: 70,
  objDI_TatteredPants: 71,
  objDI_Sandals: 72,
  objDI_LeatherBoots: 73,
  objDI_TatteredShirt: 74,
  objDI_Robe: 75,
  objDI_FineRobeA: 76,
  objDI_FineRobeB: 77,
  objDI_Kirtle: 78,
  objDI_SilkShirt: 79,
  objDI_Tabard: 80,
  objDI_Gunna: 81,
  objDI_ElvenDoublet: 82,
  objDI_ElvenHuke: 83,
  objDI_ElvenBoots: 84,
  objDI_LeatherJerkin: 85,
  objDI_LeatherPants: 86,
  objDI_SuedeBoots: 87,
  objDI_BluePants: 88,
  objDI_Tunic: 89,
  objDI_Ghi: 90,
  objDI_GhiTrousers: 91,
  objDI_Calista: 92,
  objDI_CrownOfNerra: 93,
  objDI_BezerkerHelm: 94,
  objDI_Helmet: 95,
  objDI_Basinet: 96,
  objDI_NetaShield: 97,
  objDI_CrystalShield: 98,
  objDI_WoodenShield: 99,
  objDI_SmallShield: 100,
  objDI_MailAketon: 101,
  objDI_LegMail: 102,
  objDI_MithralAketon: 103,
  objDI_MithralMail: 104,
  objDI_CasqueNCoif: 105,
  objDI_Hosen: 106,
  objDI_Armet: 107,
  objDI_TorsoPlate: 108,
  objDI_LegPlate: 109,
  objDI_FootPlate: 110,
  objDI_SarShield: 111,
  objDI_HelmOfRa: 112,
  objDI_PlateOfRa: 113,
  objDI_PoleynOfRa: 114,
  objDI_GreaveOfRa: 115,
  objDI_ShieldOfRa: 116,
  objDI_DragonHelm: 117,
  objDI_DragonPlate: 118,
  objDI_DragonPoleyn: 119,
  objDI_DragonGreave: 120,
  objDI_DragonShield: 121,
  objDI_Dexhelm: 122,
  objDI_Flamebain: 123,
  objDI_PowerTowers: 124,
  objDI_BootsOfSpeed: 125,
  objDI_Halter: 126,

  // Food/Misc types (offset 127)
  objDI_Compass: 127,
  objDI_Waterskin: 128,
  objDI_JewelSymal: 129,
  objDI_Illumulet: 130,
  objDI_Ashes: 131,
  objDI_BonesOfHero: 132,
  objDI_SarCoin: 133,
  objDI_SilverCoin: 134,
  objDI_GorCoin: 135,
  objDI_IronKey: 136,
  objDI_KeyOfB: 137,
  objDI_SolidKey: 138,
  objDI_SquareKey: 139,
  objDI_TourquoiseKey: 140,
  objDI_CrossKey: 141,
  objDI_OnyxKey: 142,
  objDI_SkeletonKey: 143,
  objDI_GoldKey: 144,
  objDI_WingedKey: 145,
  objDI_TopazKey: 146,
  objDI_SapphireKey: 147,
  objDI_EmeraldKey: 148,
  objDI_RubyKey: 149,
  objDI_RaKey: 150,
  objDI_MasterKey: 151,
  objDI_Boulder: 152,
  objDI_BlueGem: 153,
  objDI_OrangeGem: 154,
  objDI_GreenGem: 155,
  objDI_Apple: 156,
  objDI_Corn: 157,
  objDI_Bread: 158,
  objDI_Cheese: 159,
  objDI_ScreamerSlice: 160,
  objDI_WormRound: 161,
  objDI_Shank: 162,
  objDI_DragonSteak: 163,
  objDI_GemOfAges: 164,
  objDI_EkkhardCross: 165,
  objDI_Moonstone: 166,
  objDI_TheHellion: 167,
  objDI_PendantFeral: 168,
  objDI_MagicalBoxA: 169,
  objDI_MagicalBoxB: 170,
  objDI_MirrorOfDawn: 171,
  objDI_Rope: 172,
  objDI_RabbitsFoot: 173,
  objDI_Corbum: 174,
  objDI_Choker: 175,
  objDI_LockPicks: 176,
  objDI_Magnifier: 177,
  objDI_ZokathraSpell: 178,
  objDI_Bones: 179,
  objDI_NotAnObject: 255
};

// Object Name Index (offsets into name table)
CSB.OBJ_NAME_INDEX = {
  // Compasses (0-3)
  objNI_Compass_N: 0,
  objNI_Compass_E: 1,
  objNI_Compass_S: 2,
  objNI_Compass_W: 3,
  objNI_FirstModifiableObject: 0,

  // Torches (4-7)
  objNI_Torch_a: 4,
  objNI_Torch_b: 5,
  objNI_Torch_c: 6,
  objNI_Torch_d: 7,

  // Waterskin (8)
  objNI_Waterskin: 8,

  // Jewel Symbols (9-10)
  objNI_JewelSymal_a: 9,
  objNI_JewelSymal_b: 10,

  // Illumulet (11-12)
  objNI_Illumulet_a: 11,
  objNI_Illumulet_b: 12,

  // Flamitts (13-14)
  objNI_Flamitt_a: 13,
  objNI_Flamitt_b: 14,

  // Eye of Time (15-16)
  objNI_EyeOfTime_a: 15,
  objNI_EyeOfTime_b: 16,

  // Storm Rings (17-18)
  objNI_StormRing_a: 17,
  objNI_StormRing_b: 18,

  // Staff of Claws (19-21)
  objNI_StaffOfClaws_a: 19,
  objNI_StaffOfClaws_b: 20,
  objNI_StaffOfClaws_c: 21,

  // Storm (22-23)
  objNI_Storm_a: 22,
  objNI_Storm_b: 23,

  // Ra Blades (24-25)
  objNI_RABlade_a: 24,
  objNI_RABlade_b: 25,

  // The Firestaff A (26-28)
  objNI_TheFirestaff_a: 26,
  objNI_TheFirestaff_b: 27,
  objNI_TheFirestaff_c: 28,

  // Open Scroll (29)
  objNI_OpenScroll: 29,
  objNI_Scroll: 30,
  objNI_LastModifiableObject: 30,

  // Weapons (31-68)
  objNI_Dagger: 31,
  objNI_Falchion: 32,
  objNI_Sword: 33,
  objNI_Rapier: 34,
  objNI_Biter: 35,
  objNI_SamuraiSword: 36,
  objNI_SideSplitter: 37,
  objNI_DiamondEdge: 38,
  objNI_VorpalBlade: 39,
  objNI_DragonFang: 40,
  objNI_Axe: 41,
  objNI_Executioner: 42,
  objNI_Mace: 43,
  objNI_MaceOfOrder: 44,
  objNI_Morningstar: 45,
  objNI_Club: 46,
  objNI_StoneClub: 47,
  objNI_ClawBow: 48,
  objNI_Crossbow: 49,
  objNI_Arrow: 50,
  objNI_Slayer: 51,
  objNI_Sling: 52,
  objNI_Rock: 53,
  objNI_PoisonDart: 54,
  objNI_ThrowingStar: 55,
  objNI_Stick: 56,
  objNI_Staff: 57,
  objNI_Wand: 58,
  objNI_TeoWand: 59,
  objNI_YewStaff: 60,
  objNI_StaffOfIrra: 61,
  objNI_CrossOfNeta: 62,
  objNI_SerpentStaff: 63,
  objNI_DragonSpit: 64,
  objNI_SceptreOfLyf: 65,
  objNI_HornOfFear: 66,
  objNI_Speedbow: 67,
  objNI_TheFirestaffB: 68,

  // Clothing/Armor (69-126)
  objNI_TatteredShirt: 69,
  objNI_FineRobe_a: 70,
  objNI_Kirtle: 71,
  objNI_SilkShirt: 72,
  objNI_ElvenDoublet: 73,
  objNI_LeatherJerkin: 74,
  objNI_Tunic: 75,
  objNI_Ghi: 76,
  objNI_MailAketon: 77,
  objNI_MithralAketon: 78,
  objNI_TorsoPlate: 79,
  objNI_PlateOfRa: 80,
  objNI_DragonPlate: 81,
  objNI_Cape: 82,
  objNI_CloakOfNight: 83,
  objNI_TatteredPants: 84,
  objNI_Robe: 85,
  objNI_FineRobe_b: 86,
  objNI_Tabard: 87,
  objNI_Gunna: 88,
  objNI_ElvenHuke: 89,
  objNI_LeatherPants: 90,
  objNI_BluePants: 91,
  objNI_GhiTrousers: 92,
  objNI_LegMail: 93,
  objNI_MithralMail: 94,
  objNI_LegPlate: 95,
  objNI_PoleynOfRa: 96,
  objNI_DragonPoleyn: 97,
  objNI_BezerkerHelm: 98,
  objNI_Helmet: 99,
  objNI_Basinet: 100,
  objNI_CasqueNCoif: 101,
  objNI_Armet: 102,
  objNI_DragonHelm: 103,
  objNI_Calista: 104,
  objNI_CrownOfNerra: 105,
  objNI_NetaShield: 106,
  objNI_CrystalShield: 107,
  objNI_WoodenShield: 108,
  objNI_SmallShield: 109,
  objNI_SarShield: 110,
  objNI_ShieldOfRa: 111,
  objNI_DragonShield: 112,
  objNI_Dexhelm: 113,
  objNI_Flamebain: 114,
  objNI_PowerTowers: 115,
  objNI_BootsOfSpeed: 116,
  objNI_Halter: 117,

  // Food/Misc (118-179)
  objNI_Sandals: 118,
  objNI_SuedeBoots: 119,
  objNI_LeatherBoots: 120,
  objNI_Hosen: 121,
  objNI_FootPlate: 122,
  objNI_GreaveOfRa: 123,
  objNI_DragonGreave: 124,
  objNI_ElvenBoots: 125,
  objNI_GemOfAges: 126,
  objNI_EkkhardCross: 127,
  objNI_Moonstone: 128,
  objNI_TheHellion: 129,
  objNI_PendantFeral: 130,
  objNI_SarCoin: 131,
  objNI_SilverCoin: 132,
  objNI_GorCoin: 133,
  objNI_Boulder: 134,
  objNI_BlueGem: 135,
  objNI_OrangeGem: 136,
  objNI_GreenGem: 137,
  objNI_MagicalBox_a: 138,
  objNI_MagicalBox_b: 139,
  objNI_MirrorOfDawn: 140,
  objNI_HornOfFear: 141,
  objNI_Rope: 142,
  objNI_RabbitsFoot: 143,
  objNI_Corbum: 144,
  objNI_Choker: 145,
  objNI_LockPicks: 146,
  objNI_Magnifier: 147,

  // Potions (148-159)
  objNI_MonPotion_a: 148,
  objNI_UmPotion: 149,
  objNI_DesPotion: 150,
  objNI_VenPotion: 151,
  objNI_SarPotion: 152,
  objNI_ZoPotion: 153,
  objNI_RosPotion: 154,
  objNI_KuPotion: 155,
  objNI_DanePotion: 156,
  objNI_NetaPotion: 157,
  objNI_AntiVenin: 158,
  objNI_MonPotion_b: 159,
  objNI_FirstFullFlask: 148,

  objNI_YaPotion: 160,
  objNI_EEPotion: 161,
  objNI_ViPotion: 162,
  objNI_WaterFlask: 163,
  objNI_LastFullFlask: 163,

  // Bombs (164-167)
  objNI_KathBomb: 164,
  objNI_PewBomb: 165,
  objNI_RaBomb: 166,
  objNI_FulBomb: 167,

  // Food (168-175)
  objNI_Apple: 168,
  objNI_Corn: 169,
  objNI_Bread: 170,
  objNI_Cheese: 171,
  objNI_ScreamerSlice: 172,
  objNI_WormRound: 173,
  objNI_Shank: 174,
  objNI_DragonSteak: 175,

  // Keys (176-191)
  objNI_IronKey: 176,
  objNI_KeyOfB: 177,
  objNI_SolidKey: 178,
  objNI_SquareKey: 179,
  objNI_TourquoiseKey: 180,
  objNI_CrossKey: 181,
  objNI_OnyxKey: 182,
  objNI_SkeletonKey: 183,
  objNI_GoldKey: 184,
  objNI_WingedKey: 185,
  objNI_TopazKey: 186,
  objNI_SapphireKey: 187,
  objNI_EmeraldKey: 188,
  objNI_RubyKey: 189,
  objNI_RaKey: 190,
  objNI_MasterKey: 191,
  objNI_FirstKey: 176,
  objNI_LastKey: 191,

  // Special objects (192-198)
  objNI_LockPicks: 192,
  objNI_Magnifier: 193,
  objNI_BootsOfSpeed: 194,
  objNI_EmptyFlask: 195,
  objNI_Halter: 196,
  objNI_ZokathraSpell: 197,
  objNI_Bones: 198,

  // Special objects (199-207)
  objNI_Special_a: 199,
  objNI_Special_b: 200,
  objNI_Special_c: 201,
  objNI_Special_d: 202,
  objNI_Special_e: 203,
  objNI_Special_f: 204,
  objNI_Special_g: 205,
  objNI_Special_h: 206,
  objNI_Special_i: 207,
  objNI_Special_j: 208,
  objNI_Special_k: 209,
  objNI_Special_l: 210,
  objNI_Special_m: 211,
  objNI_Special_n: 212,

  // Chests (208-210)
  objNI_Chest: 213,
  objNI_OpenChest: 214,

  // Ashes (215)
  objNI_Ashes: 215,

  // Bones (216-217)
  objNI_Bones_a: 216,
  objNI_Bones_b: 217,

  objNI_Special_others: 218,
  objNI_last: 219,
  objNI_NotAnObject: 0xff
};

// ========================================
// Helper Functions
// ========================================

CSB.GetPotionName = function(potionType) {
  var key;
  for (key in CSB.POTIONTYPE) {
    if (CSB.POTIONTYPE[key] === potionType) {
      return key;
    }
  }
  return null;
};

CSB.GetWeaponName = function(weaponType) {
  var key;
  for (key in CSB.WEAPONTYPE) {
    if (CSB.WEAPONTYPE[key] === weaponType) {
      return key;
    }
  }
  return null;
};

CSB.GetClothingName = function(clothingType) {
  var key;
  for (key in CSB.CLOTHINGTYPE) {
    if (CSB.CLOTHINGTYPE[key] === clothingType) {
      return key;
    }
  }
  return null;
};

CSB.GetMonsterName = function(monsterType) {
  var key;
  for (key in CSB.MONSTERTYPE) {
    if (CSB.MONSTERTYPE[key] === monsterType) {
      return key;
    }
  }
  return null;
};

CSB.GetMiscName = function(miscType) {
  var key;
  for (key in CSB.MISCTYPE) {
    if (CSB.MISCTYPE[key] === miscType) {
      return key;
    }
  }
  return null;
};
