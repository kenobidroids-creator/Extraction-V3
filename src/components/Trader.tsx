
import React from 'react';
import { useGameState } from '../hooks/useGameState';
import { TRADER_INVENTORY } from '../constants';
import { motion } from 'motion/react';
import { ShoppingCart, ArrowLeft, TrendingUp } from 'lucide-react';

interface TraderProps {
  onBack: () => void;
}

export const Trader: React.FC<TraderProps> = ({ onBack }) => {
  const { state, buyItem, sellItem } = useGameState();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <header className="flex justify-between items-center mb-12 border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-zinc-900 rounded-full transition-colors"
          >
            <ArrowLeft />
          </button>
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter text-emerald-500 pixel-text text-sm">PRAXIS TRADING</h1>
            <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest mt-2">Authorized Military Surplus</p>
          </div>
        </div>
        <div className="bg-zinc-900 px-6 py-3 rounded-none border-b-2 border-emerald-500">
          <div className="text-[10px] text-zinc-500 font-mono">BALANCE</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">₽{state.player.currency.toLocaleString()}</div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Buy Section */}
        <section>
          <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-6">
            <ShoppingCart size={14} /> Available Stock
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {TRADER_INVENTORY.map(item => (
              <div key={item.id} className="bg-zinc-900/50 p-4 border border-zinc-800 flex justify-between items-center hover:border-zinc-700 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{item.icon}</span>
                  <div>
                    <div className="text-sm font-bold">{item.name}</div>
                    <div className="text-[10px] text-zinc-500">{item.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-xs font-bold text-emerald-400 font-mono">₽{item.price}</div>
                    <div className="text-[10px] text-zinc-600 font-mono">{item.stock} IN STOCK</div>
                  </div>
                  <button 
                    onClick={() => buyItem(item, item.price)}
                    disabled={state.player.currency < item.price}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    BUY
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sell Section */}
        <section>
          <h2 className="flex items-center gap-2 text-zinc-400 text-[10px] font-mono uppercase tracking-widest mb-6">
            <TrendingUp size={14} /> Sell from Stash
          </h2>
          <div className="grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            {state.stash.length === 0 ? (
              <div className="h-32 border-2 border-dashed border-zinc-800 flex items-center justify-center text-zinc-700 italic text-sm">
                Your stash is empty
              </div>
            ) : (
              state.stash.map(item => (
                <div key={item.id} className="bg-zinc-900/50 p-4 border border-zinc-800 flex justify-between items-center hover:border-zinc-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{item.icon}</span>
                    <div>
                      <div className="text-sm font-bold">{item.name}</div>
                      <div className="text-[10px] text-zinc-500">Value: ₽{Math.floor(item.value * 0.6)}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => sellItem(item.id, Math.floor(item.value * 0.6))}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    SELL
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
