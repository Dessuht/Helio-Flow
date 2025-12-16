// Mini-Games System

// Mahjong
export interface MahjongGame {
  id: string;
  location: string;
  participants: string[]; // NPC IDs
  stakes: 'low' | 'medium' | 'high' | 'legendary';
  buyIn: number;
  potentialWin: number;
  
  // Game state
  isActive: boolean;
  currentRound: number;
  maxRounds: number;
  playerScore: number;
  
  // Meta outcomes
  relationshipEffects: { npcId: string; change: number }[];
  intelGained: string[];
}

export interface MahjongStakes {
  level: 'low' | 'medium' | 'high' | 'legendary';
  buyIn: number;
  potentialWin: number;
  relationshipBonus: number;
  intelChance: number;
}

export const MAHJONG_STAKES: MahjongStakes[] = [
  { level: 'low', buyIn: 500, potentialWin: 2000, relationshipBonus: 5, intelChance: 10 },
  { level: 'medium', buyIn: 2000, potentialWin: 8000, relationshipBonus: 10, intelChance: 25 },
  { level: 'high', buyIn: 10000, potentialWin: 50000, relationshipBonus: 15, intelChance: 40 },
  { level: 'legendary', buyIn: 50000, potentialWin: 250000, relationshipBonus: 25, intelChance: 60 },
];

// Interrogation
export interface Interrogation {
  targetId: string;
  targetName: string;
  targetType: 'enemy' | 'informant' | 'traitor' | 'witness';
  
  // Target state
  willpower: number; // 0-100
  fear: number; // 0-100
  health: number; // 0-100
  
  // Information
  knownInfo: string[];
  revealedInfo: string[];
  lies: string[];
  
  // Methods available
  methodsUsed: string[];
  timeSpent: number; // in-game hours
}

export interface InterrogationMethod {
  id: string;
  name: string;
  description: string;
  fearEffect: number;
  willpowerEffect: number;
  healthEffect: number;
  successChance: number;
  consequences: {
    crewMorale?: number;
    heat?: number;
    reputation?: number;
  };
}

export const INTERROGATION_METHODS: InterrogationMethod[] = [
  { 
    id: 'talk', 
    name: 'Talk', 
    description: 'Friendly conversation', 
    fearEffect: 0, willpowerEffect: -5, healthEffect: 0, 
    successChance: 30,
    consequences: { crewMorale: 0, heat: 0, reputation: 0 } 
  },
  { 
    id: 'threaten', 
    name: 'Threaten', 
    description: 'Verbal intimidation', 
    fearEffect: 20, willpowerEffect: -15, healthEffect: 0, 
    successChance: 50,
    consequences: { crewMorale: -5, heat: 5, reputation: 5 } 
  },
  { 
    id: 'bribe', 
    name: 'Bribe', 
    description: 'Offer money for information', 
    fearEffect: -10, willpowerEffect: -30, healthEffect: 0, 
    successChance: 60,
    consequences: { crewMorale: 0, heat: 0, reputation: -5 } 
  },
  { 
    id: 'hurt', 
    name: 'Physical Persuasion', 
    description: 'Violence extracts truth', 
    fearEffect: 40, willpowerEffect: -40, healthEffect: -20, 
    successChance: 80,
    consequences: { crewMorale: -10, heat: 15, reputation: 10 } 
  },
  { 
    id: 'torture', 
    name: 'Extreme Measures', 
    description: 'For when you need answers now', 
    fearEffect: 60, willpowerEffect: -60, healthEffect: -40, 
    successChance: 90,
    consequences: { crewMorale: -20, heat: 25, reputation: 15 } 
  },
];

// Negotiation
export interface Negotiation {
  id: string;
  type: 'territory' | 'truce' | 'alliance' | 'ransom' | 'business' | 'surrender';
  counterparty: string;
  counterpartyName: string;
  
  // State
  playerLeverage: number; // 0-100
  enemyLeverage: number; // 0-100
  tension: number; // 0-100 (100 = combat breaks out)
  
  // Positions
  playerDemands: string[];
  enemyDemands: string[];
  compromises: string[];
  
  // Outcome
  resolved: boolean;
  outcome?: 'player_win' | 'enemy_win' | 'compromise' | 'failed' | 'combat';
}

export interface NegotiationTactic {
  id: string;
  name: string;
  description: string;
  leverageChange: number;
  tensionChange: number;
  requirement?: { stat: string; value: number };
}

export const NEGOTIATION_TACTICS: NegotiationTactic[] = [
  { id: 'respect', name: 'Appeal to Honor', description: 'Invoke tradition and honor codes', leverageChange: 10, tensionChange: -5 },
  { id: 'threat', name: 'Veiled Threat', description: 'Hint at consequences', leverageChange: 15, tensionChange: 15 },
  { id: 'bribe', name: 'Sweeten the Deal', description: 'Offer additional incentives', leverageChange: 20, tensionChange: -10 },
  { id: 'reveal', name: 'Show of Force', description: 'Demonstrate your power', leverageChange: 25, tensionChange: 25, requirement: { stat: 'crew', value: 5 } },
  { id: 'blackmail', name: 'Leverage Secrets', description: 'Use what you know against them', leverageChange: 40, tensionChange: 30, requirement: { stat: 'intel', value: 1 } },
  { id: 'concede', name: 'Strategic Concession', description: 'Give ground to gain trust', leverageChange: -10, tensionChange: -20 },
  { id: 'walkout', name: 'Walk Out', description: 'End negotiations dramatically', leverageChange: 5, tensionChange: 40 },
];

// Mini-game State
export interface MinigameState {
  activeMahjong: MahjongGame | null;
  activeInterrogation: Interrogation | null;
  activeNegotiation: Negotiation | null;
}
