
import { useState, useEffect } from 'react';
import { GameState, PlayerState, InventoryItem, Mission, Item } from '../types';
import { INITIAL_MISSIONS, ITEMS } from '../constants';

const STORAGE_KEY = 'duckov_game_state';

const DEFAULT_PLAYER: PlayerState = {
  health: 100,
  maxHealth: 100,
  energy: 100,
  hydration: 100,
  level: 1,
  exp: 0,
  currency: 5000,
};

const INITIAL_STASH: InventoryItem[] = [
  { ...ITEMS['pistol_9mm'], x: 0, y: 0, id: 'p1' },
  { ...ITEMS['ammo_9mm'], x: 2, y: 0, id: 'a1', currentAmmo: 30 },
  { ...ITEMS['medkit_basic'], x: 0, y: 1, id: 'm1' },
  { ...ITEMS['backpack_scav'], x: 3, y: 0, id: 'b1' },
];

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return {
      player: DEFAULT_PLAYER,
      stash: INITIAL_STASH,
      equipped: {},
      backpackContents: [],
      missions: INITIAL_MISSIONS,
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updatePlayer = (updates: Partial<PlayerState>) => {
    setState(prev => ({ ...prev, player: { ...prev.player, ...updates } }));
  };

  const moveItem = (itemId: string, to: 'stash' | 'backpack' | 'equipped', x: number, y: number, slot?: string) => {
    setState(prev => {
      let item: InventoryItem | undefined;
      const newStash = [...prev.stash];
      const newBackpack = [...prev.backpackContents];
      const newEquipped = { ...prev.equipped };

      // Find and remove item from current location
      const stashIdx = newStash.findIndex(i => i.id === itemId);
      if (stashIdx !== -1) {
        item = newStash.splice(stashIdx, 1)[0];
      } else {
        const bpIdx = newBackpack.findIndex(i => i.id === itemId);
        if (bpIdx !== -1) {
          item = newBackpack.splice(bpIdx, 1)[0];
        } else {
          // Check equipped
          for (const key in newEquipped) {
            if (newEquipped[key as keyof typeof newEquipped]?.id === itemId) {
              item = newEquipped[key as keyof typeof newEquipped];
              delete newEquipped[key as keyof typeof newEquipped];
              break;
            }
          }
        }
      }

      if (!item) return prev;

      // Add to new location
      const newItem = { ...item, x, y };
      if (to === 'stash') {
        newStash.push(newItem);
      } else if (to === 'backpack') {
        newBackpack.push(newItem);
      } else if (to === 'equipped' && slot) {
        newEquipped[slot as keyof typeof newEquipped] = newItem;
      }

      return {
        ...prev,
        stash: newStash,
        backpackContents: newBackpack,
        equipped: newEquipped
      };
    });
  };

  const addMissionProgress = (objective: string, amount: number = 1) => {
    setState(prev => ({
      ...prev,
      missions: prev.missions.map(m => {
        if (m.objective === objective && !m.isCompleted) {
          const newCount = m.currentCount + amount;
          return {
            ...m,
            currentCount: newCount,
            isCompleted: newCount >= m.targetCount
          };
        }
        return m;
      })
    }));
  };

  const takeItem = (item: Item, fromContainerId: string) => {
    setState(prev => {
      const newItem: InventoryItem = { ...item, x: 0, y: 0, id: `loot_${Date.now()}` };
      // For simplicity, just add to backpack if there's space (ignoring grid logic for now)
      return {
        ...prev,
        backpackContents: [...prev.backpackContents, newItem]
      };
    });
  };

  const buyItem = (item: Item, price: number) => {
    if (state.player.currency >= price) {
      setState(prev => {
        const newItem: InventoryItem = { ...item, x: 0, y: 0, id: `buy_${Date.now()}` };
        return {
          ...prev,
          player: { ...prev.player, currency: prev.player.currency - price },
          stash: [...prev.stash, newItem]
        };
      });
      return true;
    }
    return false;
  };

  const sellItem = (itemId: string, price: number) => {
    setState(prev => {
      const itemIdx = prev.stash.findIndex(i => i.id === itemId);
      if (itemIdx === -1) return prev;
      const newStash = [...prev.stash];
      newStash.splice(itemIdx, 1);
      return {
        ...prev,
        player: { ...prev.player, currency: prev.player.currency + price },
        stash: newStash
      };
    });
  };

  return {
    state,
    setState,
    updatePlayer,
    moveItem,
    addMissionProgress,
    takeItem,
    buyItem,
    sellItem
  };
}
