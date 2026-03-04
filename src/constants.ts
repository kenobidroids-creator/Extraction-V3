
import { ItemType, Item } from './types';

export const GRID_SIZE = 32;
export const STASH_WIDTH = 10;
export const STASH_HEIGHT = 20;
export const BACKPACK_DEFAULT_WIDTH = 5;
export const BACKPACK_DEFAULT_HEIGHT = 5;

export const ITEMS: Record<string, Item> = {
  'pistol_9mm': {
    id: 'pistol_9mm',
    name: 'P-9 Compact',
    type: ItemType.WEAPON,
    width: 2,
    height: 1,
    icon: '🔫',
    description: 'A reliable 9mm sidearm.',
    rarity: 'common',
    value: 500,
    damage: 25,
    ammoType: '9mm',
  },
  'rifle_ak': {
    id: 'rifle_ak',
    name: 'AK-74U',
    type: ItemType.WEAPON,
    width: 4,
    height: 2,
    icon: '🔫',
    description: 'Short-barreled assault rifle.',
    rarity: 'rare',
    value: 2500,
    damage: 45,
    ammoType: '5.45mm',
  },
  'ammo_9mm': {
    id: 'ammo_9mm',
    name: '9mm FMJ',
    type: ItemType.AMMO,
    width: 1,
    height: 1,
    icon: '📦',
    description: 'Standard 9mm rounds.',
    rarity: 'common',
    value: 50,
    ammoType: '9mm',
    capacity: 30,
  },
  'medkit_basic': {
    id: 'medkit_basic',
    name: 'AI-2 Medkit',
    type: ItemType.MEDICAL,
    width: 1,
    height: 1,
    icon: '💊',
    description: 'Basic medical kit.',
    rarity: 'common',
    value: 200,
    healAmount: 40,
  },
  'backpack_scav': {
    id: 'backpack_scav',
    name: 'Scav Backpack',
    type: ItemType.BACKPACK,
    width: 2,
    height: 2,
    icon: '🎒',
    description: 'A worn-out backpack.',
    rarity: 'common',
    value: 300,
    capacity: 16, // 4x4
  },
  'armor_paca': {
    id: 'armor_paca',
    name: 'PACA Soft Armor',
    type: ItemType.EQUIPMENT,
    width: 2,
    height: 2,
    icon: '👕',
    description: 'Lightweight protection.',
    rarity: 'common',
    value: 1200,
    armorClass: 2,
  },
  'gold_watch': {
    id: 'gold_watch',
    name: 'Golden Watch',
    type: ItemType.VALUABLE,
    width: 1,
    height: 1,
    icon: '⌚',
    description: 'A valuable antique.',
    rarity: 'rare',
    value: 5000,
  },
  'medkit_salewa': {
    id: 'medkit_salewa',
    name: 'Salewa First Aid',
    type: ItemType.MEDICAL,
    width: 2,
    height: 1,
    icon: '🩹',
    description: 'Advanced medical kit.',
    rarity: 'rare',
    value: 800,
    healAmount: 100,
  },
  'ammo_545': {
    id: 'ammo_545',
    name: '5.45x39mm BP',
    type: ItemType.AMMO,
    width: 1,
    height: 1,
    icon: '📦',
    description: 'Armor-piercing rifle rounds.',
    rarity: 'rare',
    value: 150,
    ammoType: '5.45mm',
    capacity: 30,
  }
};

export const LOOT_TABLES = {
  common: ['pistol_9mm', 'ammo_9mm', 'medkit_basic', 'backpack_scav'],
  rare: ['rifle_ak', 'medkit_salewa', 'ammo_545', 'armor_paca'],
  legendary: ['gold_watch']
};

export const TRADER_INVENTORY = [
  { ...ITEMS['pistol_9mm'], price: 1000, stock: 5 },
  { ...ITEMS['ammo_9mm'], price: 100, stock: 50 },
  { ...ITEMS['medkit_basic'], price: 400, stock: 10 },
  { ...ITEMS['backpack_scav'], price: 600, stock: 3 },
];

export const INITIAL_MISSIONS = [
  {
    id: 'm1',
    title: 'First Sortie',
    description: 'Survive and extract from a raid.',
    objective: 'Extract',
    targetCount: 1,
    currentCount: 0,
    reward: 1000,
    isCompleted: false,
  },
  {
    id: 'm2',
    title: 'Pest Control',
    description: 'Eliminate hostile scavengers in the area.',
    objective: 'Kills',
    targetCount: 3,
    currentCount: 0,
    reward: 2000,
    isCompleted: false,
  }
];
