'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ListTodo, Dumbbell, Pill, Droplet, Activity, Cloud, CloudOff, Plus } from 'lucide-react';

export const Topbar: React.FC = () => {
  const pathname = usePathname() || '/';
  const {
    goals,
    activeDateKey,
    calendarDateKey,
    stackItems,
    stackTaken,
    waterState,
    addWaterDrink,
    syncStatus,
    integrationsState
  } = useApp();

  const [flash, setFlash] = useState(false);

  // 1. Calculate Goals count
  const todayGoals = goals[activeDateKey] || [];
  const totalGoals = todayGoals.length;
  const doneGoals = todayGoals.filter(g => g.done).length;

  // 2. Calculate Supplement Stack count
  const totalStack = stackItems.length;
  const doneStack = stackItems.filter(i => stackTaken[activeDateKey]?.[i.id]).length;

  // 3. Calculate Water Count & Target
  const loggedWater = waterState.logs[calendarDateKey] || 0;
  
  // Calculate target based on profile + activity
  const p = waterState.profile || { weightKg: 75, sex: 'm', age: 25, activityHrsPerWeek: 5 };
  const base = p.weightKg * 35;
  const exercise = (p.activityHrsPerWeek / 7) * 500;
  const caffeineAdjust = Math.max(0, (waterState.caffeineMgPerDay || 0) - 200) * 1.5;
  let sexAdjust = 0;
  if (p.sex === 'm') sexAdjust += 200;
  if (p.age >= 50) sexAdjust += 100;
  
  // Substance variables addition
  const activeSubstanceIds = waterState.substances?.map(s => s.id) || [];
  let substancesMl = 0;
  activeSubstanceIds.forEach(id => {
    const presetExtraMl: { [k: string]: number } = {
      'sub_creatine': 500,
      'sub_stimulant': 250,
      'sub_salt': 200,
      'sub_alcohol': 350
    };
    substancesMl += presetExtraMl[id] || 0;
  });

  // Integration sync offsets
  let integrationsMl = 0;
  if (integrationsState) {
    if (integrationsState.strava?.connected) {
      integrationsMl += integrationsState.strava.activities.reduce((s, a) => s + a.calories, 0) * 0.5;
    }
    if (integrationsState.garmin?.connected) {
      integrationsMl += Math.round((integrationsState.garmin.steps / 1000) * 100);
    }
    if (integrationsState.zepp?.connected) {
      integrationsMl += Math.round((integrationsState.zepp.steps / 1000) * 100);
    }
    if (integrationsState.appleHealth?.connected) {
      integrationsMl += Math.round((integrationsState.appleHealth.xmlParsedCount / 1000) * 100);
    }
  }

  const totalMl = base + exercise + caffeineAdjust + sexAdjust + substancesMl + integrationsMl;
  let unitVol = 500; // default bottle
  if (waterState.unit === 'glass') unitVol = waterState.glassMl || 250;
  else if (waterState.unit === 'oz') unitVol = 30;
  else if (waterState.unit === 'ml') unitVol = 1;
  const targetWater = Math.max(1, Math.ceil(totalMl / unitVol));

  // Quick log water
  const handleQuickAddWater = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addWaterDrink(calendarDateKey, 1);
    setFlash(true);
    setTimeout(() => setFlash(false), 220);
  };

  const getPillStatus = (done: number, total: number) => {
    if (total === 0) return 'idle';
    if (done >= total) return 'good';
    if (done >= total * 0.5) return 'warn';
    const hours = new Date().getHours();
    if (hours >= 18 && done < total * 0.5) return 'miss';
    return 'warn';
  };

  const getStatusClass = (status: string) => {
    if (status === 'good') return 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400';
    if (status === 'warn') return 'border-amber-500/30 bg-amber-500/5 text-amber-400';
    if (status === 'miss') return 'border-rose-500/30 bg-rose-500/5 text-rose-400 animate-pulse-fast';
    return 'border-zinc-800 bg-zinc-900/40 text-zinc-400';
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0a0a0b] border-b border-zinc-800/80 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3 select-none">
      {/* Brand & Sync Indicator */}
      <div className="flex items-center gap-2">
        <Link href="/" className="font-extrabold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent text-sm md:text-base pr-1">
          PRIMEBOARD
        </Link>
        <span className="hidden sm:inline">
          {syncStatus === 'connected' && <span title="Connected &amp; Synced"><Cloud className="w-3.5 h-3.5 text-zinc-500" /></span>}
          {syncStatus === 'syncing' && <span title="Syncing..."><Cloud className="w-3.5 h-3.5 text-amber-400 animate-pulse" /></span>}
          {syncStatus === 'offline' && <span title="Offline Mode"><CloudOff className="w-3.5 h-3.5 text-rose-500" /></span>}
        </span>
      </div>

      {/* Navigation Pills */}
      <nav className="flex items-center gap-1.5 md:gap-3 flex-1 justify-end max-w-4xl">
        {/* Goals */}
        <Link 
          href="/" 
          className={`flex items-center gap-1.5 px-2 md:px-3 py-1.5 border rounded-xl transition-all duration-150 hover:bg-zinc-800/30 ${
            pathname === '/' 
              ? 'border-[#F2C063]/30 bg-[#F2C063]/5 text-[#F2C063]' 
              : getStatusClass(getPillStatus(doneGoals, totalGoals))
          }`}
        >
          <ListTodo className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden md:inline">Goals</span>
          <span className="font-mono text-xs font-bold leading-none">{doneGoals}/{totalGoals}</span>
        </Link>

        {/* Gym */}
        <Link 
          href="/gym" 
          className={`flex items-center gap-1.5 px-2 md:px-3 py-1.5 border rounded-xl transition-all duration-150 hover:bg-zinc-800/30 ${
            pathname === '/gym' 
              ? 'border-[#E07658]/30 bg-[#E07658]/5 text-[#E07658]' 
              : 'border-zinc-800 bg-zinc-900/40 text-zinc-400'
          }`}
        >
          <Dumbbell className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden md:inline">Gym</span>
        </Link>

        {/* Stack */}
        <Link 
          href="/supplements" 
          className={`flex items-center gap-1.5 px-2 md:px-3 py-1.5 border rounded-xl transition-all duration-150 hover:bg-zinc-800/30 ${
            pathname === '/supplements' 
              ? 'border-[#1D9E75]/30 bg-[#1D9E75]/5 text-[#1D9E75]' 
              : getStatusClass(getPillStatus(doneStack, totalStack))
          }`}
        >
          <Pill className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden md:inline">Stack</span>
          <span className="font-mono text-xs font-bold leading-none">{doneStack}/{totalStack}</span>
        </Link>

        {/* Water */}
        <div className="flex items-stretch">
          <Link 
            href="/water" 
            className={`flex items-center gap-1.5 px-2 md:px-3 py-1.5 border border-r-0 rounded-l-xl transition-all duration-150 hover:bg-sky-500/10 ${
              pathname === '/water' 
                ? 'border-sky-500/30 bg-sky-500/5 text-sky-400' 
                : getStatusClass(getPillStatus(loggedWater, targetWater))
            }`}
          >
            <Droplet className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase hidden md:inline">Water</span>
            <span className="font-mono text-xs font-bold leading-none">{loggedWater}/{targetWater}</span>
          </Link>
          <button 
            onClick={handleQuickAddWater}
            className={`px-2 border border-sky-500/20 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 font-bold text-sm rounded-r-xl transition-all duration-150 ${
              flash ? 'bg-sky-500/40 scale-95' : ''
            }`}
            title="Drink 1 unit"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Integrations */}
        <Link 
          href="/integrations" 
          className={`flex items-center gap-1.5 px-2 md:px-3 py-1.5 border rounded-xl transition-all duration-150 hover:bg-zinc-800/30 ${
            pathname === '/integrations' 
              ? 'border-purple-500/30 bg-purple-500/5 text-purple-400' 
              : 'border-zinc-800 bg-zinc-900/40 text-zinc-400'
          }`}
          title="Integrations Hub"
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold tracking-wider uppercase hidden md:inline">Sync</span>
        </Link>
      </nav>
    </header>
  );
};
