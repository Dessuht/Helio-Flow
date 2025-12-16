// Time & Season System
export type TimeOfDay = 'morning' | 'afternoon' | 'night' | 'after_midnight';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'clear' | 'rain' | 'storm' | 'fog' | 'humid';

export interface TimeState {
  week: number;
  day: number; // 1-7
  timeOfDay: TimeOfDay;
  season: Season;
  weather: Weather;
  handoverCountdown: number; // weeks until July 1, 1997
  phase: 'old_order' | 'uncertainty' | 'chaos' | 'new_world';
}

// Weather Effects
export const WEATHER_EFFECTS: Record<Weather, { description: string; effects: string[] }> = {
  clear: { description: 'Clear skies', effects: ['Normal operations'] },
  rain: { description: 'Heavy rain falls on the city', effects: ['-10% street operations success', 'Police presence reduced'] },
  storm: { description: 'Typhoon warning in effect', effects: ['-30% all outdoor operations', 'No police patrols', 'Some districts inaccessible'] },
  fog: { description: 'Thick fog blankets the harbor', effects: ['+20% smuggling success', '-10% surveillance'] },
  humid: { description: 'Oppressive humidity', effects: ['Crew morale -5', '+10% negotiation success (indoors)'] },
};

// Time of Day Effects
export const TIME_EFFECTS: Record<TimeOfDay, { label: string; actions: string[]; effects: string[] }> = {
  morning: { 
    label: 'Morning (6am-12pm)', 
    actions: ['Business meetings', 'Legitimate fronts', 'Police station visits', 'Collect protection'],
    effects: ['High police presence', 'Low risk operations only'] 
  },
  afternoon: { 
    label: 'Afternoon (12pm-6pm)', 
    actions: ['Negotiations', 'Territory scouting', 'Family meetings', 'Crew training'],
    effects: ['Normal operations', 'Balanced risk/reward'] 
  },
  night: { 
    label: 'Night (6pm-12am)', 
    actions: ['Nightclub operations', 'Gambling dens', 'Smuggling', 'Intimidation'],
    effects: ['Reduced police', '+20% illegal operation income'] 
  },
  after_midnight: { 
    label: 'After Midnight (12am-6am)', 
    actions: ['Assassinations', 'Heists', 'Drug trade', 'Underground fights'],
    effects: ['Minimal police', 'Maximum risk/reward', 'Crew fatigue next day'] 
  },
};

// Handover Phases
export const HANDOVER_PHASES = {
  old_order: { 
    name: 'The Old Order', 
    weeksRemaining: [52, 40], 
    description: 'British rule continues. ICAC is watching.',
    effects: ['Normal police activity', 'ICAC investigations active'] 
  },
  uncertainty: { 
    name: 'The Uncertainty', 
    weeksRemaining: [39, 20], 
    description: 'Uncertainty grips Hong Kong. People are fleeing.',
    effects: ['Police effectiveness -20%', 'Business opportunities +30%', 'Brain drain events'] 
  },
  chaos: { 
    name: 'The Chaos', 
    weeksRemaining: [19, 5], 
    description: 'The transition approaches. Everyone is making their move.',
    effects: ['Rival activity +50%', 'Heat decays faster', 'Major power plays possible'] 
  },
  new_world: { 
    name: 'The New World', 
    weeksRemaining: [4, 0], 
    description: 'A new era begins. Adapt or perish.',
    effects: ['New faction: PLA connections', 'British contacts leaving', 'Final opportunities'] 
  },
};
