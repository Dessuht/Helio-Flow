// Personal Life System

export interface Apartment {
  level: 'slum' | 'modest' | 'comfortable' | 'luxury' | 'penthouse';
  location: string;
  rent: number;
  features: string[];
  bonuses: { stat: string; value: number }[];
}

export const APARTMENT_LEVELS: Apartment[] = [
  { level: 'slum', location: 'Kowloon Walled City', rent: 0, features: ['Cramped', 'Dangerous'], bonuses: [] },
  { level: 'modest', location: 'Sham Shui Po', rent: 500, features: ['Basic amenities', 'Noisy'], bonuses: [{ stat: 'rest', value: 1 }] },
  { level: 'comfortable', location: 'Wan Chai', rent: 2000, features: ['Private bathroom', 'AC', 'Phone'], bonuses: [{ stat: 'rest', value: 2 }, { stat: 'contacts', value: 1 }] },
  { level: 'luxury', location: 'Mid-Levels', rent: 8000, features: ['Panoramic view', 'Maid service', 'Security'], bonuses: [{ stat: 'rest', value: 3 }, { stat: 'reputation', value: 5 }] },
  { level: 'penthouse', location: 'The Peak', rent: 25000, features: ['Helipad', 'Panic room', 'Staff quarters'], bonuses: [{ stat: 'rest', value: 5 }, { stat: 'reputation', value: 15 }, { stat: 'intimidation', value: 3 }] },
];

// Health System
export interface HealthState {
  physical: number; // 0-100
  mental: number; // 0-100
  stress: number; // 0-100
  fatigue: number; // 0-100
  
  // Conditions
  injuries: Injury[];
  addictions: Addiction[];
  
  // Vices (for stress relief)
  activeVice?: Vice;
}

export interface Injury {
  id: string;
  name: string;
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  effect: string;
  weeksToHeal: number;
  statPenalty: { stat: string; value: number };
}

export interface Addiction {
  id: string;
  substance: string;
  severity: number; // 1-10
  weeksSince: number; // weeks since last use
  withdrawalEffects: string[];
}

export interface Vice {
  id: string;
  name: string;
  type: 'cigarettes' | 'whiskey' | 'gambling' | 'women' | 'opium' | 'mahjong';
  stressRelief: number;
  cost: number;
  addictionRisk: number;
  socialEffect?: number; // reputation change
}

export const VICES: Vice[] = [
  { id: 'cigarettes', name: 'Cigarettes', type: 'cigarettes', stressRelief: 5, cost: 50, addictionRisk: 30, socialEffect: 0 },
  { id: 'whiskey', name: 'Whiskey', type: 'whiskey', stressRelief: 15, cost: 200, addictionRisk: 40, socialEffect: -2 },
  { id: 'gambling', name: 'Gambling', type: 'gambling', stressRelief: 25, cost: 500, addictionRisk: 60, socialEffect: 5 },
  { id: 'women', name: 'Nightclub Girls', type: 'women', stressRelief: 20, cost: 1000, addictionRisk: 20, socialEffect: -5 },
  { id: 'opium', name: 'Opium', type: 'opium', stressRelief: 40, cost: 300, addictionRisk: 80, socialEffect: -10 },
  { id: 'mahjong', name: 'Mahjong', type: 'mahjong', stressRelief: 15, cost: 100, addictionRisk: 25, socialEffect: 10 },
];

// Romance System
export interface RomanceOption {
  id: string;
  name: string;
  occupation: string;
  personality: string;
  description: string;
  location: string;
  requirements: { stat: string; value: number }[];
  benefits: string[];
  risks: string[];
  relationshipLevel: number; // 0-100
  stage: 'stranger' | 'acquaintance' | 'dating' | 'serious' | 'committed';
  personalMission?: string;
  isAvailable: boolean;
}

export const ROMANCE_OPTIONS: RomanceOption[] = [
  {
    id: 'mei_lin',
    name: 'Mei Lin',
    occupation: 'Nightclub Singer',
    personality: 'Fiery and independent',
    description: 'The star of the Golden Dragon club. Her voice draws crowds from across Hong Kong.',
    location: 'Wan Chai',
    requirements: [{ stat: 'charisma', value: 6 }],
    benefits: ['Nightclub insider info', 'Social connections', 'Stress relief'],
    risks: ['Jealous admirers', 'High maintenance'],
    relationshipLevel: 0,
    stage: 'stranger',
    personalMission: 'Help her record an album',
    isAvailable: true,
  },
  {
    id: 'jennifer_yip',
    name: 'Jennifer Yip',
    occupation: 'Banker',
    personality: 'Cold but calculating',
    description: 'A rising star at HSBC. She knows where the money flows.',
    location: 'Central',
    requirements: [{ stat: 'cunning', value: 7 }, { stat: 'wealth', value: 50000 }],
    benefits: ['Money laundering assistance', 'Financial intelligence', 'High society access'],
    risks: ['ICAC scrutiny', 'Demands expensive lifestyle'],
    relationshipLevel: 0,
    stage: 'stranger',
    personalMission: 'Help her embezzle from corrupt clients',
    isAvailable: true,
  },
  {
    id: 'sarah_chen',
    name: 'Inspector Sarah Chen',
    occupation: 'Police Superintendent',
    personality: 'Torn between duty and desire',
    description: 'She hunts you by day, but something deeper connects you.',
    location: 'Police HQ',
    requirements: [{ stat: 'charisma', value: 8 }, { stat: 'cunning', value: 6 }],
    benefits: ['Police intel', 'Evidence tampering', 'Ultimate leverage'],
    risks: ['Could arrest you at any time', 'Mutual destruction if exposed'],
    relationshipLevel: 0,
    stage: 'stranger',
    personalMission: 'Help her take down a corrupt superior',
    isAvailable: false, // Unlocks after certain events
  },
  {
    id: 'ah_fong',
    name: 'Ah Fong',
    occupation: 'Street Vendor',
    personality: 'Humble and kind',
    description: 'She sells fish balls on Temple Street. Simple, honest, everything you\'re not.',
    location: 'Yau Ma Tei',
    requirements: [],
    benefits: ['Grounding', 'Peace', 'Street-level intel'],
    risks: ['You could get her killed', 'Forces you to question your path'],
    relationshipLevel: 0,
    stage: 'stranger',
    personalMission: 'Protect her family from a protection racket',
    isAvailable: true,
  },
];

// Personal State
export interface PersonalState {
  apartment: Apartment;
  health: HealthState;
  romances: RomanceOption[];
  vicesUsedThisWeek: string[];
  lastRestWeek: number;
}
