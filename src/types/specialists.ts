// Underworld Network - Specialists

export interface Specialist {
  id: string;
  name: string;
  nickname?: string;
  profession: string;
  description: string;
  location: string;
  
  // Services
  services: SpecialistService[];
  
  // Relationship
  trust: number; // 0-100
  available: boolean;
  lastUsed?: number; // week number
  cooldown: number; // weeks between uses
  
  // Requirements
  unlockRequirement: { type: string; value: number };
  
  // Risk
  policeRisk: number; // chance of police involvement
}

export interface SpecialistService {
  id: string;
  name: string;
  description: string;
  cost: number;
  duration?: number; // weeks for ongoing effects
  effect: { type: string; value: number }[];
}

export const SPECIALISTS: Specialist[] = [
  {
    id: 'dr_yeung',
    name: 'Dr. Yeung',
    nickname: 'The Butcher',
    profession: 'Back-Alley Surgeon',
    description: 'Former trauma surgeon, license revoked. Now he patches up those who can\'t go to hospitals.',
    location: 'Kowloon',
    services: [
      { id: 'patch_up', name: 'Patch Up', description: 'Heal minor injuries', cost: 500, effect: [{ type: 'heal', value: 30 }] },
      { id: 'surgery', name: 'Surgery', description: 'Major surgery for severe injuries', cost: 5000, duration: 1, effect: [{ type: 'heal', value: 70 }] },
      { id: 'stimulants', name: 'Combat Stimulants', description: 'Drugs to enhance performance', cost: 1000, duration: 1, effect: [{ type: 'strength', value: 3 }, { type: 'health_risk', value: 10 }] },
      { id: 'addiction_treatment', name: 'Addiction Treatment', description: 'Help break free from substances', cost: 10000, duration: 4, effect: [{ type: 'addiction', value: -50 }] },
    ],
    trust: 50,
    available: true,
    cooldown: 0,
    unlockRequirement: { type: 'reputation', value: 10 },
    policeRisk: 5,
  },
  {
    id: 'the_forger',
    name: 'Mr. Chen',
    nickname: 'The Forger',
    profession: 'Document Specialist',
    description: 'Creates identities, forges documents, makes problems disappear... on paper.',
    location: 'Mong Kok',
    services: [
      { id: 'fake_id', name: 'Fake ID', description: 'New identity documents', cost: 2000, effect: [{ type: 'heat', value: -20 }] },
      { id: 'passport', name: 'Passport', description: 'Leave Hong Kong if needed', cost: 10000, effect: [{ type: 'escape_option', value: 1 }] },
      { id: 'business_docs', name: 'Business Documents', description: 'Forge legitimate business papers', cost: 5000, effect: [{ type: 'front_legitimacy', value: 20 }] },
      { id: 'evidence_forge', name: 'Forge Evidence', description: 'Create fake evidence against enemies', cost: 15000, effect: [{ type: 'evidence', value: 50 }] },
    ],
    trust: 40,
    available: true,
    cooldown: 2,
    unlockRequirement: { type: 'reputation', value: 25 },
    policeRisk: 15,
  },
  {
    id: 'the_fixer',
    name: 'Auntie Ping',
    nickname: 'The Fixer',
    profession: 'Problem Solver',
    description: 'She knows everyone and can arrange anything. For a price.',
    location: 'Central',
    services: [
      { id: 'introduction', name: 'Make Introduction', description: 'Connect with important people', cost: 1000, effect: [{ type: 'contact', value: 1 }] },
      { id: 'rumor', name: 'Spread Rumor', description: 'Control the narrative', cost: 3000, effect: [{ type: 'reputation_target', value: -20 }] },
      { id: 'arrange_meeting', name: 'Arrange Meeting', description: 'Set up meeting with anyone', cost: 5000, effect: [{ type: 'negotiation_bonus', value: 20 }] },
      { id: 'disappear_person', name: 'Make Someone Disappear', description: 'No questions asked', cost: 50000, effect: [{ type: 'eliminate', value: 1 }] },
    ],
    trust: 30,
    available: true,
    cooldown: 1,
    unlockRequirement: { type: 'reputation', value: 50 },
    policeRisk: 25,
  },
  {
    id: 'arms_dealer',
    name: 'Old Man Wong',
    nickname: 'The Armory',
    profession: 'Arms Dealer',
    description: 'Vietnamese war veteran. Can get any weapon, anywhere.',
    location: 'Tsim Sha Tsui',
    services: [
      { id: 'pistols', name: 'Pistols', description: 'Standard sidearms', cost: 2000, effect: [{ type: 'crew_damage', value: 5 }] },
      { id: 'assault', name: 'Assault Weapons', description: 'Serious firepower', cost: 10000, effect: [{ type: 'crew_damage', value: 15 }] },
      { id: 'explosives', name: 'Explosives', description: 'For making statements', cost: 25000, effect: [{ type: 'special_attack', value: 1 }] },
      { id: 'armor', name: 'Body Armor', description: 'Protection for your crew', cost: 5000, effect: [{ type: 'crew_defense', value: 10 }] },
    ],
    trust: 20,
    available: true,
    cooldown: 3,
    unlockRequirement: { type: 'reputation', value: 40 },
    policeRisk: 40,
  },
  {
    id: 'information_broker',
    name: 'Whisper',
    nickname: 'The Eyes',
    profession: 'Information Broker',
    description: 'Runs a network of spies and informants. Knowledge is power.',
    location: 'Unknown',
    services: [
      { id: 'basic_intel', name: 'Basic Intel', description: 'General underworld news', cost: 500, effect: [{ type: 'intel', value: 1 }] },
      { id: 'rival_intel', name: 'Rival Intel', description: 'Detailed info on rival gangs', cost: 3000, effect: [{ type: 'rival_intel', value: 1 }] },
      { id: 'police_intel', name: 'Police Intel', description: 'Know when raids are coming', cost: 5000, effect: [{ type: 'police_intel', value: 1 }] },
      { id: 'secrets', name: 'Personal Secrets', description: 'Dirt on anyone', cost: 10000, effect: [{ type: 'blackmail', value: 1 }] },
    ],
    trust: 35,
    available: true,
    cooldown: 1,
    unlockRequirement: { type: 'reputation', value: 20 },
    policeRisk: 10,
  },
  {
    id: 'fortune_teller',
    name: 'Lucky Liu',
    nickname: 'The Oracle',
    profession: 'Fortune Teller',
    description: 'Temple Street fortune teller. Her predictions are... unsettlingly accurate.',
    location: 'Temple Street',
    services: [
      { id: 'reading', name: 'Fortune Reading', description: 'Glimpse the future', cost: 200, effect: [{ type: 'hint', value: 1 }] },
      { id: 'lucky_charm', name: 'Lucky Charm', description: 'Blessed jade pendant', cost: 1000, duration: 4, effect: [{ type: 'luck', value: 2 }] },
      { id: 'feng_shui', name: 'Feng Shui Consultation', description: 'Arrange your business for prosperity', cost: 5000, effect: [{ type: 'business_income', value: 10 }] },
      { id: 'curse', name: 'Hex Enemy', description: 'Curse your rivals... or is it just bad luck?', cost: 3000, effect: [{ type: 'enemy_luck', value: -3 }] },
    ],
    trust: 60,
    available: true,
    cooldown: 2,
    unlockRequirement: { type: 'week', value: 4 },
    policeRisk: 0,
  },
];

export interface SpecialistState {
  specialists: Specialist[];
  usedThisWeek: string[];
}
