'use client';

import React, { useState, useEffect } from 'react';
import { useApp, Goal } from '@/context/AppContext';
import { DayRing } from '@/components/Dashboard/DayRing';
import { LEDTicker } from '@/components/Dashboard/LEDTicker';
import { polishGoalText } from '@/utils/heuristics';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  Zap, 
  ArrowRight, 
  ChevronUp, 
  ChevronDown, 
  Flame,
  Minus,
  CheckSquare,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function DashboardPage() {
  const {
    isLoaded,
    goals,
    streakCount,
    activeDateKey,
    tomorrowDateKey,
    addGoal,
    toggleGoal,
    editGoalText,
    deleteGoal,
    reorderGoals,
    pushRemainingGoals
  } = useApp();

  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow'>('today');
  const [newGoalText, setNewGoalText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  
  // Custom manual streak control state
  const { streakCount: globalStreak } = useApp();
  const [localStreak, setLocalStreak] = useState(streakCount);

  useEffect(() => {
    setLocalStreak(streakCount);
  }, [streakCount]);

  const targetDateKey = activeTab === 'today' ? activeDateKey : tomorrowDateKey;
  const currentGoals = goals[targetDateKey] || [];
  
  // Productivity Queue (queued is true and not done)
  const queuedGoals = currentGoals.filter(g => g.queued && !g.done);
  // Other goals (not queued, or completed)
  const regularGoals = currentGoals.filter(g => !g.queued || g.done);

  // Stats
  const totalCount = currentGoals.length;
  const doneCount = currentGoals.filter(g => g.done).length;
  const completionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  // Add goal handler
  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    addGoal(targetDateKey, newGoalText);
    setNewGoalText('');
  };

  // Polish shorthand handler
  const handlePolishInput = () => {
    if (!newGoalText.trim()) return;
    const polished = polishGoalText(newGoalText);
    setNewGoalText(polished);
  };

  // Start inline editing
  const startEditing = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  // Save inline editing
  const saveEditing = (id: string) => {
    if (!editText.trim()) return;
    editGoalText(targetDateKey, id, editText);
    setEditingId(null);
  };

  // Toggle priority queue status
  const toggleQueue = (id: string) => {
    const updated = currentGoals.map(g => {
      if (g.id === id) return { ...g, queued: !g.queued };
      return g;
    });
    reorderGoals(targetDateKey, updated);
  };

  // Reordering helpers
  const moveGoal = (index: number, direction: 'up' | 'down') => {
    const list = [...currentGoals];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    reorderGoals(targetDateKey, list);
  };

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-zinc-500">
        <Sparkles className="w-8 h-8 animate-spin text-[#F2C063] mb-4" />
        <span className="text-xs font-bold tracking-widest font-title">HYDRATING PROFILE DATA...</span>
      </div>
    );
  }

  return (
    <div className="theme-dashboard space-y-6">
      {/* Top Banner Scrolling LED Goals */}
      <LEDTicker />

      {/* Grid chassis layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side Column: DayRing, Stats, and Streaks (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* DayRing (Sun Cycle) */}
          <DayRing />

          {/* Premium Performance Summary Card */}
          <div className="card-chassis relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F2C063]/5 rounded-full blur-2xl pointer-events-none" />
            <h3 className="section-title">PERFORMANCE METRICS</h3>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="bg-black/30 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase">COMPLETION</span>
                <span className="text-3xl font-extrabold font-title text-[#F2C063] mt-2 leading-none">
                  {completionRate}%
                </span>
                <span className="text-[10px] text-zinc-400 mt-2 font-mono">
                  {doneCount} of {totalCount} completed
                </span>
              </div>

              {/* Consistency Streak Card */}
              <div className="bg-black/30 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="flex justify-between items-center w-full">
                  <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase">CONSISTENCY</span>
                  <Flame className={`w-4 h-4 ${streakCount > 0 ? 'text-[#F2C063] animate-pulse' : 'text-zinc-600'}`} />
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-3xl font-extrabold font-title text-white leading-none">
                    {streakCount}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none self-end pb-0.5">
                    DAYS
                  </span>
                </div>
                
                {/* Manual adjuster inline since it's personal config */}
                <div className="flex gap-1.5 mt-3 border-t border-zinc-900 pt-2.5">
                  <button 
                    onClick={() => {
                      const val = Math.max(0, streakCount - 1);
                      localStorage.setItem('goals:streak', String(val));
                      window.dispatchEvent(new Event('storage'));
                      // Simple state force update via internal logic if storage triggers:
                      location.reload();
                    }}
                    className="p-1 rounded bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                    title="Decrease streak"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => {
                      const val = streakCount + 1;
                      localStorage.setItem('goals:streak', String(val));
                      window.dispatchEvent(new Event('storage'));
                      location.reload();
                    }}
                    className="p-1 rounded bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                    title="Increase streak"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quote of the Day */}
            <div className="mt-4 p-3 bg-zinc-950/60 border border-zinc-900 rounded-xl text-center">
              <p className="text-zinc-400 italic text-[11px] leading-relaxed">
                "No compromises. High-quality execution on mundane tasks compound over years into extreme unfair advantages."
              </p>
            </div>
          </div>
        </div>

        {/* Right Side Column: TodoList (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-chassis relative">
            
            {/* Header Tabs */}
            <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3 mb-5">
              <div className="flex gap-2 bg-zinc-950/80 p-1 border border-zinc-900 rounded-xl">
                <button
                  onClick={() => setActiveTab('today')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                    activeTab === 'today'
                      ? 'bg-zinc-900 text-[#F2C063] shadow-md border border-zinc-800/50'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  TODAY
                </button>
                <button
                  onClick={() => setActiveTab('tomorrow')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                    activeTab === 'tomorrow'
                      ? 'bg-zinc-900 text-[#F2C063] shadow-md border border-zinc-800/50'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  TOMORROW
                </button>
              </div>

              {/* Action Button: Clear or push */}
              {activeTab === 'today' && (
                <button
                  onClick={() => {
                    if (confirm('Push remaining incomplete goals to tomorrow?')) {
                      pushRemainingGoals(activeDateKey, tomorrowDateKey);
                    }
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/30 hover:bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all duration-150"
                  title="Push incomplete goals to tomorrow"
                >
                  PUSH REMAINING
                  <ArrowRight className="w-3 h-3 text-[#F2C063]" />
                </button>
              )}
            </div>

            {/* Dynamic Goal Input Bar */}
            <form onSubmit={handleAddGoal} className="flex gap-2 mb-5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  placeholder={activeTab === 'today' ? "Add a critical path goal..." : "Schedule a tomorrow goal..."}
                  className="input-field pr-12 w-full font-sans text-sm bg-black/40"
                />
                {newGoalText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={handlePolishInput}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#F2C063] hover:text-white hover:bg-zinc-800/50 rounded transition-all duration-150"
                    title="Polish shorthand (⚡ heuristic parser)"
                  >
                    <Zap className="w-4 h-4 fill-current text-[#F2C063] animate-pulse" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="btn-primary shrink-0 aspect-square p-2 bg-[#F2C063] hover:bg-[#F2C063]/90 text-black border-none"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            {/* Goals Render Chassis */}
            {totalCount === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-950/20">
                <AlertCircle className="w-6 h-6 text-zinc-600 mb-2" />
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">NO GOALS LOGGED</span>
                <p className="text-[10px] text-zinc-600 mt-1 max-w-[240px]">
                  Add shorthand targets like <code className="text-zinc-400">bench 80kg 5x5</code> or <code className="text-zinc-400">water 3l</code> to activate smart styling cues.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* 1. PRODUCTIVITY QUEUE (HIGH PRIORITY) */}
                {queuedGoals.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[9px] font-bold text-[#F2C063] tracking-widest uppercase flex items-center gap-1 mb-1">
                      <Zap className="w-3 h-3 fill-current animate-pulse text-[#F2C063]" />
                      NEXT UP PRODUCTIVITY QUEUE
                    </span>
                    {queuedGoals.map((goal) => renderGoalRow(goal, true))}
                  </div>
                )}

                {/* 2. REGULAR / COMPLETED LIST */}
                <div className="space-y-2">
                  {queuedGoals.length > 0 && regularGoals.length > 0 && (
                    <span className="text-[9px] font-bold text-zinc-500 tracking-widest uppercase block mb-1">
                      GENERAL LIST
                    </span>
                  )}
                  {regularGoals.map((goal) => renderGoalRow(goal, false))}
                </div>

              </div>
            )}

            {/* Performance Progress Gauge */}
            {totalCount > 0 && (
              <div className="mt-6 pt-4 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-500 font-mono">
                <span>PROGRESS: {doneCount}/{totalCount} DONE</span>
                <div className="flex-1 max-w-[120px] bg-zinc-950 border border-zinc-900 h-2.5 rounded-full overflow-hidden mx-3">
                  <div 
                    className="h-full bg-gradient-to-r from-[#F2C063] to-[#E07658] transition-all duration-300"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
                <span>{completionRate}%</span>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );

  // Render Row Builder
  function renderGoalRow(goal: Goal, isQueuedSection: boolean) {
    const isEditing = editingId === goal.id;
    const goalIndex = currentGoals.findIndex(g => g.id === goal.id);

    return (
      <div 
        key={goal.id}
        className={`group flex items-center justify-between gap-3 p-3.5 border rounded-2xl transition-all duration-150 backdrop-blur-md ${
          goal.done 
            ? 'border-emerald-500/10 bg-emerald-500/[0.02] text-zinc-500' 
            : isQueuedSection
              ? 'border-amber-500/25 bg-amber-500/[0.03] text-white shadow-[0_0_15px_rgba(242,192,99,0.03)] animate-pulse-fast'
              : 'border-zinc-800/80 bg-zinc-900/10 text-white'
        }`}
      >
        {/* Checkbox trigger */}
        <button
          onClick={() => toggleGoal(targetDateKey, goal.id)}
          className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-150 shrink-0 ${
            goal.done
              ? 'border-emerald-500 bg-emerald-500 text-black scale-105'
              : 'border-zinc-700 hover:border-zinc-500 bg-black/40'
          }`}
        >
          {goal.done && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
        </button>

        {/* Goal text and Inline Editor */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={() => saveEditing(goal.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveEditing(goal.id);
                if (e.key === 'Escape') setEditingId(null);
              }}
              autoFocus
              className="bg-black/60 border border-[#F2C063]/50 text-white rounded-lg px-2 py-0.5 w-full outline-none font-sans text-xs"
            />
          ) : (
            <p 
              onClick={() => startEditing(goal.id, goal.text)}
              className={`text-xs md:text-sm font-sans tracking-wide leading-tight truncate cursor-pointer hover:text-white transition-colors ${
                goal.done ? 'line-through text-zinc-500' : ''
              }`}
              title="Click to edit inline"
            >
              {goal.text}
            </p>
          )}
        </div>

        {/* Row controls */}
        <div className="flex items-center gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
          
          {/* Priority Queue toggle button */}
          {!goal.done && (
            <button
              onClick={() => toggleQueue(goal.id)}
              className={`p-1 hover:bg-zinc-800/60 rounded transition-all duration-150 ${
                goal.queued ? 'text-[#F2C063]' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title={goal.queued ? "Remove from priority queue" : "Add to priority queue"}
            >
              <Zap className={`w-3.5 h-3.5 ${goal.queued ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* Inline Edit button */}
          {!isEditing && (
            <button
              onClick={() => startEditing(goal.id, goal.text)}
              className="p-1 text-zinc-500 hover:text-white hover:bg-zinc-800/60 rounded"
              title="Edit goal text"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Reordering Up/Down */}
          <button
            onClick={() => moveGoal(goalIndex, 'up')}
            disabled={goalIndex === 0}
            className="p-0.5 text-zinc-500 hover:text-white disabled:opacity-20"
            title="Move Up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => moveGoal(goalIndex, 'down')}
            disabled={goalIndex === currentGoals.length - 1}
            className="p-0.5 text-zinc-500 hover:text-white disabled:opacity-20"
            title="Move Down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {/* Delete goal */}
          <button
            onClick={() => deleteGoal(targetDateKey, goal.id)}
            className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
            title="Delete goal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

        </div>
      </div>
    );
  }
}
