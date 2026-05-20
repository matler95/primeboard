'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';

export const LEDTicker: React.FC = () => {
  const { goals, activeDateKey } = useApp();
  const todayGoals = goals[activeDateKey] || [];

  // Default items if no goals are present
  const defaultItems = [
    '✦ OPTIMIZE PERFORMANCE',
    '✦ EMBRACE PROGRESSIVE OVERLOAD',
    '✦ STAY DEHYDRATION-AWARE',
    '✦ CONSISTENCY OVER INTENSITY',
    '✦ FUEL WITH MICRONUTRIENTS',
    '✦ NO COMPROMISES',
    '✦ STACK COMPLIANCE ACTIVE'
  ];

  const getTickerText = () => {
    if (todayGoals.length === 0) {
      return defaultItems.join('   ');
    }
    return todayGoals.map(g => {
      const status = g.done ? '✓ COMPLETED' : '⚡ PENDING';
      return `✦ [${status}] ${g.text.toUpperCase()}`;
    }).join('   ');
  };

  const tickerText = getTickerText();

  return (
    <div className="w-full relative overflow-hidden border border-amber-500/20 bg-black/40 rounded-xl py-2 px-4 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),0_0_15px_rgba(242,192,99,0.05)] select-none">
      {/* Grid pattern overlay to mimic physical LEDs */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-10"
        style={{
          backgroundImage: 'linear-gradient(90deg, #fff 1px, transparent 1px), linear-gradient(0deg, #fff 1px, transparent 1px)',
          backgroundSize: '3px 3px'
        }}
      />
      
      {/* Dynamic LED Glow Bar */}
      <div className="absolute top-0 bottom-0 left-0 w-8 bg-gradient-to-r from-[#050506] to-transparent z-20" />
      <div className="absolute top-0 bottom-0 right-0 w-8 bg-gradient-to-l from-[#050506] to-transparent z-20" />

      {/* Marquee scrolling container */}
      <div className="flex w-full whitespace-nowrap overflow-hidden">
        <div className="animate-marquee inline-block font-mono text-[10px] md:text-xs font-bold uppercase tracking-wider text-[#F2C063] drop-shadow-[0_0_4px_rgba(242,192,99,0.6)]">
          {tickerText} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {tickerText} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {tickerText}
        </div>
      </div>
    </div>
  );
};
