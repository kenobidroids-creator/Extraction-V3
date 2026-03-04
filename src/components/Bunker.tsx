
import React, { useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import { InventoryGrid, EquipmentSlot } from './Inventory';
import { STASH_WIDTH, STASH_HEIGHT } from '../constants';
import { motion } from 'motion/react';
import { LogOut, Shield, Target, Package, User } from 'lucide-react';
import { InventoryItem, ItemType } from '../types';

interface BunkerProps {
  onStartRaid: () => void;
  onGoTrader: () => void;
}

export const Bunker: React.FC<BunkerProps> = ({ onStartRaid, onGoTrader }) => {
  const { state, moveItem } = useGameState();
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const handleItemClick = (item: InventoryItem) => {
    if (selectedItem && selectedItem.id === item.id) {
      setSelectedItem(null);
    } else {
      setSelectedItem(item);
    }
  };

  const handleGridClick = (to: 'stash' | 'backpack', x: number, y: number) => {
    if (selectedItem) {
      moveItem(selectedItem.id, to, x, y);
      setSelectedItem(null);
    }
  };

  const handleEquip = (slot: string) => {
    if (selectedItem) {
      moveItem(selectedItem.id, 'equipped', 0, 0, slot);
      setSelectedItem(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 font-sans">
      <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter italic text-emerald-500 pixel-text text-sm">DUCKOV</h1>
          <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest mt-2">Bunker Sector 7</p>
        </div>
        <div className="flex gap-6 items-center">
          <div className="text-right">
            <div className="text-[10px] text-zinc-500 font-mono">CURRENCY</div>
            <div className="text-xl font-bold text-emerald-400 font-mono">₽{state.player.currency.toLocaleString()}</div>
          </div>
          <button 
            onClick={onGoTrader}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-6 py-4 rounded-none border-b-4 border-zinc-900 font-black italic tracking-widest transition-all"
          >
            MARKET
          </button>
          <button 
            onClick={onStartRaid}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-none border-b-4 border-emerald-800 font-black italic tracking-widest transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-lg shadow-emerald-900/20"
          >
            DEPART TO RAID
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Player Equipment */}
        <div className="lg:col-span-3 space-y-6">
          <section className="bg-zinc-900/50 p-6 rounded-none border-2 border-zinc-800">
            <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-6">
              <User size={14} /> Character
            </h2>
            <div className="grid grid-cols-2 gap-4 justify-items-center">
              <EquipmentSlot label="Helmet" item={state.equipped.helmet} onClick={() => handleEquip('helmet')} />
              <EquipmentSlot label="Armor" item={state.equipped.armor} onClick={() => handleEquip('armor')} />
              <EquipmentSlot label="Primary" item={state.equipped.primary} onClick={() => handleEquip('primary')} className="col-span-2 w-full" />
              <EquipmentSlot label="Secondary" item={state.equipped.secondary} onClick={() => handleEquip('secondary')} className="col-span-2 w-full" />
              <EquipmentSlot label="Backpack" item={state.equipped.backpack} onClick={() => handleEquip('backpack')} />
            </div>
            
            {selectedItem && (
              <div className="mt-8 p-4 bg-zinc-950 border border-emerald-500/30 rounded">
                <div className="text-[10px] text-emerald-500 font-mono uppercase mb-2">Selected Item</div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{selectedItem.icon}</span>
                  <div>
                    <div className="text-sm font-bold">{selectedItem.name}</div>
                    <div className="text-[10px] text-zinc-500">{selectedItem.description}</div>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="bg-zinc-900/50 p-6 rounded-none border-2 border-zinc-800">
            <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-6">
              <Target size={14} /> Active Missions
            </h2>
            <div className="space-y-4">
              {state.missions.map(m => (
                <div key={m.id} className={`p-4 rounded-none border-2 ${m.isCompleted ? 'bg-emerald-900/20 border-emerald-800' : 'bg-zinc-950 border-zinc-800'}`}>
                  <div className="text-xs font-bold mb-1">{m.title}</div>
                  <div className="text-[10px] text-zinc-500 mb-3 leading-relaxed">{m.description}</div>
                  <div className="flex justify-between text-[10px] font-mono mb-1">
                    <span className="text-zinc-500">PROGRESS</span>
                    <span className={m.isCompleted ? 'text-emerald-400' : 'text-zinc-400'}>{m.currentCount}/{m.targetCount}</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-1.5 rounded-none overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-500" 
                      style={{ width: `${(m.currentCount / m.targetCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Center: Backpack Contents */}
        <div className="lg:col-span-4">
          <section>
             <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-4">
              <Package size={14} /> Backpack
            </h2>
            {state.equipped.backpack ? (
               <div onClick={() => handleGridClick('backpack', 0, 0)}>
                 <InventoryGrid 
                  width={4} 
                  height={4} 
                  items={state.backpackContents} 
                  onItemClick={handleItemClick}
                  title="Backpack Contents"
                />
               </div>
            ) : (
              <div className="h-64 border-2 border-dashed border-zinc-800 rounded-none flex items-center justify-center text-zinc-700 font-mono text-xs italic">
                No backpack equipped
              </div>
            )}
          </section>
        </div>

        {/* Right: Stash */}
        <div className="lg:col-span-5">
          <section>
            <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-4">
              <Shield size={14} /> Stash
            </h2>
            <div 
              className="max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar"
              onClick={() => handleGridClick('stash', 0, 0)}
            >
              <InventoryGrid 
                width={STASH_WIDTH} 
                height={STASH_HEIGHT} 
                items={state.stash} 
                onItemClick={handleItemClick}
              />
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-12 text-center text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
        Duckov Alpha v0.1.0 • Built with precision
      </footer>
    </div>
  );
};
