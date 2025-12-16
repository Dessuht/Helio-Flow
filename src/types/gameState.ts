import { Rank } from './game';

// Personal Life State
export interface ViceState {
  cigarettes: number; // 0-100, affects stress relief but health
  whiskey: number; // 0-100, affects social but health
  gambling: number; // 0-100, can gain/lose money
}

export interface PersonalLifeState {
  health: number; // 0-100
  mentalState: number; // 0-100
  stress: number; // 0-100
  apartmentLevel: 'slum' | 'modest' | 'comfortable' | 'luxury' | 'penthouse';
  vices: ViceState;
}

// Romance System
export interface RomanceState {
  interestId: string;
  name: string;
  affection: number; // 0-100
  trust: number; // 0-100
  stage: 'stranger' | 'acquaintance' | 'dating' | 'committed' | 'betrayed';
  lastVisit: number; // week number
}

// World Time
export type HandoverPhase = 'old_order' | 'uncertainty' | 'chaos' | 'new_world';

export interface WorldTimeState {
  week: number;
  phase: HandoverPhase;
  handoverCountdown: number; // weeks until July 1, 1997
  currentDate: string; // formatted date
}

// Free Activities
export interface FreeActivityUsage {
  teahouse: boolean;
  bar: boolean;
  market: boolean;
  clinic: boolean;
  fortuneTeller: boolean;
  apartment: boolean;
  temple: boolean;
  newspaper: boolean;
  intelBoard: boolean;
  crewConversations: string[]; // IDs of crew talked to
  familyCheckIns: string[]; // IDs of family checked in with
  romanceVisits: string[]; // IDs of romance interests visited
}

// Location States
export interface LocationNPC {
  id: string;
  name: string;
  type: 'contact' | 'stranger' | 'rival' | 'police' | 'romance';
  disposition: 'friendly' | 'neutral' | 'hostile';
}

export interface LocationState {
  id: string;
  name: string;
  available: boolean;
  npcsPresent: LocationNPC[];
  specialEvent?: string;
  cooldown: number; // weeks until special event resets
}

// Intel System
export interface IntelEntry {
  id: string;
  category: 'rival' | 'police' | 'opportunity' | 'rumor';
  title: string;
  description: string;
  reliability: 'confirmed' | 'likely' | 'rumor';
  weekGathered: number;
  expiresWeek?: number;
  actionable: boolean;
}

export interface IntelState {
  entries: IntelEntry[];
  rivalMovements: { factionId: string; districtId: string; activity: string }[];
  policeOperations: { type: string; targetDistrict?: string; intensity: number }[];
  opportunities: { id: string; description: string; expiresWeek: number }[];
}

// Specialist Relationships
export interface SpecialistRelationship {
  id: string;
  name: string;
  type: 'doctor' | 'forger' | 'fence' | 'armsDealera' | 'infoBroker' | 'fortuneTeller';
  trust: number; // 0-100
  discount: number; // percentage
  available: boolean;
  lastUsed: number;
}

// Week History
export interface WeekAction {
  actionId: string;
  actionName: string;
  success: boolean;
  outcome: string;
}

export interface WeekSummary {
  week: number;
  date: string;
  phase: HandoverPhase;
  actions: WeekAction[];
  events: { title: string; type: string }[];
  resourceChanges: {
    money: number;
    reputation: number;
    heat: number;
    loyalty: number;
  };
  worldEvents: string[];
  personalMilestones: string[];
  crewChanges: { type: 'recruited' | 'lost' | 'promoted'; name: string }[];
  territoryChanges: { districtName: string; change: 'gained' | 'lost' | 'fortified' }[];
}

// Newspaper Article
export interface NewspaperArticle {
  id: string;
  headline: string;
  content: string;
  category: 'politics' | 'crime' | 'business' | 'society' | 'handover';
  relatedToPlayer: boolean;
  week: number;
}

export interface NewspaperEdition {
  week: number;
  date: string;
  mainHeadline: string;
  articles: NewspaperArticle[];
  handoverCountdown: number;
  weatherForecast: string;
}

// Extended Game State additions
export interface ExtendedGameState {
  personalLife: PersonalLifeState;
  romanceStates: RomanceState[];
  worldTime: WorldTimeState;
  weekHistory: WeekSummary[];
  freeActivityUsage: FreeActivityUsage;
  locationStates: LocationState[];
  intel: IntelState;
  specialistRelationships: SpecialistRelationship[];
  currentNewspaper: NewspaperEdition | null;
}

// Helper functions
export const getHandoverPhase = (week: number): HandoverPhase => {
  if (week <= 13) return 'old_order'; // Weeks 1-13
  if (week <= 26) return 'uncertainty'; // Weeks 14-26
  if (week <= 45) return 'chaos'; // Weeks 27-45
  return 'new_world'; // Weeks 46-52
};

export const getDateFromWeek = (week: number): string => {
  // Game starts January 1, 1997
  const startDate = new Date(1997, 0, 1);
  const currentDate = new Date(startDate);
  currentDate.setDate(startDate.getDate() + (week - 1) * 7);
  return currentDate.toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

export const getHandoverCountdown = (week: number): number => {
  // Handover is week 27 (July 1, 1997)
  return Math.max(0, 27 - week);
};

// Starting rank based on origin
export const getStartingRank = (originId: string, reputation: number): Rank => {
  // Family Legacy starts higher
  if (originId === 'family_legacy' && reputation >= 25) {
    return 'Red Pole';
  }
  // Everyone else starts at Street Thug unless they have high rep
  if (reputation >= 25) {
    return 'Red Pole';
  }
  return 'Street Thug';
};

// Initial free activity state (resets each week)
export const getInitialFreeActivityUsage = (): FreeActivityUsage => ({
  teahouse: false,
  bar: false,
  market: false,
  clinic: false,
  fortuneTeller: false,
  apartment: false,
  temple: false,
  newspaper: false,
  intelBoard: false,
  crewConversations: [],
  familyCheckIns: [],
  romanceVisits: [],
});

// Initial extended state
export const getInitialExtendedState = (): ExtendedGameState => ({
  personalLife: {
    health: 100,
    mentalState: 80,
    stress: 20,
    apartmentLevel: 'modest',
    vices: {
      cigarettes: 0,
      whiskey: 0,
      gambling: 0,
    },
  },
  romanceStates: [],
  worldTime: {
    week: 1,
    phase: 'old_order',
    handoverCountdown: 26,
    currentDate: 'January 1, 1997',
  },
  weekHistory: [],
  freeActivityUsage: getInitialFreeActivityUsage(),
  locationStates: [
    { id: 'teahouse', name: 'Golden Dragon Teahouse', available: true, npcsPresent: [], cooldown: 0 },
    { id: 'bar', name: 'The Red Lantern', available: true, npcsPresent: [], cooldown: 0 },
    { id: 'market', name: 'Temple Street Market', available: true, npcsPresent: [], cooldown: 0 },
    { id: 'clinic', name: "Dr. Yeung's Clinic", available: true, npcsPresent: [], cooldown: 0 },
    { id: 'fortuneTeller', name: "Lucky Liu's Den", available: true, npcsPresent: [], cooldown: 0 },
    { id: 'temple', name: 'Man Mo Temple', available: true, npcsPresent: [], cooldown: 0 },
  ],
  intel: {
    entries: [],
    rivalMovements: [],
    policeOperations: [],
    opportunities: [],
  },
  specialistRelationships: [
    { id: 'dr_yeung', name: 'Dr. Yeung', type: 'doctor', trust: 30, discount: 0, available: true, lastUsed: 0 },
    { id: 'the_forger', name: 'The Forger', type: 'forger', trust: 20, discount: 0, available: true, lastUsed: 0 },
    { id: 'auntie_ping', name: 'Auntie Ping', type: 'fence', trust: 40, discount: 5, available: true, lastUsed: 0 },
    { id: 'lucky_liu', name: 'Lucky Liu', type: 'fortuneTeller', trust: 25, discount: 0, available: true, lastUsed: 0 },
  ],
  currentNewspaper: null,
});
