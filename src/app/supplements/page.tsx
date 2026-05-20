'use client';

import React, { useState } from 'react';
import { useApp, Supplement } from '@/context/AppContext';
import { 
  Pill, 
  Sparkles, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  Check, 
  ShoppingCart,
  Calendar,
  AlertCircle,
  HelpCircle,
  Package,
  CheckCircle2
} from 'lucide-react';

const SUGGESTED_SUPPLEMENTS = [
  { name: 'Creatine Monohydrate', dose: '5g', window: 'anytime' as const, note: 'Enhances ATP regeneration and cognitive performance.' },
  { name: 'Vitamin D3 + K2', dose: '2000 IU / 100mcg', window: 'lunch' as const, note: 'Fat-soluble. Essential for calcium deposition & immune pathways.' },
  { name: 'Magnesium Glycinate', dose: '400mg', window: 'evening' as const, note: 'High bioavailability. Calms central nervous system for sleep.' },
  { name: 'Zinc Picolinate', dose: '15mg', window: 'morning' as const, note: 'Take with food. Critical for protein synthesis & immune health.' },
  { name: 'Ashwagandha KSM-66', dose: '600mg', window: 'evening' as const, note: 'Adaptogen. Regulates serum cortisol and manages stress.' },
  { name: 'Omega-3 Fish Oil', dose: '2000mg', window: 'lunch' as const, note: 'EPA/DHA for cardiovascular protection & joint lubrication.' }
];

export default function SupplementsPage() {
  const {
    isLoaded,
    stackItems,
    stackTaken,
    stackLow,
    addSupplement,
    toggleSupplementTaken,
    toggleSupplementLow,
    deleteSupplement,
    updateSupplement,
    activeDateKey
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDose, setNewDose] = useState('');
  const [newWindow, setNewWindow] = useState<'morning' | 'lunch' | 'evening' | 'anytime'>('anytime');
  const [newNote, setNewNote] = useState('');

  // 1. Group items by time slots
  const windows = ['morning', 'lunch', 'evening', 'anytime'] as const;
  
  const getItemsInWindow = (win: typeof windows[number]) => {
    return stackItems.filter(item => item.window === win);
  };

  // 2. Count metrics
  const totalCount = stackItems.length;
  const takenCount = stackItems.filter(item => stackTaken[activeDateKey]?.[item.id]).length;
  const lowCount = stackLow.length;

  const handleCreateSupplement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addSupplement(newName, newDose, newWindow, newNote);
    
    // reset form
    setNewName('');
    setNewDose('');
    setNewWindow('anytime');
    setNewNote('');
    setShowAddForm(false);
  };

  const handlePrepopulateSuggested = (sug: typeof SUGGESTED_SUPPLEMENTS[number]) => {
    addSupplement(sug.name, sug.dose, sug.window, sug.note);
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-zinc-500">
        <Sparkles className="w-8 h-8 animate-spin text-[#1D9E75] mb-4" />
        <span className="text-xs font-bold tracking-widest font-title">INTEGRATING SUPPLEMENT SCHEDULES...</span>
      </div>
    );
  }

  return (
    <div className="theme-supplements space-y-6">
      
      {/* Glow header box */}
      <div className="relative overflow-hidden p-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 mb-1.5 justify-center md:justify-start">
            <span className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <Pill className="w-5 h-5 text-[#1D9E75] animate-bounce" />
            </span>
            <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">NUTRICLUTCH SUPPLEMENTS</span>
          </div>
          <h2 className="text-2xl font-extrabold font-title text-white tracking-tight">
            Supplement Compliance: <span className="text-[#1D9E75]">{takenCount}/{totalCount} Taken</span>
          </h2>
          <p className="text-zinc-400 text-xs mt-1.5 max-w-xl font-sans leading-relaxed">
            Manage your daily micronutrient stack, customize scheduling windows for fat-soluble/water-soluble syncs, and monitor real-time stock levels.
          </p>
        </div>

        {/* Rapid Add Trigger */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-5 py-3 border border-[#1D9E75]/30 bg-[#1D9E75] hover:bg-[#1D9E75]/95 text-black hover:scale-105 rounded-2xl transition-all font-title font-bold text-xs uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          ADD SUPPLEMENT
        </button>
      </div>

      {/* Real-time low stock warning scroller marquee */}
      {lowCount > 0 && (
        <div className="p-4 border border-rose-500/20 bg-rose-500/5 rounded-2xl flex items-center justify-between gap-3 animate-pulse-fast select-none">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4.5 h-4.5 text-rose-400" />
            <div>
              <span className="text-xs font-bold text-rose-400 uppercase tracking-widest block leading-none">LOW STOCK ALERT</span>
              <span className="text-[10px] text-zinc-400 mt-1 block leading-normal">
                {stackItems.filter(i => stackLow.includes(i.id)).map(i => i.name).join(', ')} stocks depleted! Ordered replacement?
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            {stackItems.filter(i => stackLow.includes(i.id)).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  updateSupplement(item.id, 'ordered', !item.ordered);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-lg text-[9px] font-bold font-title tracking-wider uppercase transition-all duration-150 ${
                  item.ordered 
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' 
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                <ShoppingCart className="w-3 h-3" />
                {item.name}: {item.ordered ? 'ORDERED ✓' : 'ORDER NOW'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Unified grid layouts: scheduling columns vs custom presets catalogue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Scheduling Windows (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Scheduling slots loop */}
          {windows.map((win) => {
            const items = getItemsInWindow(win);
            if (items.length === 0) return null;

            return (
              <div key={win} className="card-chassis relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#1D9E75]/5 rounded-full blur-xl pointer-events-none" />
                
                {/* Time slot headers */}
                <h3 className="section-title text-[#1D9E75]">
                  {win === 'morning' && '☀️ MORNING PROTOCOL (FASTED)'}
                  {win === 'lunch' && '🍲 MIDDAY / LUNCH SLOT (FAT-SOLUBLE)'}
                  {win === 'evening' && '🌙 EVENING FOCUS (REST & SLEEP SYNC)'}
                  {win === 'anytime' && '⚡ ANYTIME / CONSISTENCY FLOW'}
                </h3>

                {/* Supplement checklist rows */}
                <div className="space-y-3.5 mt-2">
                  {items.map((item) => {
                    const isTaken = stackTaken[activeDateKey]?.[item.id] || false;
                    const isLow = stackLow.includes(item.id);

                    return (
                      <div 
                        key={item.id}
                        className={`group flex items-center justify-between gap-3 p-4 border rounded-2xl transition-all duration-150 ${
                          isTaken 
                            ? 'border-emerald-500/10 bg-emerald-500/[0.02] text-zinc-500' 
                            : 'border-zinc-800/80 bg-zinc-900/10 text-white'
                        }`}
                      >
                        {/* Checkbox */}
                        <button
                          onClick={() => toggleSupplementTaken(item.id)}
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-150 shrink-0 ${
                            isTaken
                              ? 'border-emerald-500 bg-emerald-500 text-black scale-105'
                              : 'border-zinc-700 hover:border-zinc-500 bg-black/40'
                          }`}
                        >
                          {isTaken && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                        </button>

                        {/* Title and notes details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className={`text-xs md:text-sm font-extrabold font-title tracking-wide truncate ${
                              isTaken ? 'line-through text-zinc-500' : 'text-white'
                            }`}>
                              {item.name}
                            </h4>
                            <span className="px-1.5 py-0.5 border border-zinc-800 bg-zinc-950/60 rounded text-[9px] font-bold text-zinc-400 font-mono">
                              {item.dose}
                            </span>
                          </div>
                          {item.note && (
                            <p className="text-[10px] text-zinc-500 font-sans mt-0.5 max-w-lg leading-normal truncate">
                              {item.note}
                            </p>
                          )}
                        </div>

                        {/* Action controllers */}
                        <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                          
                          {/* Low warning toggle */}
                          <button
                            onClick={() => toggleSupplementLow(item.id)}
                            className={`p-1.5 rounded transition-all ${
                              isLow 
                                ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20' 
                                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60'
                            }`}
                            title={isLow ? "Deactivate low warning" : "Flag as low stock"}
                          >
                            <AlertCircle className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete supplement */}
                          <button
                            onClick={() => deleteSupplement(item.id)}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                            title="Delete supplement"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}

          {totalCount === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-zinc-800 rounded-3xl bg-zinc-950/20">
              <Pill className="w-8 h-8 text-zinc-600 mb-2" />
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">STATION STACK IS EMPTY</span>
              <p className="text-[10px] text-zinc-600 mt-1 max-w-sm">
                No active supplements configured. Fill out custom form, or pick from our suggested catalogue presets on the right.
              </p>
            </div>
          )}

        </div>

        {/* Right Side: Suggested presets & Create form (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Form drawer overlay directly inside columns */}
          {showAddForm && (
            <div className="card-chassis relative border-[#1D9E75]/30">
              <h3 className="section-title text-[#1D9E75]">NEW SUPPLEMENT PROFILE</h3>
              
              <form onSubmit={handleCreateSupplement} className="space-y-3.5 mt-3">
                <div>
                  <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Supplement Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Creatine Monohydrate"
                    className="input-field bg-black/40 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Dose Vol</label>
                    <input
                      type="text"
                      required
                      value={newDose}
                      onChange={(e) => setNewDose(e.target.value)}
                      placeholder="e.g., 5g / 2 capsules"
                      className="input-field bg-black/40 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Window Slot</label>
                    <select
                      value={newWindow}
                      onChange={(e) => setNewWindow(e.target.value as any)}
                      className="input-field bg-black/40 text-xs"
                    >
                      <option value="morning">Morning</option>
                      <option value="lunch">Lunch</option>
                      <option value="evening">Evening</option>
                      <option value="anytime">Anytime</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Coach Notes</label>
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="e.g., consistency over intensity"
                    className="input-field bg-black/40 text-xs"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="btn-secondary flex-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1 bg-[#1D9E75] text-black text-xs"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Autocomplete suggested templates catalog */}
          <div className="card-chassis relative">
            <h3 className="section-title">SUGGESTED TEMPLATES</h3>
            <p className="text-[10px] text-zinc-500 mb-4 leading-normal">
              Tap any standard performance supplement compound to instantly add it to your scheduled protocol.
            </p>

            <div className="space-y-2.5">
              {SUGGESTED_SUPPLEMENTS.map((sug, idx) => {
                const alreadyExists = stackItems.some(i => i.name.toLowerCase() === sug.name.toLowerCase());

                return (
                  <div 
                    key={idx}
                    className="p-3 bg-black/30 border border-zinc-900 rounded-2xl flex flex-col justify-between items-start gap-2.5 hover:border-zinc-800 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold font-title text-white">{sug.name}</span>
                        <span className="px-1 py-0.5 bg-zinc-900 border border-zinc-800 text-[8px] font-bold text-zinc-400 font-mono rounded">
                          {sug.dose}
                        </span>
                      </div>
                      <p className="text-[9px] text-zinc-500 mt-1 font-sans leading-normal">
                        {sug.note}
                      </p>
                    </div>

                    <button
                      onClick={() => handlePrepopulateSuggested(sug)}
                      disabled={alreadyExists}
                      className={`w-full py-1.5 border rounded-lg text-[9px] font-bold font-title tracking-wider uppercase transition-all flex items-center justify-center gap-1 ${
                        alreadyExists
                          ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400/80 cursor-default'
                          : 'border-zinc-800 bg-zinc-950 hover:bg-[#1D9E75]/10 hover:text-white hover:border-[#1D9E75]/40 text-zinc-400'
                      }`}
                    >
                      {alreadyExists ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          ALREADY IN ACTIVE STACK
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          ADD {sug.name.split(' ')[0].toUpperCase()}
                        </>
                      )}
                    </button>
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
