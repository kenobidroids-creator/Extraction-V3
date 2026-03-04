
import React, { useState, useEffect } from 'react';

interface JoystickProps {
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
  label?: string;
}

export const Joystick: React.FC<JoystickProps> = ({ onMove, onEnd, label }) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
  };

  const handleMove = (e: any) => {
    if (!isDragging) return;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let dx = clientX - centerX;
    let dy = clientY - centerY;
    
    const dist = Math.sqrt(dx*dx + dy*dy);
    const maxDist = 40;
    
    if (dist > maxDist) {
      dx = (dx / dist) * maxDist;
      dy = (dy / dist) * maxDist;
    }
    
    setPos({ x: dx, y: dy });
    onMove(dx / maxDist, dy / maxDist);
  };

  const handleEnd = () => {
    setIsDragging(false);
    setPos({ x: 0, y: 0 });
    onEnd();
  };

  return (
    <div 
      className="relative w-24 h-24 bg-zinc-900/50 border-2 border-zinc-800 rounded-full flex items-center justify-center touch-none select-none"
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    >
      <div className="absolute -top-6 text-[8px] font-mono text-zinc-500 uppercase tracking-widest">{label}</div>
      <div 
        className="w-10 h-10 bg-emerald-500 border-2 border-emerald-400 rounded-full shadow-lg shadow-emerald-900/40 transition-transform duration-75"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      />
    </div>
  );
};
