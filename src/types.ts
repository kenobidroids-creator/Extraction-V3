
export enum ItemType {
  WEAPON = 'WEAPON',
  AMMO = 'AMMO',
  EQUIPMENT = 'EQUIPMENT',
  BACKPACK = 'BACKPACK',
  MEDICAL = 'MEDICAL',
  VALUABLE = 'VALUABLE',
}

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  width: number;
  height: number;
  icon: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  value: number;
  
  // Type specific
  damage?: number;
  ammoType?: string;
  capacity?: number; // For backpacks or mags
  armorClass?: number; // For equipment
  healAmount?: number;
}

export interface InventoryItem extends Item {
  x: number;
  y: number;
  isEquipped?: boolean;
  currentAmmo?: number;
}

export interface PlayerState {
  health: number;
  maxHealth: number;
  energy: number;
  hydration: number;
  level: number;
  exp: number;
  currency: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  objective: string;
  targetCount: number;
  currentCount: number;
  reward: number;
  isCompleted: boolean;
}

export interface GameState {
  player: PlayerState;
  stash: InventoryItem[];
  equipped: {
    primary?: InventoryItem;
    secondary?: InventoryItem;
    armor?: InventoryItem;
    backpack?: InventoryItem;
    helmet?: InventoryItem;
  };
  backpackContents: InventoryItem[];
  missions: Mission[];
}

export interface MapTile {
  type: 'floor' | 'wall' | 'door' | 'water' | 'grass';
  isWalkable: boolean;
}

export interface RaidMap {
  width: number;
  height: number;
  tiles: MapTile[][];
  lootContainers: any[];
  enemies: any[];
  extractionPoints: { x: number, y: number }[];
}

export type GameView = 'BUNKER' | 'RAID' | 'LOADING' | 'TRADER';

export interface Entity {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'player' | 'enemy' | 'loot' | 'extraction';
  health: number;
  maxHealth: number;
  rotation: number;
  aiState?: 'patrol' | 'alert' | 'combat' | 'reloading';
  aiType?: 'scav' | 'guard';
  patrolPoints?: {x: number, y: number}[];
  currentPatrolIdx?: number;
  lastKnownPlayerPos?: {x: number, y: number};
  ammoCount?: number;
  reloadTimer?: number;
}

export interface LootContainer extends Entity {
  items: Item[];
  isOpened: boolean;
}
