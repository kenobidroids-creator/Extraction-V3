
import React from 'react';
import { InventoryItem, ItemType } from '../types';
import { GRID_SIZE } from '../constants';
import { motion } from 'motion/react';

interface InventoryGridProps {
  width: number;
  height: number;
  items: InventoryItem[];
  onItemClick?: (item: InventoryItem) => void;
  onItemDrop?: (item: InventoryItem, x: number, y: number) => void;
  title?: string;
}

export const InventoryGrid: React.FC<InventoryGridProps> = ({ 
  width, 
  height, 
  items, 
  onItemClick,
  title 
}) => {
  return (
    <div className="bg-zinc-900 border-2 border-zinc-700 p-2 rounded-lg shadow-2xl">
      {title && <h3 className="text-zinc-400 text-xs uppercase tracking-widest mb-2 font-mono">{title}</h3>}
      <div 
        className="relative bg-zinc-950 border border-zinc-800"
        style={{ 
          width: width * GRID_SIZE, 
          height: height * GRID_SIZE,
          backgroundImage: `linear-gradient(to right, #18181b 1px, transparent 1px), linear-gradient(to bottom, #18181b 1px, transparent 1px)`,
          backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`
        }}
      >
        {items.map(item => (
          <motion.div
            key={item.id}
            layoutId={item.id}
            className={`absolute border cursor-pointer flex items-center justify-center select-none
              ${item.rarity === 'legendary' ? 'bg-amber-500/20 border-amber-500' : 
                item.rarity === 'epic' ? 'bg-purple-500/20 border-purple-500' :
                item.rarity === 'rare' ? 'bg-blue-500/20 border-blue-500' : 'bg-zinc-700/40 border-zinc-600'}
            `}
            style={{
              left: item.x * GRID_SIZE,
              top: item.y * GRID_SIZE,
              width: item.width * GRID_SIZE,
              height: item.height * GRID_SIZE,
            }}
            onClick={() => onItemClick?.(item)}
            whileHover={{ scale: 1.02, zIndex: 10 }}
          >
            <div className="text-2xl">{item.icon}</div>
            {item.type === ItemType.AMMO && (
              <div className="absolute bottom-0 right-0 bg-black/80 text-[10px] px-1 font-mono text-white">
                {item.currentAmmo}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const EquipmentSlot: React.FC<{
  label: string;
  item?: InventoryItem;
  onClick?: () => void;
  className?: string;
}> = ({ label, item, onClick, className }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative w-20 h-20 bg-zinc-950 border-2 border-zinc-800 rounded flex flex-col items-center justify-center cursor-pointer hover:border-zinc-600 transition-colors ${className}`}
    >
      <span className="absolute top-1 text-[8px] text-zinc-600 uppercase font-mono">{label}</span>
      {item ? (
        <div className="text-3xl">{item.icon}</div>
      ) : (
        <div className="opacity-10 text-2xl">?</div>
      )}
    </div>
  );
};
