'use client';

import React, { useState, useEffect } from 'react';
import { useApp, Exercise } from '@/context/AppContext';
import { 
  Dumbbell, 
  Sparkles, 
  Plus, 
  Trash2, 
  TrendingUp, 
  Award,
  Filter,
  Check,
  Sliders,
  Sparkle
} from 'lucide-react';

const DEFAULT_EXERCISES = [
  // Push
  { name: 'Flat Barbell Bench Press', gym: 'comm', day: 'push', bw: false, startWeight: 60, repMin: 5, repMax: 8, step: 2.5, category: 'free' },
  { name: 'Incline Dumbbell Press', gym: 'both', day: 'push', bw: false, startWeight: 22, repMin: 8, repMax: 12, step: 2, category: 'free' },
  { name: 'Overhead Press (OHP)', gym: 'comm', day: 'push', bw: false, startWeight: 40, repMin: 5, repMax: 8, step: 2.5, category: 'free' },
  { name: 'Triceps Cable Pushdown', gym: 'both', day: 'push', bw: false, startWeight: 20, repMin: 10, repMax: 12, step: 2.5, category: 'cable' },
  { name: 'Lateral Dumbbell Raise', gym: 'both', day: 'push', bw: false, startWeight: 8, repMin: 12, repMax: 15, step: 1, category: 'free' },
  // Pull
  { name: 'Barbell Rows', gym: 'comm', day: 'pull', bw: false, startWeight: 50, repMin: 6, repMax: 10, step: 2.5, category: 'free' },
  { name: 'Lat Pulldown (Cable)', gym: 'comm', day: 'pull', bw: false, startWeight: 45, repMin: 8, repMax: 12, step: 5, category: 'cable' },
  { name: 'Weighted Pull-ups', gym: 'both', day: 'pull', bw: true, startWeight: 0, repMin: 6, repMax: 10, step: 2.5, category: 'bodyweight' },
  { name: 'Dumbbell Bicep Curl', gym: 'both', day: 'pull', bw: false, startWeight: 12, repMin: 8, repMax: 12, step: 2, category: 'free' },
  { name: 'Cable Face Pulls', gym: 'both', day: 'pull', bw: false, startWeight: 15, repMin: 12, repMax: 15, step: 2.5, category: 'cable' },
  // Legs
  { name: 'Barbell Back Squat', gym: 'comm', day: 'legs', bw: false, startWeight: 80, repMin: 5, repMax: 8, step: 5, category: 'free' },
  { name: 'Romanian Deadlift (RDL)', gym: 'comm', day: 'legs', bw: false, startWeight: 70, repMin: 8, repMax: 10, step: 5, category: 'free' },
  { name: 'Leg Press (Machine)', gym: 'comm', day: 'legs', bw: false, startWeight: 120, repMin: 8, repMax: 12, step: 10, category: 'machine' },
  { name: 'Lying Leg Curl (Machine)', gym: 'comm', day: 'legs', bw: false, startWeight: 40, repMin: 10, repMax: 12, step: 5, category: 'machine' },
  { name: 'Standing Calf Raise', gym: 'both', day: 'legs', bw: false, startWeight: 30, repMin: 12, repMax: 15, step: 5, category: 'machine' }
];

export default function GymCoachPage() {
  const {
    isLoaded,
    gymState,
    gymDoneDays,
    logGymSet,
    deleteGymLog,
    addGymExercise,
    deleteGymExercise,
    markGymWorkoutDone,
    updateGymState,
    calendarDateKey
  } = useApp();

  const [activeTab, setActiveTab] = useState<'workout' | 'exercises'>('workout');
  const [filterSplit, setFilterSplit] = useState<string>('today'); // today, push, pull, legs, all
  const [filterGymType, setFilterGymType] = useState<string>('all'); // all, home, comm
  const [filterEquipment, setFilterEquipment] = useState<string>('all'); // all, free, machine, cable, bodyweight
  
  // Custom states for logger
  const [activeWeights, setActiveWeights] = useState<{ [exId: string]: number }>({});
  
  // Custom exercise modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExSplit, setNewExSplit] = useState('push');
  const [newExGym, setNewExGym] = useState('both');
  const [newExBw, setNewExBw] = useState(false);
  const [newExWeight, setNewExWeight] = useState(20);
  const [newExRepMin, setNewExRepMin] = useState(8);
  const [newExRepMax, setNewExRepMax] = useState(12);
  const [newExStep, setNewExStep] = useState(2.5);
  const [newExEquip, setNewExEquip] = useState('free');

  // Pre-populate if empty
  useEffect(() => {
    if (isLoaded && (!gymState.exercises || gymState.exercises.length === 0)) {
      const list = DEFAULT_EXERCISES.map((x, idx) => ({
        id: `ex_init_${idx}`,
        name: x.name,
        gym: x.gym,
        day: x.day,
        bw: x.bw,
        startWeight: x.startWeight,
        repMin: x.repMin,
        repMax: x.repMax,
        step: x.step,
        category: x.category // we will cast in custom mapping
      }));
      updateGymState({ exercises: list as any });
    }
  }, [isLoaded, gymState.exercises, updateGymState]);

  // Bulletproof split day calculator from anchor May 12, 2026
  const getWorkoutDayForDate = (dateStr: string) => {
    try {
      const anchor = new Date('2026-05-12T00:00:00');
      const target = new Date(dateStr + 'T00:00:00');
      const diffTime = target.getTime() - anchor.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      
      const rotation = ['Push', 'Pull', 'Legs', 'Rest'];
      const anchorIndex = 3; // Rest was May 12, 2026
      const len = rotation.length;
      const targetIndex = (((anchorIndex + diffDays) % len) + len) % len;
      return rotation[targetIndex];
    } catch (e) {
      return 'Rest';
    }
  };

  const todaySplit = getWorkoutDayForDate(calendarDateKey);

  // Derive the active filter split name
  const getFilterSplitName = () => {
    if (filterSplit === 'today') return todaySplit.toLowerCase();
    return filterSplit;
  };

  // 1. FILTERING SYSTEM
  const exercises = gymState.exercises || [];
  const filteredExercises = exercises.filter(ex => {
    // Split filter
    const targetSplit = getFilterSplitName();
    if (targetSplit !== 'all' && ex.day !== targetSplit) return false;

    // Gym filter
    if (filterGymType !== 'all') {
      if (ex.gym !== 'both' && ex.gym !== filterGymType) return false;
    }

    // Equipment filter
    if (filterEquipment !== 'all') {
      // Determine equipment category dynamically
      const category = (ex as any).category || getEquipmentCategory(ex.name, ex.bw);
      if (category !== filterEquipment) return false;
    }

    return true;
  });

  function getEquipmentCategory(name: string, bw: boolean): 'free' | 'machine' | 'cable' | 'bodyweight' {
    if (bw) return 'bodyweight';
    const lower = name.toLowerCase();
    if (lower.includes('cable') || lower.includes('pushdown') || lower.includes('pulldown') || lower.includes('face pull')) return 'cable';
    if (lower.includes('machine') || lower.includes('press') && !lower.includes('bench') && !lower.includes('dumbbell') && !lower.includes('barbell') || lower.includes('seated') && !lower.includes('dumbbell')) return 'machine';
    return 'free';
  }

  // Calculate 1RM Max based on logs for progressive overload sparkline
  const calculate1RM = (weight: number, reps: number) => {
    if (reps <= 0) return 0;
    return weight * (1 + reps / 30);
  };

  const getExerciseHistory = (exId: string) => {
    const logs = gymState.logs?.[exId] || [];
    return logs;
  };

  const getPeak1RMHistory = (exId: string) => {
    const logs = getExerciseHistory(exId);
    if (logs.length === 0) return [];
    
    // Group logs by date and calculate peak 1RM for each date
    const datePeaks: { [date: string]: number } = {};
    logs.forEach(log => {
      const oneRM = calculate1RM(log.weight, log.reps);
      if (!datePeaks[log.date] || oneRM > datePeaks[log.date]) {
        datePeaks[log.date] = oneRM;
      }
    });

    return Object.keys(datePeaks)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
      .map(date => ({ date, oneRM: datePeaks[date] }))
      .slice(-10); // Last 10 sessions
  };

  // Get active weight for an exercise
  const getActiveWeight = (ex: Exercise) => {
    if (activeWeights[ex.id] !== undefined) return activeWeights[ex.id];
    
    // Fallback: last logged weight
    const logs = getExerciseHistory(ex.id);
    if (logs.length > 0) {
      return logs[logs.length - 1].weight;
    }
    return ex.startWeight;
  };

  const handleAdjustWeight = (exId: string, currentWeight: number, offset: number) => {
    setActiveWeights({
      ...activeWeights,
      [exId]: Math.max(0, currentWeight + offset)
    });
  };

  const handleLogSet = (exId: string, weight: number, reps: number) => {
    logGymSet(exId, weight, reps, calendarDateKey);
  };

  // Coach Advisory Prescription Engine
  const getCoachPrescription = (ex: Exercise) => {
    const logs = getExerciseHistory(ex.id);
    if (logs.length === 0) {
      return {
        badge: 'START 🚀',
        color: 'text-[#F2C063] border-[#F2C063]/30 bg-[#F2C063]/5',
        text: `Initialize baseline overload path. Aim for ${ex.repMin} to ${ex.repMax} reps at ${ex.startWeight}${gymState.units || 'kg'}.`
      };
    }

    // Filter logs for the active day / last active session
    const lastDate = logs[logs.length - 1].date;
    const lastSessionSets = logs.filter(l => l.date === lastDate);

    // If they hit target reps on ALL logged sets in the last session
    const successfulSets = lastSessionSets.filter(s => s.reps >= ex.repMax);
    const totalSets = lastSessionSets.length;

    if (totalSets > 0 && successfulSets.length === totalSets) {
      const nextWeight = lastSessionSets[0].weight + ex.step;
      return {
        badge: 'INCREASE ⚡',
        color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
        text: `Absolute overload success. Hit all target ${ex.repMax} reps last workout. Increase to ${nextWeight}${gymState.units || 'kg'} next session.`
      };
    } else if (totalSets > 0 && lastSessionSets.some(s => s.reps >= ex.repMin)) {
      return {
        badge: 'HOLD ⏳',
        color: 'text-amber-400 border-amber-500/30 bg-amber-500/5',
        text: `Consistency required. Some sets below ${ex.repMax} reps. Keep weight at ${lastSessionSets[0].weight}${gymState.units || 'kg'} until target reps are hit.`
      };
    } else {
      return {
        badge: 'DE-LOAD 🛡️',
        color: 'text-rose-400 border-rose-500/30 bg-rose-500/5',
        text: `Target thresholds missed. Deload weight by 10% or focus completely on clean controlled mechanical form.`
      };
    }
  };

  // Add Custom Exercise Form submit
  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;
    
    addGymExercise({
      name: newExName.trim(),
      gym: newExGym,
      day: newExSplit,
      bw: newExBw,
      startWeight: newExWeight,
      repMin: newExRepMin,
      repMax: newExRepMax,
      step: newExStep
    });

    setNewExName('');
    setShowAddModal(false);
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-zinc-500">
        <Sparkles className="w-8 h-8 animate-spin text-[#E07658] mb-4" />
        <span className="text-xs font-bold tracking-widest font-title">TUNING progressive OVERLOAD CHASSIS...</span>
      </div>
    );
  }

  // Todays workout completion metrics
  const todaysDone = gymDoneDays[calendarDateKey] || false;

  return (
    <div className="theme-gym space-y-6">
      
      {/* Dynamic Header Box */}
      <div className="relative overflow-hidden p-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-orange-500/5 blur-3xl pointer-events-none" />
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 mb-1.5 justify-center md:justify-start">
            <span className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <Dumbbell className="w-5 h-5 text-[#E07658] animate-bounce" />
            </span>
            <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">PROGRESSIVE OVERLOAD COACH</span>
          </div>
          <h2 className="text-2xl font-extrabold font-title text-white tracking-tight">
            Today's Split Day: <span className="text-[#E07658]">{todaySplit}</span>
          </h2>
          <p className="text-zinc-400 text-xs mt-1.5 max-w-xl font-sans leading-relaxed">
            Automatic tracking of your split rotation. Complete exercises, beat target reps, and let the Coach handle weight adjustments automatically.
          </p>
        </div>

        {/* Big Complete Button */}
        {todaySplit !== 'Rest' && (
          <button
            onClick={() => markGymWorkoutDone(calendarDateKey, !todaysDone)}
            className={`flex items-center gap-2 px-5 py-3 border rounded-2xl transition-all duration-200 shrink-0 font-title font-bold text-xs uppercase tracking-wider ${
              todaysDone
                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                : 'border-[#E07658]/30 bg-[#E07658] hover:bg-[#E07658]/95 text-black hover:scale-105'
            }`}
          >
            {todaysDone ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                SESSION COMPLETED 🏆
              </>
            ) : (
              <>
                <Award className="w-4 h-4" />
                COMPLETE WORKOUT
              </>
            )}
          </button>
        )}
      </div>

      {/* Main Tabs Selection */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex gap-2 bg-zinc-950 p-1 border border-zinc-900 rounded-xl">
          <button
            onClick={() => setActiveTab('workout')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
              activeTab === 'workout'
                ? 'bg-zinc-900 text-[#E07658] border border-zinc-800'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            TODAY'S LOGS
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
              activeTab === 'exercises'
                ? 'bg-zinc-900 text-[#E07658] border border-zinc-800'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            CATALOGUE ({exercises.length})
          </button>
        </div>

        {/* Add custom exercise drawer launcher */}
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#E07658]/20 bg-[#E07658]/10 hover:bg-[#E07658]/20 text-[#E07658] rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          ADD EXERCISE
        </button>
      </div>

      {/* 2. DYNAMIC WORKOUT LOGS INTERFACE */}
      {activeTab === 'workout' && (
        <div className="space-y-6">
          
          {/* Advanced Filter system for instant searching */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-zinc-950/40 border border-zinc-900 rounded-2xl p-3">
            
            {/* Split Filter */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-zinc-900 bg-black/20 rounded-xl">
              <Filter className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <select
                value={filterSplit}
                onChange={(e) => setFilterSplit(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold tracking-wide uppercase text-zinc-300 w-full"
              >
                <option value="today">Today's Split ({todaySplit})</option>
                <option value="push">Push</option>
                <option value="pull">Pull</option>
                <option value="legs">Legs</option>
                <option value="all">Show All Exercises</option>
              </select>
            </div>

            {/* Gym Filter */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-zinc-900 bg-black/20 rounded-xl">
              <Sliders className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <select
                value={filterGymType}
                onChange={(e) => setFilterGymType(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold tracking-wide uppercase text-zinc-300 w-full"
              >
                <option value="all">All Locations (Home/Commercial)</option>
                <option value="home">Home Gym Only</option>
                <option value="comm">Commercial Gym Only</option>
              </select>
            </div>

            {/* Equipment Filter */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-zinc-900 bg-black/20 rounded-xl">
              <Dumbbell className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <select
                value={filterEquipment}
                onChange={(e) => setFilterEquipment(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold tracking-wide uppercase text-zinc-300 w-full"
              >
                <option value="all">All Equipment Types</option>
                <option value="free">Free Weights Only</option>
                <option value="machine">Machines Only</option>
                <option value="cable">Cables Only</option>
                <option value="bodyweight">Bodyweight Only</option>
              </select>
            </div>

          </div>

          {/* Grid layout of active exercises */}
          {filteredExercises.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-zinc-800 rounded-3xl bg-zinc-950/20">
              <Dumbbell className="w-8 h-8 text-zinc-600 mb-2" />
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">NO EXERCISES MATCH FILTER</span>
              <p className="text-[10px] text-zinc-600 mt-1 max-w-sm">
                No exercises registered under the current split day/equipment selection. Modify filters above or add a new exercise.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredExercises.map((ex) => {
                const logs = getExerciseHistory(ex.id);
                const activeWeight = getActiveWeight(ex);
                const peak1RMHistory = getPeak1RMHistory(ex.id);
                const prescription = getCoachPrescription(ex);

                // Filter logs just for today
                const todaysSets = logs.filter(l => l.date === calendarDateKey);

                return (
                  <div key={ex.id} className="card-chassis flex flex-col justify-between relative overflow-hidden group">
                    {/* Glow background decoration */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#E07658]/5 rounded-full blur-xl pointer-events-none" />

                    <div>
                      {/* Title & Badge */}
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div>
                          <h3 className="font-extrabold text-white font-title text-sm tracking-wide leading-tight group-hover:text-[#E07658] transition-colors">
                            {ex.name}
                          </h3>
                          <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                            {ex.day} Split • {ex.gym === 'both' ? 'Any location' : ex.gym === 'home' ? 'Home Gym' : 'Commercial'}
                          </span>
                        </div>
                        {/* Equipment Tag */}
                        <span className="px-2 py-0.5 border border-zinc-800/80 rounded bg-zinc-950 text-zinc-500 text-[8px] font-bold uppercase tracking-wider">
                          {(ex as any).category || getEquipmentCategory(ex.name, ex.bw)}
                        </span>
                      </div>

                      {/* Rep bounds and set targets */}
                      <div className="flex items-center gap-1.5 py-1 text-[10px] text-zinc-400 font-mono">
                        <TrendingUp className="w-3.5 h-3.5 text-[#E07658] shrink-0" />
                        <span>TARGET: {ex.repMin}–{ex.repMax} REPS (STEP: +{ex.step}{gymState.units})</span>
                      </div>

                      {/* Coach advisory Prescription block */}
                      <div className={`mt-3 p-2.5 border rounded-xl flex items-start gap-2 text-[10px] leading-normal font-sans ${prescription.color}`}>
                        <Sparkle className="w-3.5 h-3.5 shrink-0 mt-0.5 animate-pulse" />
                        <div>
                          <span className="font-bold uppercase tracking-wide mr-1.5">{prescription.badge}</span>
                          <span className="text-zinc-400">{prescription.text}</span>
                        </div>
                      </div>

                      {/* 1RM Sparkline visualization */}
                      {peak1RMHistory.length > 1 && (
                        <div className="mt-4">
                          <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">1RM ESTRIMATED PROGRESSION</span>
                          <div className="w-full h-12 bg-black/40 border border-zinc-900 rounded-lg p-1.5 flex items-end">
                            <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                              {/* Draw simple sparkline */}
                              {(() => {
                                const vals = peak1RMHistory.map(h => h.oneRM);
                                const min = Math.min(...vals);
                                const max = Math.max(...vals);
                                const range = max - min || 1;
                                const points = peak1RMHistory.map((h, i) => {
                                  const x = (i / (peak1RMHistory.length - 1)) * 100;
                                  const y = 26 - ((h.oneRM - min) / range) * 22;
                                  return `${x},${y}`;
                                }).join(' ');
                                return (
                                  <>
                                    <polyline
                                      fill="none"
                                      stroke="#E07658"
                                      strokeWidth="1.5"
                                      points={points}
                                    />
                                    {peak1RMHistory.map((h, i) => {
                                      const x = (i / (peak1RMHistory.length - 1)) * 100;
                                      const y = 26 - ((h.oneRM - min) / range) * 22;
                                      return (
                                        <circle
                                          key={i}
                                          cx={x}
                                          cy={y}
                                          r="1.5"
                                          fill="#ffffff"
                                          aria-label={`1RM: ${h.oneRM.toFixed(1)}`}
                                        />
                                      );
                                    })}
                                  </>
                                );
                              })()}
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* Weight tuner console */}
                      {!ex.bw && (
                        <div className="mt-4 flex items-center justify-between gap-2 p-2 bg-black/30 border border-zinc-800/80 rounded-xl">
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">WEIGHT</span>
                            <span className="font-mono text-sm font-extrabold text-white">
                              {activeWeight}{gymState.units}
                            </span>
                          </div>
                          
                          <div className="flex gap-1">
                            {[-5, -2.5, -1, 1, 2.5, 5].map((val) => (
                              <button
                                key={val}
                                onClick={() => handleAdjustWeight(ex.id, activeWeight, val)}
                                className="px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded text-[9px] font-bold font-mono transition-colors"
                              >
                                {val > 0 ? `+${val}` : val}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Rep selector click grid */}
                      <div className="mt-4">
                        <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">QUICK LOG SET (TAP REPS)</span>
                        <div className="grid grid-cols-6 gap-1.5">
                          {Array.from({ length: 6 }, (_, i) => ex.repMin + i).map((repCount) => (
                            <button
                              key={repCount}
                              onClick={() => handleLogSet(ex.id, ex.bw ? 0 : activeWeight, repCount)}
                              className="py-2 bg-zinc-950 border border-zinc-900 hover:border-[#E07658]/40 hover:bg-[#E07658]/5 text-zinc-300 hover:text-white rounded-xl text-xs font-mono font-bold transition-all active:scale-95"
                            >
                              {repCount}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Today's logged sets list */}
                    {todaysSets.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-zinc-800/80 space-y-1.5">
                        <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">TODAY'S LOGGED SETS</span>
                        <div className="flex flex-wrap gap-2">
                          {todaysSets.map((set, idx) => (
                            <div 
                              key={idx}
                              className="flex items-center gap-1.5 px-2.5 py-1 border border-emerald-500/20 bg-emerald-500/[0.03] text-emerald-400 rounded-lg text-[10px] font-bold font-mono"
                            >
                              <span>SET {idx + 1}: {ex.bw ? 'BW' : `${set.weight}${gymState.units}`} × {set.reps}r</span>
                              <button 
                                onClick={() => {
                                  // Locate index in main logs
                                  const globalIdx = logs.findIndex(l => l.date === set.date && l.weight === set.weight && l.reps === set.reps);
                                  if (globalIdx !== -1) deleteGymLog(ex.id, globalIdx);
                                }}
                                className="text-zinc-500 hover:text-rose-400 p-0.5"
                                title="Delete set log"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* 3. EXERCISES CATALOGUE VIEW */}
      {activeTab === 'exercises' && (
        <div className="card-chassis">
          <div className="flex justify-between items-center mb-4">
            <h3 className="section-title">EXERCISE REGISTRY</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase tracking-wider text-[9px]">
                  <th className="pb-3">Exercise Name</th>
                  <th className="pb-3">Split Day</th>
                  <th className="pb-3">Target reps</th>
                  <th className="pb-3">Increment</th>
                  <th className="pb-3">Base Weight</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {exercises.map((ex) => (
                  <tr key={ex.id} className="group hover:bg-zinc-950/20">
                    <td className="py-3 font-extrabold text-white font-title text-sm">{ex.name}</td>
                    <td className="py-3 text-zinc-400 capitalize">{ex.day}</td>
                    <td className="py-3 text-zinc-400 font-mono">{ex.repMin}–{ex.repMax} reps</td>
                    <td className="py-3 text-zinc-400 font-mono">+{ex.step}{gymState.units}</td>
                    <td className="py-3 text-zinc-400 font-mono">{ex.bw ? 'Bodyweight' : `${ex.startWeight}${gymState.units}`}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => deleteGymExercise(ex.id)}
                        className="p-1.5 text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors opacity-40 group-hover:opacity-100"
                        title="Delete exercise from catalogue"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. DRAWER / MODAL: ADD CUSTOM EXERCISE */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 relative overflow-hidden">
            <h3 className="font-extrabold font-title text-xl text-white mb-4">Add Custom Exercise</h3>
            
            <form onSubmit={handleCreateExercise} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Exercise Name</label>
                <input
                  type="text"
                  required
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  placeholder="e.g., Dumbbell Shoulder Press"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Split Day</label>
                  <select
                    value={newExSplit}
                    onChange={(e) => setNewExSplit(e.target.value)}
                    className="input-field"
                  >
                    <option value="push">Push</option>
                    <option value="pull">Pull</option>
                    <option value="legs">Legs</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Equipment Category</label>
                  <select
                    value={newExEquip}
                    onChange={(e) => setNewExEquip(e.target.value)}
                    className="input-field"
                  >
                    <option value="free">Free Weights</option>
                    <option value="machine">Machines</option>
                    <option value="cable">Cables</option>
                    <option value="bodyweight">Bodyweight</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="bwCheck"
                  checked={newExBw}
                  onChange={(e) => {
                    setNewExBw(e.target.checked);
                    if (e.target.checked) {
                      setNewExWeight(0);
                      setNewExEquip('bodyweight');
                    } else {
                      setNewExWeight(20);
                      setNewExEquip('free');
                    }
                  }}
                  className="w-4 h-4 rounded text-[#E07658]"
                />
                <label htmlFor="bwCheck" className="text-xs text-zinc-300 cursor-pointer">Bodyweight Exercise (No weights logged)</label>
              </div>

              {!newExBw && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Starting Weight ({gymState.units})</label>
                    <input
                      type="number"
                      value={newExWeight}
                      onChange={(e) => setNewExWeight(parseFloat(e.target.value) || 0)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Weight Step ({gymState.units})</label>
                    <input
                      type="number"
                      step="0.5"
                      value={newExStep}
                      onChange={(e) => setNewExStep(parseFloat(e.target.value) || 0)}
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Min Rep Target</label>
                  <input
                    type="number"
                    value={newExRepMin}
                    onChange={(e) => setNewExRepMin(parseInt(e.target.value, 10) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Max Rep Target</label>
                  <input
                    type="number"
                    value={newExRepMax}
                    onChange={(e) => setNewExRepMax(parseInt(e.target.value, 10) || 0)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Location Availability</label>
                <select
                  value={newExGym}
                  onChange={(e) => setNewExGym(e.target.value)}
                  className="input-field"
                >
                  <option value="both">Both (Home & Commercial)</option>
                  <option value="home">Home Gym Only</option>
                  <option value="comm">Commercial Gym Only</option>
                </select>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1 bg-[#E07658] text-black"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
