import { GameState, GameAction, District, CrewMember, FamilyMember, Objective, Property, PropertyType } from '@/types/game';

export const AVAILABLE_ACTIONS: GameAction[] = [
  // Operations
  { id: 'shakedown', name: 'Shakedown', description: 'Collect protection money from local businesses', category: 'operations', riskLevel: 'low', rewards: { money: 500 } },
  { id: 'extortion', name: 'Extortion', description: 'Threaten wealthy targets for larger payouts', category: 'operations', riskLevel: 'medium', rewards: { money: 1500, reputation: 5 } },
  { id: 'launder', name: 'Launder Money', description: 'Clean dirty money through front businesses', category: 'operations', riskLevel: 'low', cost: 200, rewards: { money: 800 } },
  { id: 'intercept', name: 'Intercept Shipment', description: 'Hijack a rival\'s cargo delivery', category: 'operations', riskLevel: 'high', rewards: { money: 3000, reputation: 10 } },
  { id: 'raid', name: 'Raid Gambling Den', description: 'Take over a rival gambling operation', category: 'operations', riskLevel: 'high', rewards: { money: 2000, reputation: 15 } },
  
  // Crew
  { id: 'recruit', name: 'Recruit Member', description: 'Find and recruit new muscle', category: 'crew', riskLevel: 'low', cost: 500 },
  { id: 'train', name: 'Train Crew', description: 'Improve your crew\'s combat skills', category: 'crew', riskLevel: 'low', cost: 300, rewards: { loyalty: 5 } },
  { id: 'discipline', name: 'Discipline Member', description: 'Remind someone of their place', category: 'crew', riskLevel: 'medium', rewards: { loyalty: -5 } },
  { id: 'surveillance', name: 'Order Surveillance', description: 'Have crew watch rival movements', category: 'crew', riskLevel: 'low', cost: 200, rewards: { reputation: 3 } },
  
  // Family
  { id: 'meet_elder', name: 'Meet Elder', description: 'Seek counsel from family leadership', category: 'family', riskLevel: 'low', rewards: { reputation: 5, loyalty: 5 } },
  { id: 'ceremony', name: 'Attend Ceremony', description: 'Participate in traditional rituals', category: 'family', riskLevel: 'low', cost: 500, rewards: { loyalty: 10 } },
  { id: 'resolve_dispute', name: 'Resolve Dispute', description: 'Mediate conflicts within the family', category: 'family', riskLevel: 'medium', rewards: { reputation: 8, loyalty: 3 } },
  { id: 'alliance', name: 'Negotiate Alliance', description: 'Build bridges with allied families', category: 'family', riskLevel: 'medium', rewards: { reputation: 15 } },
  
  // Expansion
  { id: 'scout', name: 'Scout District', description: 'Gather intel on a new territory', category: 'expansion', riskLevel: 'low', cost: 200 },
  { id: 'claim', name: 'Claim Turf', description: 'Make a move on unclaimed territory', category: 'expansion', riskLevel: 'high', cost: 1000, rewards: { reputation: 20 } },
  { id: 'fortify', name: 'Fortify Turf', description: 'Strengthen defenses in your territory', category: 'expansion', riskLevel: 'low', cost: 800, rewards: { loyalty: 5 } },
  { id: 'front', name: 'Establish Front', description: 'Set up a legitimate business front', category: 'expansion', riskLevel: 'medium', cost: 2000, rewards: { money: 500, reputation: 5 } },
];

const INITIAL_DISTRICTS: District[] = [
  // Hong Kong Island
  { id: 'd1', name: 'Central', type: 'prosperous', wealth: 90, stability: 80, heat: 40, controlPercent: 0, rivalPresence: 30, rivalFaction: 'Wo Shing Wo', explored: false, properties: [] },
  { id: 'd2', name: 'Admiralty', type: 'prosperous', wealth: 85, stability: 85, heat: 35, controlPercent: 0, rivalPresence: 20, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd3', name: 'Wan Chai', type: 'risky', wealth: 70, stability: 40, heat: 60, controlPercent: 0, rivalPresence: 50, rivalFaction: 'Wo Shing Wo', explored: true, properties: [] },
  { id: 'd4', name: 'Causeway Bay', type: 'prosperous', wealth: 80, stability: 70, heat: 45, controlPercent: 0, rivalPresence: 40, rivalFaction: 'Wo Shing Wo', explored: false, properties: [] },
  { id: 'd5', name: 'North Point', type: 'neutral', wealth: 55, stability: 60, heat: 25, controlPercent: 0, rivalPresence: 15, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd6', name: 'Sheung Wan', type: 'neutral', wealth: 60, stability: 65, heat: 30, controlPercent: 0, rivalPresence: 25, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd7', name: 'Sai Ying Pun', type: 'neutral', wealth: 50, stability: 70, heat: 20, controlPercent: 0, rivalPresence: 10, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd8', name: 'Kennedy Town', type: 'neutral', wealth: 45, stability: 75, heat: 15, controlPercent: 0, rivalPresence: 0, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd9', name: 'Happy Valley', type: 'risky', wealth: 75, stability: 45, heat: 55, controlPercent: 0, rivalPresence: 60, rivalFaction: 'Wo Shing Wo', explored: false, properties: [] },
  { id: 'd10', name: 'Tai Hang', type: 'neutral', wealth: 50, stability: 55, heat: 30, controlPercent: 0, rivalPresence: 20, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd11', name: 'The Peak', type: 'prosperous', wealth: 95, stability: 90, heat: 50, controlPercent: 0, rivalPresence: 10, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd12', name: 'Mid-Levels', type: 'neutral', wealth: 70, stability: 75, heat: 35, controlPercent: 0, rivalPresence: 30, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd16', name: 'Aberdeen', type: 'neutral', wealth: 45, stability: 60, heat: 25, controlPercent: 0, rivalPresence: 20, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd17', name: 'Ap Lei Chau', type: 'neutral', wealth: 40, stability: 70, heat: 15, controlPercent: 0, rivalPresence: 5, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd18', name: 'Wong Chuk Hang', type: 'neutral', wealth: 50, stability: 65, heat: 20, controlPercent: 0, rivalPresence: 15, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd21', name: 'Stanley', type: 'neutral', wealth: 55, stability: 80, heat: 10, controlPercent: 0, rivalPresence: 10, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd22', name: 'Repulse Bay', type: 'prosperous', wealth: 90, stability: 85, heat: 20, controlPercent: 0, rivalPresence: 5, rivalFaction: 'none', explored: false, properties: [] },
  { id: 'd23', name: 'Shau Kei Wan', type: 'neutral', wealth: 40, stability: 55, heat: 30, controlPercent: 0, rivalPresence: 25, rivalFaction: 'none', explored: true, properties: [] },
  { id: 'd24', name: 'Chai Wan', type: 'neutral', wealth: 35, stability: 60, heat: 20, controlPercent: 0, rivalPresence: 15, rivalFaction: 'none', explored: true, properties: [] },
  // Kowloon - 14K and Big Circle Boys territory
  { id: 'd13', name: 'Kowloon City', type: 'rival', wealth: 40, stability: 30, heat: 70, controlPercent: 0, rivalPresence: 85, rivalFaction: '14K', explored: false, properties: [] },
  { id: 'd14', name: 'Mong Kok', type: 'risky', wealth: 65, stability: 35, heat: 75, controlPercent: 0, rivalPresence: 70, rivalFaction: '14K', explored: true, properties: [] },
  { id: 'd15', name: 'Yau Ma Tei', type: 'risky', wealth: 55, stability: 40, heat: 65, controlPercent: 0, rivalPresence: 55, rivalFaction: '14K', explored: false, properties: [] },
  { id: 'd19', name: 'Tsim Sha Tsui', type: 'risky', wealth: 85, stability: 45, heat: 80, controlPercent: 0, rivalPresence: 75, rivalFaction: 'Wo Shing Wo', explored: false, properties: [] },
  { id: 'd20', name: 'Jordan', type: 'rival', wealth: 50, stability: 35, heat: 60, controlPercent: 0, rivalPresence: 80, rivalFaction: 'Big Circle Boys', explored: false, properties: [] },
  { id: 'd25', name: 'Sham Shui Po', type: 'rival', wealth: 30, stability: 25, heat: 85, controlPercent: 0, rivalPresence: 90, rivalFaction: 'Big Circle Boys', explored: false, properties: [] },
];

const INITIAL_CREW: CrewMember[] = [
  // No initial crew by default, will be added by origin or recruitment
];

const INITIAL_FAMILY: FamilyMember[] = [
  { id: 'f1', name: 'Uncle Nine', title: 'Elder', relationship: 60, influence: 90, trait: 'Wise' },
  { id: 'f2', name: 'Sister Mei', title: 'Advisor', relationship: 75, influence: 50, trait: 'Cunning' },
  { id: 'f3', name: 'Cousin Ah Wei', title: 'Lieutenant', relationship: 55, influence: 40, trait: 'Ambitious' },
  { id: 'f4', name: 'Dragon Ma', title: 'Patriarch', relationship: 45, influence: 100, trait: 'Demanding' },
];

export const INITIAL_EVENTS = [
  { id: 'e1', title: 'Welcome to the Family', description: 'Your journey in the Hong Kong underworld begins. Prove your worth.', type: 'neutral' as const, timestamp: Date.now() },
  { id: 'e2', title: 'Rival Activity Detected', description: 'The 14K are making moves in Mong Kok. Stay alert.', type: 'warning' as const, timestamp: Date.now() - 1000 },
  { id: 'e3', title: 'Shipment Opportunity', description: 'A cargo ship arrives tonight. Potential for profit.', type: 'opportunity' as const, timestamp: Date.now() - 2000 },
];

export const NARRATIVE_EVENTS = [
  {
    id: 'ne1',
    title: 'The Protection Racket',
    description: 'A local restaurant owner refuses to pay protection money. How do you handle this?',
    type: 'neutral' as const,
    timestamp: Date.now(),
    choices: [
      { id: 'c1', text: 'Send the boys to "convince" him', outcome: { money: 500, reputation: 5, loyalty: -5, heat: 10 } },
      { id: 'c2', text: 'Offer a fair deal - protection for a smaller cut', outcome: { money: 200, reputation: 10, loyalty: 5 } },
      { id: 'c3', text: 'Walk away - not worth the trouble', outcome: { reputation: -5 } },
    ],
  },
  {
    id: 'ne2',
    title: 'Rival Ambush',
    description: 'Your crew spots 14K soldiers setting up an ambush on your turf. What\'s the play?',
    type: 'danger' as const,
    timestamp: Date.now(),
    choices: [
      { id: 'c1', text: 'Strike first - hit them before they hit you', outcome: { reputation: 15, heat: 20 } },
      { id: 'c2', text: 'Call the police anonymously', outcome: { heat: -10, reputation: -5 } },
      { id: 'c3', text: 'Negotiate a truce', outcome: { money: -1000, loyalty: 5 } },
    ],
  },
  {
    id: 'ne3',
    title: 'The Informant',
    description: 'A nervous man offers information about a rival shipment for money.',
    type: 'opportunity' as const,
    timestamp: Date.now(),
    choices: [
      { id: 'c1', text: 'Pay for the information ($500)', outcome: { money: -500, reputation: 5 } },
      { id: 'c2', text: 'Threaten him for free intel', outcome: { heat: 5, reputation: -3 } },
      { id: 'c3', text: 'It could be a trap - ignore him', outcome: {} },
    ],
  },
];

export const INITIAL_OBJECTIVES = [
  {
    id: 'obj1',
    title: 'Claim Your First Territory',
    description: 'Establish control over a district',
    progress: 0,
    target: 1,
    reward: { money: 2000, reputation: 15 },
    completed: false,
  },
  {
    id: 'obj2',
    title: 'Build Your Crew',
    description: 'Recruit 2 more crew members',
    progress: 0,
    target: 2,
    reward: { reputation: 10 },
    completed: false,
  },
  {
    id: 'obj3',
    title: 'Win Your First Fight',
    description: 'Emerge victorious in combat',
    progress: 0,
    target: 1,
    reward: { money: 1000, reputation: 20 },
    completed: false,
  },
];

export const RIGHT_HAND_COST = 5000; // Cost to recruit a Right Hand Man

export interface RecruitableCrewInfo {
  role: CrewMember['role'];
  namePrefix: string; // e.g., "Tough", "Sharp"
  cost: number;
  upkeep: number;
  baseSkill: number;
  baseLoyalty: number;
  baseHp: number;
  description: string;
}

export const RECRUITABLE_CREW_ROLES: Record<PropertyType, RecruitableCrewInfo[]> = {
  nightclub: [
    { role: 'Bruiser', namePrefix: 'Big', cost: 800, upkeep: 120, baseSkill: 65, baseLoyalty: 60, baseHp: 90, description: 'Strong and intimidating, good for crowd control.' },
    { role: 'Lookout', namePrefix: 'Sharp', cost: 600, upkeep: 80, baseSkill: 55, baseLoyalty: 70, baseHp: 70, description: 'Keen eyes and ears, spots trouble before it starts.' },
  ],
  karaoke: [
    { role: 'Runner', namePrefix: 'Quick', cost: 500, upkeep: 70, baseSkill: 50, baseLoyalty: 65, baseHp: 60, description: 'Fast and discreet, good for deliveries and messages.' },
  ],
  restaurant: [
    { role: 'Ear', namePrefix: 'Quiet', cost: 700, upkeep: 90, baseSkill: 60, baseLoyalty: 75, baseHp: 65, description: 'Blends in, gathers information without drawing attention.' },
  ],
  gambling_den: [
    { role: 'Enforcer', namePrefix: 'Iron', cost: 1000, upkeep: 150, baseSkill: 70, baseLoyalty: 55, baseHp: 100, description: 'Ruthless and effective, ensures debts are paid.' },
    { role: 'Bruiser', namePrefix: 'Heavy', cost: 800, upkeep: 120, baseSkill: 65, baseLoyalty: 60, baseHp: 90, description: 'Strong and intimidating, good for crowd control.' },
  ],
  massage_parlor: [
    { role: 'Ghost', namePrefix: 'Silent', cost: 900, upkeep: 110, baseSkill: 70, baseLoyalty: 60, baseHp: 75, description: 'Operates unseen, good for stealth and infiltration.' },
  ],
  house: [], // Safe houses don't directly recruit
  warehouse: [
    { role: 'Soldier', namePrefix: 'Loyal', cost: 400, upkeep: 60, baseSkill: 50, baseLoyalty: 70, baseHp: 80, description: 'Basic muscle, good for guarding and general tasks.' },
  ],
  office: [
    { role: 'Fixer', namePrefix: 'Smooth', cost: 1200, upkeep: 180, baseSkill: 80, baseLoyalty: 65, baseHp: 70, description: 'Connects people, solves problems, handles logistics.' },
  ],
  mahjong: [
    { role: 'Ear', namePrefix: 'Sharp', cost: 700, upkeep: 90, baseSkill: 60, baseLoyalty: 75, baseHp: 65, description: 'Blends in, gathers information without drawing attention.' },
  ],
  market: [
    { role: 'Runner', namePrefix: 'Street', cost: 500, upkeep: 70, baseSkill: 50, baseLoyalty: 65, baseHp: 60, description: 'Fast and discreet, good for deliveries and messages.' },
  ],
};


export const INITIAL_GAME_STATE: GameState = {
  week: 1,
  rank: 'Street Thug', // Start at lowest rank
  actionsRemaining: 1,
  money: 0, // Start with less money
  bankBalance: 0,
  reputation: 0,
  heat: 5,
  loyalty: 50,
  crew: INITIAL_CREW, // Now empty by default
  family: INITIAL_FAMILY,
  districts: INITIAL_DISTRICTS,
  events: INITIAL_EVENTS,
  activeEvent: null,
  combat: null,
  selectedDistrict: null,
  character: null,
  objectives: INITIAL_OBJECTIVES,
  totalKills: 0,
  territoriesClaimed: 0,
  actionsCompleted: 0,
  weekHistory: [],
  currentWeekActions: [],
  army: {
    soldiers: 0, // Start with 0 soldiers
    soldierQuality: 0,
    morale: 50,
    perks: [],
    maxSoldiers: 0, // Start with 0 max soldiers
  },
  rightHandMan: null,
  hasUnlockedRightHand: false,
  hasUnlockedSoldiers: false, // Start as false
};