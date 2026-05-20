'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon, Sparkles, Coffee, Flame } from 'lucide-react';

export const DayRing: React.FC = () => {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) {
    return (
      <div className="h-[260px] w-full flex items-center justify-center bg-zinc-900/30 border border-zinc-800/80 rounded-3xl backdrop-blur-md animate-pulse">
        <span className="text-zinc-500 text-xs tracking-wider">CALIBRATING SUN CYCLE...</span>
      </div>
    );
  }

  // Active boundaries: 8 AM (wake) to 12 AM (midnight) = 16 hours
  const startHour = 8;
  const endHour = 24;
  const totalHours = endHour - startHour;

  const currentHour = time.getHours() + time.getMinutes() / 60 + time.getSeconds() / 3600;
  
  let percent = 0;
  if (currentHour >= startHour && currentHour < endHour) {
    percent = ((currentHour - startHour) / totalHours) * 100;
  } else if (currentHour >= endHour) {
    percent = 100;
  } else {
    percent = 0; // Sleep phase (12 AM - 8 AM)
  }

  // Circle path mathematics
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  // Active Phase Heuristic
  let phaseName = 'Offline (Sleep Mode)';
  let phaseIcon = <Moon className="w-5 h-5 text-indigo-400" />;
  let phaseColor = 'text-indigo-400';
  let phaseDesc = 'Rest and recover for maximum hormone replenishment.';

  if (currentHour >= 8 && currentHour < 12) {
    phaseName = 'Morning Activation';
    phaseIcon = <Coffee className="w-5 h-5 text-[#F2C063]" />;
    phaseColor = 'text-[#F2C063]';
    phaseDesc = 'Cortisol peak. Fasted deep work and hydration focus.';
  } else if (currentHour >= 12 && currentHour < 17) {
    phaseName = 'Midday Peak';
    phaseIcon = <Flame className="w-5 h-5 text-[#E07658]" />;
    phaseColor = 'text-[#E07658]';
    phaseDesc = 'Body temperature peak. Ideal window for heavy lift volume.';
  } else if (currentHour >= 17 && currentHour < 21) {
    phaseName = 'Evening Focus';
    phaseIcon = <Sparkles className="w-5 h-5 text-[#1D9E75]" />;
    phaseColor = 'text-[#1D9E75]';
    phaseDesc = 'Wind down workflow. Prep next day logs, clear stack.';
  } else if (currentHour >= 21 && currentHour < 24) {
    phaseName = 'Melatonin Sync';
    phaseIcon = <Moon className="w-5 h-5 text-indigo-400 animate-pulse" />;
    phaseColor = 'text-indigo-400';
    phaseDesc = 'Screens off, blue light filters, magnesium ingestion.';
  }

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  };

  return (
    <div className="relative overflow-hidden p-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
      {/* Dynamic Background Radial Glow to wow user */}
      <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-orange-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-zinc-500/5 blur-3xl pointer-events-none" />

      {/* SVG Day Ring Clock */}
      <div className="relative w-48 h-48 flex items-center justify-center shrink-0">
        <svg className="w-full h-full transform -rotate-90">
          {/* Base track */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            className="stroke-zinc-800/60 fill-none"
            strokeWidth="8"
          />
          {/* Active progress */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            className="stroke-gradient fill-none transition-all duration-1000 ease-out"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              stroke: 'url(#ringGradient)',
              filter: 'drop-shadow(0 0 6px rgba(242, 192, 99, 0.4))'
            }}
          />
          <defs>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2C063" />
              <stop offset="50%" stopColor="#E07658" />
              <stop offset="100%" stopColor="#1D9E75" />
            </linearGradient>
          </defs>
        </svg>

        {/* Internal digital timer */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-[26px] font-extrabold tracking-tight font-title text-white select-all">
            {formatTime(time)}
          </span>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-1">
            {percent.toFixed(0)}% ELAPSED
          </span>
          <div className="mt-2.5 flex items-center gap-1 px-2.5 py-0.5 border border-zinc-800 rounded-full bg-zinc-900/60 text-[9px] font-bold text-zinc-400 tracking-wider">
            <span>8:00</span>
            <span className="text-zinc-600">→</span>
            <span>24:00</span>
          </div>
        </div>
      </div>

      {/* Phase Info & Context Indicators */}
      <div className="flex-1 flex flex-col justify-center items-center md:items-start text-center md:text-left">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">
          {formatDate(time)}
        </span>
        <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
          <span className="p-1.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
            {phaseIcon}
          </span>
          <h2 className={`text-xl font-extrabold font-title tracking-tight ${phaseColor}`}>
            {phaseName}
          </h2>
        </div>
        <p className="text-zinc-400 text-xs md:text-sm leading-relaxed max-w-md font-sans">
          {phaseDesc}
        </p>

        {/* Phase progress visual bar */}
        <div className="w-full max-w-sm mt-4 bg-zinc-950/80 border border-zinc-900 rounded-full h-2 overflow-hidden flex">
          <div 
            className="bg-gradient-to-r from-[#F2C063] via-[#E07658] to-[#1D9E75] h-full transition-all duration-1000 ease-out" 
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="w-full max-w-sm flex justify-between text-[9px] font-bold text-zinc-500 mt-1.5 px-0.5 tracking-wider">
          <span>WAKE UP</span>
          <span>MIDDAY SPLIT</span>
          <span>SLEEP LIMIT</span>
        </div>
      </div>
    </div>
  );
};
