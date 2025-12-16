// Rival Factions & Family System

export interface RivalLeader {
  id: string;
  name: string;
  title: string;
  personality: string;
  history: string;
  disposition: number; // -100 (hostile) to 100 (ally)
  respect: number; // 0-100 how much they respect you
}

export interface RivalFaction {
  id: string;
  name: string;
  chineseName: string;
  color: string;
  description: string;
  
  // Leadership
  leaders: RivalLeader[];
  dragonHead: string; // ID of current leader
  
  // Power
  strength: number; // 0-100
  territory: string[]; // district IDs
  income: number;
  crewSize: number;
  
  // Relationship
  disposition: number; // -100 to 100
  activeConflicts: string[];
  treaties: string[];
  
  // Characteristics
  specialties: string[];
  weaknesses: string[];
  
  // Current goals
  currentObjective: {
    type: 'expand' | 'consolidate' | 'revenge' | 'alliance' | 'war';
    target: string;
  };
  
  // History with player
  playerHistory: string[];
}

export const RIVAL_FACTIONS: RivalFaction[] = [
  {
    id: '14k',
    name: '14K',
    chineseName: '十四K',
    color: 'hsl(0, 80%, 50%)',
    description: 'The largest triad in Hong Kong. Ruthless, organized, and everywhere.',
    leaders: [
      { id: '14k_dragon', name: 'Broken Tooth Koi', title: 'Dragon Head', personality: 'Violent and unpredictable', history: 'Rose to power through casino empire in Macau', disposition: -30, respect: 0 },
      { id: '14k_vanguard', name: 'Tiger Chow', title: 'Vanguard', personality: 'Strategic thinker', history: 'Former military officer', disposition: 0, respect: 0 },
    ],
    dragonHead: '14k_dragon',
    strength: 85,
    territory: ['d13', 'd25'], // Kowloon City, Sham Shui Po
    income: 500000,
    crewSize: 500,
    disposition: -20,
    activeConflicts: [],
    treaties: [],
    specialties: ['Casino operations', 'Drug trafficking', 'Murder for hire'],
    weaknesses: ['Internal power struggles', 'ICAC attention'],
    currentObjective: { type: 'expand', target: 'd14' }, // Mong Kok
    playerHistory: [],
  },
  {
    id: 'wo_shing_wo',
    name: 'Wo Shing Wo',
    chineseName: '和勝和',
    color: 'hsl(200, 80%, 50%)',
    description: 'The oldest triad. They control the docks and smuggling routes.',
    leaders: [
      { id: 'ws_dragon', name: 'Uncle Ghost', title: 'Dragon Head', personality: 'Traditional and honorable', history: 'Third generation triad boss', disposition: 10, respect: 0 },
      { id: 'ws_deputy', name: 'Captain Lo', title: 'Deputy Mountain Master', personality: 'Ruthless pragmatist', history: 'Runs the smuggling operations', disposition: -10, respect: 0 },
    ],
    dragonHead: 'ws_dragon',
    strength: 75,
    territory: ['d16', 'd17'], // Aberdeen, Ap Lei Chau
    income: 350000,
    crewSize: 300,
    disposition: 0,
    activeConflicts: [],
    treaties: [],
    specialties: ['Smuggling', 'Shipping', 'Traditional rackets'],
    weaknesses: ['Aging leadership', 'Slow to adapt'],
    currentObjective: { type: 'consolidate', target: 'd18' },
    playerHistory: [],
  },
  {
    id: 'big_circle',
    name: 'Big Circle Boys',
    chineseName: '大圈仔',
    color: 'hsl(280, 70%, 50%)',
    description: 'Mainland gangsters. No rules, no honor, just profit.',
    leaders: [
      { id: 'bc_leader', name: 'Ah Lung', title: 'Boss', personality: 'Cold and calculating', history: 'Former Red Guard, fled during Cultural Revolution', disposition: -40, respect: 0 },
      { id: 'bc_enforcer', name: 'One-Arm Shing', title: 'Enforcer', personality: 'Sadistic', history: 'Lost arm in shootout with police', disposition: -50, respect: 0 },
    ],
    dragonHead: 'bc_leader',
    strength: 60,
    territory: ['d20'], // Jordan
    income: 200000,
    crewSize: 150,
    disposition: -40,
    activeConflicts: [],
    treaties: [],
    specialties: ['Armed robbery', 'Kidnapping', 'Extreme violence'],
    weaknesses: ['No local connections', 'Too violent for alliances'],
    currentObjective: { type: 'expand', target: 'd19' }, // Tsim Sha Tsui
    playerHistory: [],
  },
];

// Player's Family (Sun Yee On)
export interface FamilyRank {
  title: string;
  chineseTitle: string;
  responsibilities: string[];
  privileges: string[];
}

export const FAMILY_HIERARCHY: FamilyRank[] = [
  { title: 'Street Thug', chineseTitle: '街頭混混', responsibilities: ['Follow orders', 'Prove loyalty'], privileges: ['None'] },
  { title: 'Red Pole', chineseTitle: '紅棍', responsibilities: ['Enforce discipline', 'Lead small crews'], privileges: ['Cut of operations', 'Small crew'] },
  { title: 'Straw Sandal', chineseTitle: '草鞋', responsibilities: ['Diplomacy', 'Negotiations'], privileges: ['Travel freely', 'Speak at councils'] },
  { title: 'Incense Master', chineseTitle: '香主', responsibilities: ['Initiation ceremonies', 'Maintain traditions'], privileges: ['Religious authority', 'Ceremony fees'] },
  { title: 'Dragon Head', chineseTitle: '龍頭', responsibilities: ['Lead the family', 'Major decisions'], privileges: ['Full authority', 'Largest cut'] },
  { title: 'Mountain Lord', chineseTitle: '山主', responsibilities: ['Guide multiple families', 'Maintain peace'], privileges: ['Supreme authority', 'Legendary status'] },
];

export interface FamilyFaction {
  id: string;
  name: string;
  leader: string;
  ideology: 'traditionalist' | 'modernizer' | 'expansionist' | 'isolationist';
  strength: number;
  supportForPlayer: number;
  agenda: string;
}

export const FAMILY_FACTIONS: FamilyFaction[] = [
  { id: 'old_guard', name: 'The Old Guard', leader: 'Uncle Nine', ideology: 'traditionalist', strength: 40, supportForPlayer: 50, agenda: 'Maintain the old ways and honor codes' },
  { id: 'young_turks', name: 'Young Turks', leader: 'Cousin Ah Wei', ideology: 'modernizer', strength: 35, supportForPlayer: 60, agenda: 'Adapt to changing times, embrace new rackets' },
  { id: 'hawks', name: 'The Hawks', leader: 'Dragon Ma', ideology: 'expansionist', strength: 25, supportForPlayer: 30, agenda: 'Aggressive expansion, crush all rivals' },
];

// The 36 Oaths
export interface Oath {
  number: number;
  text: string;
  violation: string;
  punishment: string;
}

export const THE_36_OATHS: Oath[] = [
  { number: 1, text: 'I shall treat the sons of the sworn brothers as my own kin', violation: 'Betraying a brother\'s family', punishment: 'Death by a myriad of swords' },
  { number: 2, text: 'I shall not reveal secrets of the society', violation: 'Informing to police', punishment: 'Death by five thunderbolts' },
  { number: 3, text: 'I shall not covet a sworn brother\'s wife', violation: 'Adultery with brother\'s wife', punishment: 'Death by a myriad of swords' },
  { number: 4, text: 'I shall not refuse to help a sworn brother', violation: 'Abandoning a brother in need', punishment: 'Expulsion and marking' },
  { number: 5, text: 'I shall not steal from a sworn brother', violation: 'Theft from family', punishment: 'Amputation of fingers' },
];

// Face & Honor System
export interface FaceState {
  publicFace: number; // 0-100 public reputation
  trueFace: number; // 0-100 actual standing
  oathsBroken: number[];
  oathBreakingDiscovered: boolean;
  reputationTypes: {
    street: number; // -100 to 100
    police: number;
    elders: number;
    rivals: number;
  };
}

// Rank Promotion Ceremony
export interface RankCeremony {
  rank: string;
  description: string;
  choices: {
    text: string;
    outcome: string;
    effect: { face?: number; loyalty?: number; respect?: number };
  }[];
}

export const RANK_CEREMONIES: RankCeremony[] = [
  {
    rank: 'Red Pole',
    description: 'You kneel before the altar of Guan Yu. The incense smoke fills your lungs. Dragon Ma asks: "Will you shed blood for your brothers?"',
    choices: [
      { text: 'Cut my palm and swear on blood', outcome: 'Traditional. The elders nod approvingly.', effect: { face: 10, loyalty: 15 } },
      { text: 'Swear on my word alone', outcome: 'Modern. Some elders frown, but the young respect confidence.', effect: { face: 5, respect: 10 } },
      { text: 'Remain silent - let my actions speak', outcome: 'Bold. Either respect or concern.', effect: { respect: 15, loyalty: -5 } },
    ],
  },
  {
    rank: 'Dragon Head',
    description: 'The entire family gathers. You must declare your vision for the Sun Yee On.',
    choices: [
      { text: 'Tradition and honor above all', outcome: 'The Old Guard cheers. Young Turks are uncertain.', effect: { face: 20, loyalty: 20 } },
      { text: 'Adapt or die - we modernize', outcome: 'Young Turks rally. Old Guard grumbles.', effect: { face: 15, respect: 15 } },
      { text: 'We will crush all who oppose us', outcome: 'The Hawks roar approval. Others are concerned.', effect: { face: 10, loyalty: -10, respect: 20 } },
    ],
  },
];
