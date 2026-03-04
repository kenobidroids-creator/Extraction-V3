
import React, { useEffect, useRef, useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import { generateRaidMap } from '../utils/procGen';
import { GRID_SIZE, ITEMS } from '../constants';
import { RaidMap } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Zap, Crosshair, MapPin, Package, LogOut } from 'lucide-react';
import { Joystick } from './Joystick';
import { InventoryGrid } from './Inventory';

interface RaidProps {
  onExtract: () => void;
  onDeath: () => void;
}

export const Raid: React.FC<RaidProps> = ({ onExtract, onDeath }) => {
  const { state, updatePlayer, addMissionProgress, takeItem } = useGameState();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [map, setMap] = useState<RaidMap | null>(null);
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 5 });
  const [playerRotation, setPlayerRotation] = useState(0);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [raidTime, setRaidTime] = useState(600);
  const [bullets, setBullets] = useState<{x: number, y: number, vx: number, vy: number, owner: 'player' | 'enemy'}[]>([]);
  const [enemies, setEnemies] = useState<any[]>([]);
  const [lootContainers, setLootContainers] = useState<any[]>([]);
  const [activeLoot, setActiveLoot] = useState<any | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Smooth movement state
  const keysPressed = useRef<Record<string, boolean>>({});
  const [extractTimer, setExtractTimer] = useState<number | null>(null);

  useEffect(() => {
    setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
  }, []);

  useEffect(() => {
    const newMap = generateRaidMap(50, 50);
    setMap(newMap);
    
    // Spawn away from extraction points
    let spawnX = 25, spawnY = 25;
    setPlayerPos({ x: spawnX, y: spawnY });

    setEnemies(newMap.enemies.map((e, i) => ({ 
      ...e, 
      id: `e${i}`, 
      health: e.aiType === 'guard' ? 200 : 100,
      maxHealth: e.aiType === 'guard' ? 200 : 100,
      aiState: 'patrol',
      currentPatrolIdx: 0,
      ammoCount: 30,
      reloadTimer: 0,
      lastShotTime: 0
    })));
    
    setLootContainers(newMap.lootContainers.map((l, i) => ({ 
      ...l, 
      id: `l${i}`, 
      isOpened: false 
    })));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setRaidTime(prev => {
        if (prev <= 0) {
          onDeath();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onDeath]);

  // Main Game Loop (60 FPS)
  useEffect(() => {
    const gameLoop = setInterval(() => {
      if (isInventoryOpen || activeLoot) return;

      // 1. Smooth Movement
      let dx = 0, dy = 0;
      const speed = 0.12;
      if (keysPressed.current['w']) dy -= speed;
      if (keysPressed.current['s']) dy += speed;
      if (keysPressed.current['a']) dx -= speed;
      if (keysPressed.current['d']) dx += speed;

      if (dx !== 0 || dy !== 0) {
        // Normalize diagonal speed
        if (dx !== 0 && dy !== 0) {
          const norm = Math.sqrt(2) / 2;
          dx *= norm;
          dy *= norm;
        }

        setPlayerPos(prev => {
          const nextX = prev.x + dx;
          const nextY = prev.y + dy;
          if (map && map.tiles[Math.floor(nextY)]?.[Math.floor(nextX)]?.isWalkable) {
            return { x: nextX, y: nextY };
          }
          return prev;
        });
      }

      // 2. Extraction Logic
      if (map) {
        const onExtraction = map.extractionPoints.some(ep => 
          Math.floor(playerPos.x) === ep.x && Math.floor(playerPos.y) === ep.y
        );
        if (onExtraction) {
          if (extractTimer === null) setExtractTimer(5);
          else if (extractTimer <= 0) {
            addMissionProgress('Extract');
            onExtract();
          } else {
            // We use a separate effect for the countdown or just decrement here
          }
        } else {
          setExtractTimer(null);
        }
      }

      // 3. Bullets
      setBullets(prev => prev.map(b => ({
        ...b,
        x: b.x + b.vx,
        y: b.y + b.vy
      })).filter(b => {
        const tx = Math.floor(b.x);
        const ty = Math.floor(b.y);
        if (!map || tx < 0 || tx >= map.width || ty < 0 || ty >= map.height) return false;
        
        // Player hit check
        if (b.owner === 'enemy') {
          const dist = Math.sqrt(Math.pow(b.x - playerPos.x, 2) + Math.pow(b.y - playerPos.y, 2));
          if (dist < 0.4) {
            updatePlayer({ health: state.player.health - 10 });
            if (state.player.health <= 10) onDeath();
            return false;
          }
        }

        return map.tiles[ty][tx].isWalkable;
      }));

      // 4. Advanced AI
      setEnemies(prevEnemies => prevEnemies.map(enemy => {
        if (!enemy) return null;
        const distToPlayer = Math.sqrt(Math.pow(playerPos.x - enemy.x, 2) + Math.pow(playerPos.y - enemy.y, 2));
        
        let nextEnemy = { ...enemy };

        // Detection (Visual + Sound)
        const canSee = distToPlayer < 10; // Simple LOS
        const canHear = distToPlayer < 5; // React to movement/shooting
        
        if (canSee || canHear) {
          nextEnemy.aiState = 'combat';
          nextEnemy.lastKnownPlayerPos = { x: playerPos.x, y: playerPos.y };
        }

        if (nextEnemy.aiState === 'combat') {
          // Combat Behavior
          if (nextEnemy.reloadTimer > 0) {
            nextEnemy.reloadTimer -= 1;
            if (nextEnemy.reloadTimer <= 0) nextEnemy.ammoCount = 30;
          } else if (nextEnemy.ammoCount <= 0) {
            nextEnemy.reloadTimer = 100; // Reload time
          } else if (distToPlayer < 12) {
            // Shooting
            const now = Date.now();
            if (now - nextEnemy.lastShotTime > (nextEnemy.aiType === 'guard' ? 400 : 800)) {
              const angle = Math.atan2(playerPos.y - enemy.y, playerPos.x - enemy.x);
              setBullets(b => [...b, { 
                x: enemy.x, y: enemy.y, 
                vx: Math.cos(angle) * 0.25, 
                vy: Math.sin(angle) * 0.25,
                owner: 'enemy'
              }]);
              nextEnemy.lastShotTime = now;
              nextEnemy.ammoCount -= 1;
            }
          }

          // Move towards player or seek cover
          if (distToPlayer > 4) {
            const angle = Math.atan2(playerPos.y - enemy.y, playerPos.x - enemy.x);
            nextEnemy.x += Math.cos(angle) * 0.04;
            nextEnemy.y += Math.sin(angle) * 0.04;
          }
        } else {
          // Patrol Behavior
          const target = nextEnemy.patrolPoints[nextEnemy.currentPatrolIdx];
          const distToTarget = Math.sqrt(Math.pow(target.x - enemy.x, 2) + Math.pow(target.y - enemy.y, 2));
          if (distToTarget < 0.5) {
            nextEnemy.currentPatrolIdx = (nextEnemy.currentPatrolIdx + 1) % nextEnemy.patrolPoints.length;
          } else {
            const angle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
            nextEnemy.x += Math.cos(angle) * 0.02;
            nextEnemy.y += Math.sin(angle) * 0.02;
          }
        }

        return nextEnemy;
      }).filter(Boolean));

      // 5. Bullet-Enemy Collision
      setBullets(prevBullets => {
        let hitEnemyId: string | null = null;
        const remainingBullets = prevBullets.filter(b => {
          if (b.owner === 'enemy') return true;
          const hit = enemies.find(e => {
            const dist = Math.sqrt(Math.pow(b.x - e.x, 2) + Math.pow(b.y - e.y, 2));
            return dist < 0.5;
          });
          if (hit) {
            hitEnemyId = hit.id;
            return false;
          }
          return true;
        });

        if (hitEnemyId) {
          setEnemies(prevEnemies => prevEnemies.map(e => {
            if (e.id === hitEnemyId) {
              const newHealth = e.health - 34;
              if (newHealth <= 0) {
                addMissionProgress('Kills', 1);
                return null;
              }
              return { ...e, health: newHealth };
            }
            return e;
          }).filter(Boolean));
        }
        return remainingBullets;
      });

    }, 16);

    // Extraction countdown
    const extInterval = setInterval(() => {
      setExtractTimer(prev => (prev !== null && prev > 0) ? prev - 1 : prev);
    }, 1000);

    return () => {
      clearInterval(gameLoop);
      clearInterval(extInterval);
    };
  }, [isInventoryOpen, activeLoot, map, playerPos, enemies, state.player.health, extractTimer]);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      
      if (e.key === 'Tab') {
        e.preventDefault();
        setIsInventoryOpen(true);
      }
      
      if (e.key === 'f') {
        const nearLoot = lootContainers.find(l => {
          const dist = Math.sqrt(Math.pow(playerPos.x - l.x, 2) + Math.pow(playerPos.y - l.y, 2));
          return dist < 1.5;
        });
        if (nearLoot) {
          setActiveLoot(nearLoot);
          setLootContainers(prev => prev.map(l => l.id === nearLoot.id ? { ...l, isOpened: true } : l));
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isMobile) return;
      const dx = e.clientX - window.innerWidth / 2;
      const dy = e.clientY - window.innerHeight / 2;
      setPlayerRotation(Math.atan2(dy, dx));
    };

    const handleMouseDown = () => {
      if (isInventoryOpen || activeLoot) return;
      const vx = Math.cos(playerRotation) * 0.4;
      const vy = Math.sin(playerRotation) * 0.4;
      setBullets(prev => [...prev, { x: playerPos.x, y: playerPos.y, vx, vy, owner: 'player' }]);
    };

    const handleShoot = () => {
      if (isInventoryOpen || activeLoot) return;
      const vx = Math.cos(playerRotation) * 0.4;
      const vy = Math.sin(playerRotation) * 0.4;
      setBullets(prev => [...prev, { x: playerPos.x, y: playerPos.y, vx, vy, owner: 'player' }]);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleShoot);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleShoot);
    };
  }, [playerRotation, isInventoryOpen, activeLoot, lootContainers, playerPos, isMobile]);

  // Rendering
  useEffect(() => {
    if (!map || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const offsetX = canvas.width / 2 - playerPos.x * GRID_SIZE;
      const offsetY = canvas.height / 2 - playerPos.y * GRID_SIZE;

      // Draw Tiles
      for (let y = 0; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
          const tile = map.tiles[y][x];
          ctx.fillStyle = tile.type === 'grass' ? '#14532d' : 
                         tile.type === 'wall' ? '#27272a' : 
                         tile.type === 'floor' ? '#3f3f46' : '#18181b';
          ctx.fillRect(x * GRID_SIZE + offsetX, y * GRID_SIZE + offsetY, GRID_SIZE, GRID_SIZE);
        }
      }

      // Draw Loot
      lootContainers.forEach(loot => {
        ctx.fillStyle = loot.isOpened ? '#71717a' : loot.rarity === 'legendary' ? '#f59e0b' : loot.rarity === 'rare' ? '#3b82f6' : '#fbbf24';
        ctx.fillRect(loot.x * GRID_SIZE + offsetX + 4, loot.y * GRID_SIZE + offsetY + 4, 24, 24);
        if (!loot.isOpened) {
          ctx.strokeStyle = '#ffffff';
          ctx.strokeRect(loot.x * GRID_SIZE + offsetX + 4, loot.y * GRID_SIZE + offsetY + 4, 24, 24);
        }
      });

      // Draw Enemies
      enemies.forEach(enemy => {
        ctx.fillStyle = enemy.aiType === 'guard' ? '#991b1b' : '#ef4444';
        ctx.beginPath();
        ctx.arc(enemy.x * GRID_SIZE + offsetX + 16, enemy.y * GRID_SIZE + offsetY + 16, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Health Bar
        ctx.fillStyle = '#18181b';
        ctx.fillRect(enemy.x * GRID_SIZE + offsetX, enemy.y * GRID_SIZE + offsetY - 10, 32, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(enemy.x * GRID_SIZE + offsetX, enemy.y * GRID_SIZE + offsetY - 10, (enemy.health / enemy.maxHealth) * 32, 4);
        
        // AI State indicator
        if (enemy.aiState === 'combat') {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '10px monospace';
          ctx.fillText('!', enemy.x * GRID_SIZE + offsetX + 14, enemy.y * GRID_SIZE + offsetY - 15);
        }
      });

      // Draw Bullets
      bullets.forEach(b => {
        ctx.fillStyle = b.owner === 'player' ? '#fde047' : '#fb7185';
        ctx.beginPath();
        ctx.arc(b.x * GRID_SIZE + offsetX, b.y * GRID_SIZE + offsetY, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Extraction Points
      map.extractionPoints.forEach(ep => {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.strokeRect(ep.x * GRID_SIZE + offsetX, ep.y * GRID_SIZE + offsetY, GRID_SIZE, GRID_SIZE);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
        ctx.fillRect(ep.x * GRID_SIZE + offsetX, ep.y * GRID_SIZE + offsetY, GRID_SIZE, GRID_SIZE);
      });

      // Draw Player
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(playerRotation);
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#52525b';
      ctx.fillRect(10, -4, 20, 8);
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [map, playerPos, playerRotation, bullets, enemies, lootContainers]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden cursor-crosshair">
      <canvas 
        ref={canvasRef} 
        width={window.innerWidth} 
        height={window.innerHeight}
        className="block"
      />

      {isMobile && (
        <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end pointer-events-none">
          <div className="pointer-events-auto">
            <Joystick 
              label="Movement"
              onMove={(x, y) => {
                setPlayerPos(prev => ({ x: prev.x + x * 0.1, y: prev.y + y * 0.1 }));
              }}
              onEnd={() => {}}
            />
          </div>
          <div className="flex flex-col gap-4 items-center">
            <button 
              className="w-16 h-16 bg-zinc-900/80 border-2 border-zinc-800 rounded-full flex items-center justify-center pointer-events-auto active:scale-95"
              onClick={() => setIsInventoryOpen(true)}
            >
              <Package size={24} className="text-zinc-400" />
            </button>
            <button 
              className="w-24 h-24 bg-rose-600/80 border-4 border-rose-500 rounded-full flex items-center justify-center pointer-events-auto active:scale-90 shadow-xl shadow-rose-900/40"
              onClick={() => {
                const vx = Math.cos(playerRotation) * 0.4;
                const vy = Math.sin(playerRotation) * 0.4;
                setBullets(prev => [...prev, { x: playerPos.x, y: playerPos.y, vx, vy, owner: 'player' }]);
              }}
            >
              <Crosshair size={32} className="text-white" />
            </button>
          </div>
        </div>
      )}

      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 p-2 rounded-lg flex items-center gap-3">
              <Heart className="text-rose-500" size={20} />
              <div className="w-48 bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full" style={{ width: `${state.player.health}%` }} />
              </div>
            </div>
            <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 p-2 rounded-lg flex items-center gap-3">
              <Zap className="text-amber-500" size={20} />
              <div className="w-32 bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full" style={{ width: `${state.player.energy}%` }} />
              </div>
            </div>
          </div>
          
          <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 p-3 rounded-lg inline-flex items-center gap-3 font-mono text-sm">
            <Crosshair size={16} className="text-zinc-400" />
            <span className="text-zinc-100">{state.equipped.primary?.name || 'NO WEAPON'}</span>
            <span className="text-zinc-500">|</span>
            <span className="text-emerald-400">30 / 90</span>
          </div>
        </div>

        <div className="text-right space-y-2">
          <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 px-4 py-2 rounded-lg inline-block font-mono text-2xl font-bold text-rose-500">
            {formatTime(raidTime)}
          </div>
          <div className="text-zinc-500 text-[10px] uppercase tracking-widest font-mono">Time until MIA</div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 pointer-events-none">
        <div className="bg-zinc-900/80 backdrop-blur border border-zinc-800 p-3 rounded-lg flex items-center gap-3 font-mono text-xs">
          <MapPin size={14} className="text-emerald-500" />
          <span className="text-zinc-400 uppercase tracking-widest">Customs - Storage Area</span>
        </div>
      </div>

      <AnimatePresence>
        {(isInventoryOpen || activeLoot) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-8"
          >
            <div className="bg-zinc-900 border-2 border-zinc-800 rounded-none p-8 max-w-5xl w-full shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black italic tracking-tighter flex items-center gap-3 pixel-text text-sm">
                  {activeLoot ? 'SEARCHING CONTAINER' : 'TACTICAL OVERLAY'}
                </h2>
                <button 
                  onClick={() => { setIsInventoryOpen(false); setActiveLoot(null); }}
                  className="text-zinc-500 hover:text-white transition-colors font-mono text-xs"
                >
                  [ESC] CLOSE
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <h3 className="text-zinc-500 text-[10px] uppercase tracking-widest font-mono mb-4">Your Equipment</h3>
                  <div className="flex gap-4">
                    <div className="w-24 h-24 bg-zinc-950 border-2 border-zinc-800 rounded flex items-center justify-center text-zinc-800">RIG</div>
                    <div className="w-24 h-24 bg-zinc-950 border-2 border-zinc-800 rounded flex items-center justify-center text-zinc-800">BP</div>
                  </div>
                  <InventoryGrid 
                    width={4} 
                    height={4} 
                    items={state.backpackContents} 
                    title="Backpack"
                  />
                </div>
                
                <div className="space-y-8">
                   <h3 className="text-zinc-500 text-[10px] uppercase tracking-widest font-mono mb-4">
                     {activeLoot ? 'Container Contents' : 'Ground Items'}
                   </h3>
                   {activeLoot ? (
                     <div className="space-y-4">
                       <InventoryGrid 
                          width={4} 
                          height={4} 
                          items={activeLoot.items} 
                          onItemClick={(item) => {
                            takeItem(item, activeLoot.id);
                            setActiveLoot((prev: any) => ({
                              ...prev,
                              items: prev.items.filter((i: any) => i.id !== item.id)
                            }));
                          }}
                          title="Search Results"
                        />
                        <p className="text-[10px] text-zinc-500 font-mono italic">Click item to take into backpack</p>
                     </div>
                   ) : (
                     <div className="h-64 border-2 border-dashed border-zinc-800 rounded-none flex items-center justify-center text-zinc-700 font-mono text-xs italic">
                        No containers nearby. Press [F] to search.
                      </div>
                   )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none">
        {extractTimer !== null && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-600 text-white px-8 py-3 rounded-none border-b-4 border-emerald-800 font-bold italic tracking-widest shadow-lg shadow-emerald-900/40 flex flex-col items-center"
          >
            <div className="text-[10px] uppercase tracking-[0.2em] mb-1">Extracting in</div>
            <div className="text-3xl font-black">{extractTimer}s</div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
