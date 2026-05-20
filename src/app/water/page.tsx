'use client';

import React, { useState, useEffect } from 'react';
import { useApp, WaterState } from '@/context/AppContext';
import { 
  Droplet, 
  Sparkles, 
  Plus, 
  Minus, 
  Trash2, 
  TrendingUp, 
  Activity,
  AlertTriangle,
  User,
  Coffee,
  AlertCircle,
  HelpCircle,
  CupSoda
} from 'lucide-react';

const SUBSTANCE_PRESETS = [
  { id: 'sub_creatine', name: 'Creatine Supplementation', defaultDose: 5, mlPerUnit: 100, extraWaterMl: 500, desc: 'Increases cellular hydration dynamics, requiring higher fluid volume.' },
  { id: 'sub_stimulant', name: 'ADHD Meds / Stimulants', defaultDose: 1, mlPerUnit: 250, extraWaterMl: 250, desc: 'Elevates body temperature and diuresis peaks.' },
  { id: 'sub_salt', name: 'High-Sodium Meal Intake', defaultDose: 1, mlPerUnit: 200, extraWaterMl: 200, desc: 'Forces extracellular osmolarity balancing.' },
  { id: 'sub_alcohol', name: 'Alcoholic Drink yesterday', defaultDose: 1, mlPerUnit: 350, extraWaterMl: 350, desc: 'Severe vasopressin suppression leading to extreme cellular depletion.' }
];

export default function WaterCoachPage() {
  const {
    isLoaded,
    waterState,
    addWaterDrink,
    setWaterProfile,
    setWaterCaffeine,
    setWaterUnit,
    updateWaterState,
    calendarDateKey
  } = useApp();

  const [localWeight, setLocalWeight] = useState(75);
  const [localAge, setLocalAge] = useState(25);
  const [localSex, setLocalSex] = useState<'m' | 'f' | 'o'>('m');
  const [localActivity, setLocalActivity] = useState(5);
  
  const [localCaffeine, setLocalCaffeine] = useState(200);

  // Sync state inputs on load
  useEffect(() => {
    if (isLoaded && waterState.profile) {
      setLocalWeight(waterState.profile.weightKg || 75);
      setLocalAge(waterState.profile.age || 25);
      setLocalSex(waterState.profile.sex || 'm');
      setLocalActivity(waterState.profile.activityHrsPerWeek || 5);
      setLocalCaffeine(waterState.caffeineMgPerDay || 200);
    }
  }, [isLoaded, waterState]);

  // Target calculation breakdown
  const p = { weightKg: localWeight, sex: localSex, age: localAge, activityHrsPerWeek: localActivity };
  const baseMl = p.weightKg * 35;
  const exerciseMl = (p.activityHrsPerWeek / 7) * 500;
  const caffeineMl = Math.max(0, (localCaffeine - 200) * 1.5);
  
  let sexMl = 0;
  if (p.sex === 'm') sexMl += 200;
  if (p.age >= 50) sexMl += 100;

  // Substance variables addition
  const activeSubstanceIds = waterState.substances?.map(s => s.id) || [];
  let substancesMl = 0;
  activeSubstanceIds.forEach(id => {
    const matched = SUBSTANCE_PRESETS.find(p => p.id === id);
    if (matched && matched.extraWaterMl) {
      substancesMl += matched.extraWaterMl;
    }
  });

  const totalMl = baseMl + exerciseMl + caffeineMl + sexMl + substancesMl;

  // Active units conversion
  let unitVolMl = 500; // default bottle
  if (waterState.unit === 'glass') unitVolMl = waterState.glassMl || 250;
  else if (waterState.unit === 'oz') unitVolMl = 30; // 30ml per oz approx
  else if (waterState.unit === 'ml') unitVolMl = 1;

  const targetUnits = Math.max(1, Math.ceil(totalMl / unitVolMl));
  const loggedUnits = waterState.logs[calendarDateKey] || 0;
  const loggedMl = loggedUnits * unitVolMl;
  
  const completionPercent = Math.min(100, Math.round((loggedMl / totalMl) * 100));

  // Log handler
  const handleLogDrink = (val: number) => {
    addWaterDrink(calendarDateKey, val);
  };

  const handleToggleSubstance = (preset: typeof SUBSTANCE_PRESETS[number]) => {
    const list = [...(waterState.substances || [])];
    const existsIdx = list.findIndex(x => x.id === preset.id);

    if (existsIdx !== -1) {
      list.splice(existsIdx, 1);
    } else {
      list.push({
        id: preset.id,
        name: preset.name,
        defaultDose: preset.defaultDose,
        mlPerUnit: preset.mlPerUnit,
        extraWaterMl: preset.extraWaterMl
      });
    }
    updateWaterState({ substances: list });
  };

  const handleSaveProfile = () => {
    setWaterProfile({
      weightKg: localWeight,
      age: localAge,
      sex: localSex,
      activityHrsPerWeek: localActivity
    });
    setWaterCaffeine(localCaffeine);
  };

  // Sparkline history extraction for last 14 days
  const get14DayHistory = () => {
    const history = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const units = waterState.logs[k] || 0;
      history.push({ date: k, ml: units * unitVolMl });
    }
    return history;
  };

  const historyData = get14DayHistory();

  // Water Intoxication limit checks
  const hourlyRateLimitExceeded = false; // Mock warnings
  const dailyExtremeHigh = loggedMl > 7500; // Over 7.5L safety limits warning

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-zinc-500">
        <Sparkles className="w-8 h-8 animate-spin text-[#0088FF] mb-4" />
        <span className="text-xs font-bold tracking-widest font-title">INTEGRATING WATER TARGET CALCULATION...</span>
      </div>
    );
  }

  return (
    <div className="theme-water space-y-6">
      
      {/* Dynamic Header */}
      <div className="relative overflow-hidden p-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 mb-1.5 justify-center md:justify-start">
            <span className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <Droplet className="w-5 h-5 text-sky-400 animate-pulse" />
            </span>
            <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">DEHYDRATION-AWARE WATER COACH</span>
          </div>
          <h2 className="text-2xl font-extrabold font-title text-white tracking-tight">
            Daily Hydration: <span className="text-sky-400">{(loggedMl / 1000).toFixed(2)}L</span> / {(totalMl / 1000).toFixed(2)}L
          </h2>
          <p className="text-zinc-400 text-xs mt-1.5 max-w-xl font-sans leading-relaxed">
            Real-time hydration requirements scaled dynamically by your metabolic variables: bodyweight, caffeine consumption, ambient perspiration offsets, and dehydration stimulants.
          </p>
        </div>

        {/* Dynamic Unit Selector */}
        <div className="flex items-center gap-1.5 bg-zinc-950 p-1 border border-zinc-900 rounded-2xl shrink-0">
          {(['bottle', 'glass', 'oz', 'ml'] as const).map((u) => (
            <button
              key={u}
              onClick={() => setWaterUnit(u)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-150 ${
                waterState.unit === u
                  ? 'bg-zinc-900 text-sky-400 border border-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {u === 'bottle' ? `Bottle (${waterState.bottleMl}ml)` : u === 'glass' ? `Glass (${waterState.glassMl}ml)` : u}
            </button>
          ))}
        </div>
      </div>

      {/* Safety alert flags */}
      {dailyExtremeHigh && (
        <div className="p-4 border border-amber-500/20 bg-amber-500/5 rounded-2xl flex items-center gap-3 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest block leading-none">SAFETY WARNING: HIGH HYDRATION LEVEL</span>
            <span className="text-[10px] text-zinc-400 mt-1 block leading-normal">
              You logged over 7.5L today. Excessive rapid hydration can deplete sodium concentration profiles, resulting in hyponatremia. Keep consumption paced at max 1.2L per hour.
            </span>
          </div>
        </div>
      )}

      {/* Grid chassis layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Water bottle visual graphic & controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-chassis flex flex-col items-center justify-center p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-sky-500/[0.01] to-transparent pointer-events-none" />

            {/* Interactive SVG Water Bottle Graphic */}
            <div className="relative w-40 h-72 flex items-center justify-center mb-6">
              <svg className="w-full h-full" viewBox="0 0 100 200">
                {/* Bottle Cap */}
                <rect x="42" y="10" width="16" height="10" rx="3" className="fill-zinc-800 stroke-zinc-700" strokeWidth="1.5" />
                <rect x="45" y="20" width="10" height="8" className="fill-zinc-900 stroke-zinc-800" strokeWidth="1" />
                
                {/* Bottle Chassis Outline */}
                <path 
                  d="M 35 28 L 65 28 C 72 28, 75 35, 75 42 L 75 185 C 75 192, 70 195, 60 195 L 40 195 C 30 195, 25 192, 25 185 L 25 42 C 25 35, 28 28, 35 28 Z" 
                  fill="none" 
                  className="stroke-zinc-800" 
                  strokeWidth="3.5"
                />

                {/* Internal Water fluid */}
                <mask id="waterMask">
                  <path d="M 35 28 L 65 28 C 72 28, 75 35, 75 42 L 75 185 C 75 192, 70 195, 60 195 L 40 195 C 30 195, 25 192, 25 185 L 25 42 C 25 35, 28 28, 35 28 Z" fill="white" />
                </mask>

                {/* Water content with wavy top */}
                <g mask="url(#waterMask)">
                  <rect 
                    x="20" 
                    y={200 - (completionPercent / 100) * 167} // Math constraints inside bottle path
                    width="60" 
                    height="180" 
                    className="fill-sky-500/30 transition-all duration-1000 ease-out" 
                    style={{
                      fill: 'url(#waterGradient)'
                    }}
                  />
                </g>

                <defs>
                  <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Float indicators */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold font-title text-white tracking-tight">
                  {completionPercent}%
                </span>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest leading-none mt-1">
                  {loggedUnits} / {targetUnits} {waterState.unit}s
                </span>
              </div>
            </div>

            {/* Quick Logging triggers */}
            <div className="w-full space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleLogDrink(-1)}
                  disabled={loggedUnits <= 0}
                  className="py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 text-zinc-500 hover:text-white rounded-xl text-xs font-bold transition-all disabled:opacity-20 flex items-center justify-center gap-1"
                >
                  <Minus className="w-3.5 h-3.5" />
                  REMOVE
                </button>
                <button
                  onClick={() => handleLogDrink(1)}
                  className="py-2.5 col-span-2 bg-sky-500 hover:bg-sky-500/90 text-black rounded-xl text-xs font-bold font-title tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(56,189,248,0.2)] active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  DRINK 1 {waterState.unit.toUpperCase()}
                </button>
              </div>

              {/* Rapid manual custom ML logging input */}
              <div className="flex gap-1 bg-black/40 border border-zinc-900 rounded-xl p-1 justify-center">
                {[100, 250, 500].map((ml) => (
                  <button
                    key={ml}
                    onClick={() => {
                      // convert custom ML to active unit fraction
                      const fraction = ml / unitVolMl;
                      addWaterDrink(calendarDateKey, fraction);
                    }}
                    className="flex-1 py-1 text-zinc-500 hover:text-sky-400 text-[10px] font-bold font-mono transition-colors"
                  >
                    +{ml}ml
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Biometrics adjustments, presets (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Target break-down and adjustments */}
          <div className="card-chassis relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
            <h3 className="section-title">DEHYDRATION MATRIX BREAKDOWN</h3>

            <div className="space-y-3.5 mt-4">
              <div className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2">
                <span className="text-zinc-500">Weight Baseline ({p.weightKg}kg × 35ml)</span>
                <span className="font-mono text-zinc-300">+{baseMl}ml</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2">
                <span className="text-zinc-500">Active Workout perspiration ({p.activityHrsPerWeek} hrs/week)</span>
                <span className="font-mono text-zinc-300">+{exerciseMl.toFixed(0)}ml</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2">
                <span className="text-zinc-500">Caffeine Diuresis offset ({localCaffeine}mg/day)</span>
                <span className="font-mono text-zinc-300">+{caffeineMl.toFixed(0)}ml</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2">
                <span className="text-zinc-500">Age & Biological sex factors ({p.sex === 'm' ? 'Male' : 'Female'})</span>
                <span className="font-mono text-zinc-300">+{sexMl}ml</span>
              </div>
              {substancesMl > 0 && (
                <div className="flex justify-between items-center text-xs border-b border-zinc-900 pb-2 text-rose-400">
                  <span className="font-bold uppercase tracking-wider">Stimulants/Medications active offset</span>
                  <span className="font-mono font-bold">+{substancesMl}ml</span>
                </div>
              )}
              <div className="flex justify-between items-center text-sm pt-2 font-bold font-title">
                <span className="text-white">TOTAL DAILY DEHYDRATION BOUND</span>
                <span className="text-sky-400 font-mono text-base font-extrabold">{(totalMl / 1000).toFixed(2)} Liters</span>
              </div>
            </div>
          </div>

          {/* 2. Stimulant Adjustments Selector */}
          <div className="card-chassis relative">
            <h3 className="section-title">STIMULANT & DEHYDRATION OFFSETS</h3>
            <p className="text-[10px] text-zinc-500 mb-4 leading-normal">
              Toggle medications or stimulants taken today. Dehydration indices will dynamically scale your daily water targets in real-time.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SUBSTANCE_PRESETS.map((preset) => {
                const isActive = activeSubstanceIds.includes(preset.id);

                return (
                  <button
                    key={preset.id}
                    onClick={() => handleToggleSubstance(preset)}
                    className={`p-3 text-left border rounded-2xl transition-all duration-150 relative overflow-hidden group ${
                      isActive 
                        ? 'border-rose-500/30 bg-rose-500/[0.03] text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]' 
                        : 'border-zinc-800/80 bg-zinc-950 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-extrabold tracking-wide uppercase font-title leading-none">
                        {preset.name}
                      </span>
                      <span className={`px-1.5 py-0.5 border rounded text-[8px] font-bold font-mono leading-none ${
                        isActive ? 'border-rose-500/20 bg-rose-500/10 text-rose-400' : 'border-zinc-800 bg-zinc-900 text-zinc-500'
                      }`}>
                        +{preset.extraWaterMl}ML
                      </span>
                    </div>
                    <p className="text-[9px] text-zinc-500 group-hover:text-zinc-400 leading-normal font-sans">
                      {preset.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. BIOMETRICS PROFILE CONFIGURATION */}
          <div className="card-chassis">
            <h3 className="section-title">BIOMETRIC PROFILER</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Bodyweight</label>
                <input
                  type="number"
                  value={localWeight}
                  onChange={(e) => setLocalWeight(parseFloat(e.target.value) || 0)}
                  className="input-field bg-black/40 text-xs text-center"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Workout hrs/wk</label>
                <input
                  type="number"
                  value={localActivity}
                  onChange={(e) => setLocalActivity(parseFloat(e.target.value) || 0)}
                  className="input-field bg-black/40 text-xs text-center"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Daily Caffeine</label>
                <input
                  type="number"
                  value={localCaffeine}
                  onChange={(e) => setLocalCaffeine(parseFloat(e.target.value) || 0)}
                  className="input-field bg-black/40 text-xs text-center"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Biological Sex</label>
                <select
                  value={localSex}
                  onChange={(e) => setLocalSex(e.target.value as any)}
                  className="input-field bg-black/40 text-xs text-center"
                >
                  <option value="m">Male</option>
                  <option value="f">Female</option>
                  <option value="o">Other</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSaveProfile}
              className="btn-primary w-full mt-4 bg-sky-500 hover:bg-sky-500/90 text-black py-2.5 font-bold uppercase tracking-wider text-xs border-none"
            >
              SAVE BIOMETRIC VARIABLES
            </button>
          </div>

          {/* 4. 14-DAY HYDRATION HISTORY CHART */}
          <div className="card-chassis">
            <h3 className="section-title">14-DAY HYDRATION HISTORY</h3>
            
            <div className="w-full h-24 bg-black/40 border border-zinc-900 rounded-2xl p-3 flex items-end justify-between gap-1.5 mt-4">
              {historyData.map((day, idx) => {
                const heightPercent = Math.min(100, (day.ml / totalMl) * 100);
                
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group h-full justify-end">
                    {/* Bar log */}
                    <div 
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        heightPercent >= 100 
                          ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.3)]' 
                          : 'bg-zinc-800 hover:bg-zinc-700'
                      }`}
                      style={{ height: `${Math.max(4, heightPercent)}%` }}
                      title={`${day.date}: ${(day.ml / 1000).toFixed(2)}L`}
                    />
                    {/* Tick date (shows last two numbers) */}
                    <span className="text-[8px] font-mono text-zinc-600 group-hover:text-zinc-400">
                      {day.date.split('-')[2]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
