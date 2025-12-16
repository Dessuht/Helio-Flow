// Deep NPC Relationship System

export interface NPCLayer {
  face: number; // 0-100 public reputation with you
  heart: number; // 0-100 true feelings
  debt: number; // positive = they owe you, negative = you owe them
  history: string[]; // key events in your relationship
}

export interface NPCPersonality {
  greedy: number; // 0-10
  loyal: number; // 0-10
  violent: number; // 0-10
  ambitious: number; // 0-10
  cunning: number; // 0-10
  honorable: number; // 0-10
}

export interface NPCSecret {
  id: string;
  type: 'betrayal' | 'weakness' | 'desire' | 'crime' | 'connection';
  description: string;
  discovered: boolean;
  leverage: number; // how useful this is as blackmail
}

export interface NPCPersonalQuest {
  id: string;
  title: string;
  description: string;
  objective: string;
  progress: number;
  target: number;
  reward: { loyalty?: number; ability?: string; money?: number };
  completed: boolean;
}

export interface CrewMemberExtended {
  id: string;
  name: string;
  nickname?: string;
  role: 'Bruiser' | 'Enforcer' | 'Ear' | 'Soldier' | 'Ghost' | 'Knife' | 'Driver' | 'Medic' | 'Fixer' | 'Hacker';
  
  // Basic stats
  loyalty: number;
  fear: number;
  skill: number;
  upkeep: number;
  hp: number;
  maxHp: number;
  
  // Deep relationship
  layers: NPCLayer;
  personality: NPCPersonality;
  secrets: NPCSecret[];
  personalQuest?: NPCPersonalQuest;
  
  // Background
  age: number;
  background: string;
  motivation: string;
  vice: string;
  
  // Special
  trait?: string;
  specialAbility?: string;
  isUndercover?: boolean; // Secret police
  betrayalRisk: number; // 0-100
  
  // Scars from combat
  scars: string[];
  injuries: { name: string; effect: string; weeksRemaining: number }[];
}

// Crew Conversation System
export interface ConversationTopic {
  id: string;
  name: string;
  description: string;
  requiredTrust: number;
  outcomes: {
    success: { loyalty?: number; revealSecret?: boolean; personalQuest?: boolean };
    failure: { loyalty?: number; suspicion?: number };
  };
}

export const CONVERSATION_TOPICS: ConversationTopic[] = [
  { id: 'casual', name: 'Casual Chat', description: 'Small talk to build rapport', requiredTrust: 0, outcomes: { success: { loyalty: 3 }, failure: { loyalty: -1 } } },
  { id: 'past', name: 'Ask About Their Past', description: 'Learn about their history', requiredTrust: 30, outcomes: { success: { loyalty: 5 }, failure: { suspicion: 10 } } },
  { id: 'ambitions', name: 'Discuss Ambitions', description: 'What do they want from life?', requiredTrust: 50, outcomes: { success: { personalQuest: true }, failure: { suspicion: 5 } } },
  { id: 'family', name: 'Family Matters', description: 'Talk about loved ones', requiredTrust: 60, outcomes: { success: { loyalty: 10 }, failure: { loyalty: -5 } } },
  { id: 'secrets', name: 'Probe for Secrets', description: 'Try to uncover hidden information', requiredTrust: 70, outcomes: { success: { revealSecret: true }, failure: { suspicion: 20, loyalty: -10 } } },
  { id: 'loyalty_test', name: 'Test Their Loyalty', description: 'Set up a scenario to test their allegiance', requiredTrust: 40, outcomes: { success: { loyalty: 15 }, failure: { loyalty: -20, suspicion: 30 } } },
];

// NPC Generation
export const CREW_BACKGROUNDS = [
  'Former triad soldier from Macau',
  'Ex-fisherman from Aberdeen',
  'Street orphan from Kowloon',
  'Disgraced police officer',
  'Mainland refugee',
  'Casino dealer gone rogue',
  'Former boxer',
  'Motorcycle gang member',
];

export const CREW_MOTIVATIONS = [
  'Money for sick family member',
  'Revenge against rival gang',
  'Thrill seeker',
  'No other options',
  'True believer in the cause',
  'Protection from enemies',
  'Respect and power',
  'Escape from poverty',
];

export const CREW_VICES = [
  'Gambling addiction',
  'Opium habit',
  'Womanizer',
  'Alcoholic',
  'Compulsive liar',
  'Hot temper',
  'Paranoid',
  'Greedy',
];
