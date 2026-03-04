
import { MapTile, RaidMap } from '../types';
import { ITEMS, LOOT_TABLES } from '../constants';

export function generateRaidMap(width: number, height: number): RaidMap {
  const tiles: MapTile[][] = [];
  
  for (let y = 0; y < height; y++) {
    tiles[y] = [];
    for (let x = 0; x < width; x++) {
      tiles[y][x] = { type: 'grass', isWalkable: true };
    }
  }

  const lootContainers: any[] = [];
  const enemies: any[] = [];

  // Procedural buildings
  const poiCount = 6;
  for (let i = 0; i < poiCount; i++) {
    const bWidth = Math.floor(Math.random() * 6) + 5;
    const bHeight = Math.floor(Math.random() * 6) + 5;
    const bX = Math.floor(Math.random() * (width - bWidth - 10)) + 5;
    const bY = Math.floor(Math.random() * (height - bHeight - 10)) + 5;

    for (let y = bY; y < bY + bHeight; y++) {
      for (let x = bX; x < bX + bWidth; x++) {
        const isEdge = x === bX || x === bX + bWidth - 1 || y === bY || y === bY + bHeight - 1;
        if (isEdge) {
          if ((x === bX + Math.floor(bWidth/2) && (y === bY || y === bY + bHeight - 1))) {
            tiles[y][x] = { type: 'floor', isWalkable: true };
          } else {
            tiles[y][x] = { type: 'wall', isWalkable: false };
          }
        } else {
          tiles[y][x] = { type: 'floor', isWalkable: true };
          
          if (Math.random() < 0.15) {
            const rarity = Math.random() > 0.9 ? 'legendary' : Math.random() > 0.7 ? 'rare' : 'common';
            const pool = LOOT_TABLES[rarity as keyof typeof LOOT_TABLES];
            const itemKey = pool[Math.floor(Math.random() * pool.length)];
            lootContainers.push({ 
              x, y, 
              rarity,
              items: [{ ...ITEMS[itemKey], id: `loot_${Date.now()}_${Math.random()}`, x: 0, y: 0 }]
            });
          }
        }
      }
    }
    
    // Enemy patrolling building
    const aiType = Math.random() > 0.7 ? 'guard' : 'scav';
    enemies.push({ 
      x: bX + bWidth + 1, 
      y: bY + bHeight + 1, 
      aiType,
      patrolPoints: [
        { x: bX - 2, y: bY - 2 },
        { x: bX + bWidth + 2, y: bY - 2 },
        { x: bX + bWidth + 2, y: bY + bHeight + 2 },
        { x: bX - 2, y: bY + bHeight + 2 },
      ]
    });
  }

  // Extraction points far from each other
  const extractionPoints = [
    { x: 2, y: 2 },
    { x: width - 3, y: height - 3 },
    { x: 2, y: height - 3 },
    { x: width - 3, y: 2 }
  ];

  return {
    width,
    height,
    tiles,
    lootContainers,
    enemies,
    extractionPoints
  };
}
