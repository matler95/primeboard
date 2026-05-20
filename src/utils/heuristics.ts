/**
 * Offline heuristic engine for text polisher.
 * Parses user input for shorthand patterns and auto-formats them into premium, clean goals with matching emojis and badges.
 */

export interface PolishedGoal {
  text: string;
  emoji: string;
  category: 'gym' | 'cardio' | 'supplements' | 'hydration' | 'mind' | 'general';
}

export function polishGoalText(rawText: string): string {
  const text = rawText.trim();
  if (!text) return '';

  // 1. Gym progressive overload pattern (e.g., "bench 80kg 5x5", "squat 100 3x8", "overhead press 50kg 3 sets 10 reps")
  const gymRegex = /(bench|squat|deadlift|overhead|ohp|press|curl|row|lunge|pullup|dip|chinup|extension|raise|flye|pulldown|leg press|squats)\s+(\d+(?:\.\d+)?)\s*(kg|lbs|lb)?\s+(\d+)\s*[xX]\s*(\d+)/i;
  const gymMatch = text.match(gymRegex);
  if (gymMatch) {
    const exercise = capitalize(gymMatch[1]);
    const weight = gymMatch[2];
    const unit = gymMatch[3] ? gymMatch[3].toLowerCase() : 'kg';
    const sets = gymMatch[4];
    const reps = gymMatch[5];
    return `🏋️ ${exercise}: ${sets} sets × ${reps} reps @ ${weight}${unit}`;
  }

  // Gym progressive overload alternate format: "bench press 5x5 80kg"
  const gymRegexAlt = /(bench|squat|deadlift|overhead|ohp|press|curl|row|lunge|pullup|dip|chinup|extension|raise|flye|pulldown|leg press|squats)\s+(\d+)\s*[xX]\s*(\d+)\s+(\d+(?:\.\d+)?)\s*(kg|lbs|lb)?/i;
  const gymMatchAlt = text.match(gymRegexAlt);
  if (gymMatchAlt) {
    const exercise = capitalize(gymMatchAlt[1]);
    const sets = gymMatchAlt[2];
    const reps = gymMatchAlt[3];
    const weight = gymMatchAlt[4];
    const unit = gymMatchAlt[5] ? gymMatchAlt[5].toLowerCase() : 'kg';
    return `🏋️ ${exercise}: ${sets} sets × ${reps} reps @ ${weight}${unit}`;
  }

  // 2. Cardio shorthand patterns (e.g., "run 5k", "swim 1000m", "cycle 20km", "walk 10000 steps")
  const cardioRegex = /(run|swim|cycle|ride|walk|jog|hike|cardio)\s+(\d+(?:\.\d+)?)\s*(k|km|m|miles|mi|steps|st)?/i;
  const cardioMatch = text.match(cardioRegex);
  if (cardioMatch) {
    const type = capitalize(cardioMatch[1]);
    const distance = cardioMatch[2];
    let unit = cardioMatch[3] ? cardioMatch[3].toLowerCase() : 'km';
    if (unit === 'k') unit = 'km';
    
    let emoji = '🏃';
    if (type.toLowerCase() === 'swim') emoji = '🏊';
    if (type.toLowerCase() === 'cycle' || type.toLowerCase() === 'ride') emoji = '🚴';
    if (type.toLowerCase() === 'walk') emoji = '🚶';

    const suffix = unit === 'steps' ? 'steps' : unit;
    return `${emoji} ${type}: ${distance} ${suffix}`;
  }

  // 3. Hydration (e.g., "water 3l", "drink 2.5l", "water 8 glasses")
  const hydrationRegex = /(water|drink|hydration)\s+(\d+(?:\.\d+)?)\s*(l|liters|ml|glasses|cups|oz)?/i;
  const hydrationMatch = text.match(hydrationRegex);
  if (hydrationMatch) {
    const amount = hydrationMatch[2];
    let unit = hydrationMatch[3] ? hydrationMatch[3].toLowerCase() : 'L';
    if (unit === 'l') unit = 'L';
    return `💧 Hydration: Consume ${amount} ${unit}`;
  }

  // 4. Supplements (e.g., "creatine 5g", "magnesium 400mg", "vitamin d3")
  const suppRegex = /(creatine|magnesium|vitamin|d3|omega|fish oil|protein|ashwagandha|zinc)\s*(\d+\s*(?:g|mg|iu|mcg))?/i;
  const suppMatch = text.match(suppRegex);
  if (suppMatch) {
    const name = capitalize(suppMatch[1]);
    const dose = suppMatch[2] ? ` (${suppMatch[2].trim()})` : '';
    return `💊 Supplement: Take ${name}${dose}`;
  }

  // 5. Mind & Health (e.g., "sleep 8h", "meditate 15m", "stretch 10m")
  const mindRegex = /(sleep|meditate|stretch|yoga|reading|journal)\s+(\d+)\s*(h|hrs|hours|m|mins|minutes)/i;
  const mindMatch = text.match(mindRegex);
  if (mindMatch) {
    const activity = capitalize(mindMatch[1]);
    const amount = mindMatch[2];
    const unitRaw = mindMatch[3].toLowerCase();
    const unit = unitRaw.startsWith('h') ? 'hours' : 'minutes';
    
    let emoji = '🧘';
    if (activity.toLowerCase() === 'sleep') emoji = '😴';
    if (activity.toLowerCase() === 'reading') emoji = '📚';
    if (activity.toLowerCase() === 'journal') emoji = '✍️';
    if (activity.toLowerCase() === 'stretch' || activity.toLowerCase() === 'yoga') emoji = '🤸';

    return `${emoji} ${activity}: ${amount} ${unit}`;
  }

  // 6. Generic/Fallback polishing (ensuring beautiful capitalisation and dynamic generic emoji prepending)
  return polishFallback(text);
}

function capitalize(str: string): string {
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function polishFallback(text: string): string {
  const lower = text.toLowerCase();
  
  // Prepend emoji based on keywords
  if (lower.includes('work') || lower.includes('project') || lower.includes('code') || lower.includes('study')) {
    return `💻 ${capitalize(text)}`;
  }
  if (lower.includes('clean') || lower.includes('wash') || lower.includes('tidy')) {
    return `🧹 ${capitalize(text)}`;
  }
  if (lower.includes('buy') || lower.includes('shop') || lower.includes('grocery')) {
    return `🛒 ${capitalize(text)}`;
  }
  if (lower.includes('cook') || lower.includes('prep') || lower.includes('meal') || lower.includes('eat')) {
    return `🍳 ${capitalize(text)}`;
  }
  if (lower.includes('call') || lower.includes('meeting') || lower.includes('talk')) {
    return `📞 ${capitalize(text)}`;
  }
  if (lower.includes('book') || lower.includes('read')) {
    return `📚 ${capitalize(text)}`;
  }

  // Default capitalised with a simple aesthetic checkmark
  return `✨ ${capitalize(text)}`;
}
