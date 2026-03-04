import { useState } from 'react';
import { Bunker } from './components/Bunker';
import { Raid } from './components/Raid';
import { Trader } from './components/Trader';
import { GameView } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [view, setView] = useState<GameView>('BUNKER');

  const handleStartRaid = () => {
    setView('LOADING');
    setTimeout(() => setView('RAID'), 1500);
  };

  const handleExtract = () => {
    setView('LOADING');
    setTimeout(() => setView('BUNKER'), 1500);
  };

  const handleDeath = () => {
    alert('MIA: You failed to extract and lost your equipment.');
    setView('LOADING');
    setTimeout(() => setView('BUNKER'), 1500);
  };

  return (
    <div className="w-full h-screen overflow-hidden select-none">
      <AnimatePresence mode="wait">
        {view === 'BUNKER' && (
          <motion.div
            key="bunker"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <Bunker onStartRaid={handleStartRaid} onGoTrader={() => setView('TRADER')} />
          </motion.div>
        )}

        {view === 'TRADER' && (
          <motion.div
            key="trader"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="w-full h-full"
          >
            <Trader onBack={() => setView('BUNKER')} />
          </motion.div>
        )}

        {view === 'RAID' && (
          <motion.div
            key="raid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <Raid onExtract={handleExtract} onDeath={handleDeath} />
          </motion.div>
        )}

        {view === 'LOADING' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center"
          >
            <div className="relative">
              <div className="w-24 h-24 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-emerald-500 font-black italic">
                D
              </div>
            </div>
            <h2 className="mt-8 text-zinc-500 font-mono text-xs uppercase tracking-[0.3em] animate-pulse">
              Synchronizing with Sector...
            </h2>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}
