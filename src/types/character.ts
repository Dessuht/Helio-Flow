export interface StartingCrew {
  name: string;
  role: string;
  loyalty: number;
  skill: number;
  description: string;
}

export interface OriginAbility {
  id: string;
  name: string;
  description: string;
  cooldown: number; // weeks
  effect: string;
}

export interface OriginEvent {
  id: string;
  title: string;
  description: string;
  triggerWeek: number;
  choices: {
    text: string;
    outcome: string;
    effect: { type: string; value: number }[];
  }[];
}

export interface OriginObjective {
  id: string;
  title: string;
  description: string;
  target: number;
  reward: { type: string; value: number };
}

export interface CharacterOrigin {
  id: string;
  name: string;
  description: string;
  icon: string;
  bonuses: {
    stat: string;
    value: number;
  }[];
  startingMoney: number;
  startingReputation: number;
  startingRank: 'Street Thug' | 'Red Pole'; // Origin-dependent starting rank
  // Unique playthrough elements
  startingCrew: StartingCrew[];
  specialAbility: OriginAbility;
  uniqueEvents: OriginEvent[];
  originObjectives: OriginObjective[];
  startingDistrict: string;
  narrativeIntro: string;
}

export interface CharacterTrait {
  id: string;
  name: string;
  description: string;
  effect: string;
  category: 'combat' | 'social' | 'business' | 'survival';
}

export interface CharacterStats {
  strength: number;
  intimidation: number;
  charisma: number;
  cunning: number;
  luck: number;
}

export interface PlayerCharacter {
  name: string;
  nickname: string;
  origin: CharacterOrigin;
  stats: CharacterStats;
  traits: CharacterTrait[];
  backstory: string;
  appearance: {
    avatar: number;
    style: 'traditional' | 'modern' | 'street' | 'sharp';
  };
}

export const CHARACTER_ORIGINS: CharacterOrigin[] = [
  {
    id: 'street_orphan',
    name: 'Street Orphan',
    description: 'Raised in the alleys of Kowloon, you learned to survive by your wits. The streets taught you everything.',
    icon: '🏚️',
    bonuses: [
      { stat: 'cunning', value: 3 },
      { stat: 'luck', value: 2 },
    ],
    startingMoney: 2000,
    startingReputation: 10,
    startingRank: 'Street Thug',
    startingDistrict: 'kowloon',
    narrativeIntro: 'The rain never stops in Kowloon. You grew up in its maze of alleys, learning to pick pockets before you could read. Now, at 25, you\'re ready to stop surviving and start conquering.',
    startingCrew: [
      { name: 'Little Mouse', role: 'Scout', loyalty: 85, skill: 60, description: 'Your childhood friend. Small but quick.' },
      { name: 'Broken Nose', role: 'Muscle', loyalty: 70, skill: 50, description: 'A fellow orphan. Owes you his life.' },
    ],
    specialAbility: {
      id: 'street_smarts',
      name: 'Street Smarts',
      description: 'Your knowledge of back alleys lets you escape any situation',
      cooldown: 3,
      effect: 'Automatically escape failed operations without heat gain',
    },
    uniqueEvents: [
      {
        id: 'orphanage_debt',
        title: 'Debt to the Past',
        description: 'The orphanage that raised you is being extorted by local thugs. The old caretaker begs for help.',
        triggerWeek: 4,
        choices: [
          { text: 'Help them for free', outcome: 'You gain loyal recruits from grateful orphans', effect: [{ type: 'crew', value: 2 }, { type: 'reputation', value: 15 }] },
          { text: 'Demand payment', outcome: 'Business is business. They scrape together what they can.', effect: [{ type: 'money', value: 1500 }] },
          { text: 'Ignore them', outcome: 'The past is dead. Focus on the future.', effect: [{ type: 'heat', value: -5 }] },
        ],
      },
    ],
    originObjectives: [
      { id: 'rise_from_nothing', title: 'Rise From Nothing', description: 'Accumulate $50,000 from street-level operations', target: 50000, reward: { type: 'trait', value: 1 } },
      { id: 'street_king', title: 'King of the Streets', description: 'Control 3 districts', target: 3, reward: { type: 'reputation', value: 50 } },
    ],
  },
  {
    id: 'family_legacy',
    name: 'Family Legacy',
    description: 'Born into the life. Your father was a Red Pole, your grandfather a Dragon Head. Blood runs deep.',
    icon: '🐉',
    bonuses: [
      { stat: 'intimidation', value: 2 },
      { stat: 'charisma', value: 3 },
    ],
    startingMoney: 8000,
    startingReputation: 35,
    startingRank: 'Red Pole',
    startingDistrict: 'central',
    narrativeIntro: 'Your family name opens doors and closes mouths. But your father\'s recent death has left a power vacuum. Your uncles circle like sharks. It\'s time to claim what\'s yours by blood.',
    startingCrew: [
      { name: 'Uncle Chen', role: 'Advisor', loyalty: 60, skill: 80, description: 'Your father\'s brother. Ambitious but useful.' },
      { name: 'Ah Wing', role: 'Enforcer', loyalty: 90, skill: 70, description: 'Served your father. Now serves you.' },
      { name: 'Fat Boy', role: 'Driver', loyalty: 85, skill: 55, description: 'Family friend since childhood.' },
    ],
    specialAbility: {
      id: 'blood_authority',
      name: 'Blood Authority',
      description: 'Your family name commands respect across all territories',
      cooldown: 4,
      effect: '+50% success on diplomacy actions for one week',
    },
    uniqueEvents: [
      {
        id: 'uncles_betrayal',
        title: 'Family Politics',
        description: 'Uncle Chen is secretly meeting with rival families. Your informant brings evidence of a plot.',
        triggerWeek: 6,
        choices: [
          { text: 'Confront him publicly', outcome: 'A show of strength. Some family members are impressed, others afraid.', effect: [{ type: 'intimidation', value: 5 }, { type: 'reputation', value: 10 }] },
          { text: 'Remove him quietly', outcome: 'He disappears. No one asks questions.', effect: [{ type: 'heat', value: 10 }, { type: 'crew', value: -1 }] },
          { text: 'Use him as double agent', outcome: 'Feed false information through him to your enemies.', effect: [{ type: 'cunning', value: 3 }] },
        ],
      },
    ],
    originObjectives: [
      { id: 'honor_father', title: 'Honor Your Father', description: 'Eliminate or absorb 2 rival organizations', target: 2, reward: { type: 'specialCrew', value: 1 } },
      { id: 'family_empire', title: 'Dynasty', description: 'Reach Dragon Head rank', target: 1, reward: { type: 'money', value: 100000 } },
    ],
  },
  {
    id: 'former_cop',
    name: 'Former Cop',
    description: 'You walked both sides of the law. Now you bring your knowledge of police tactics to the underworld.',
    icon: '🔫',
    bonuses: [
      { stat: 'cunning', value: 3 },
      { stat: 'strength', value: 2 },
    ],
    startingMoney: 5000,
    startingReputation: 20,
    startingRank: 'Street Thug',
    startingDistrict: 'wan_chai',
    narrativeIntro: 'Fifteen years on the force. You saw the corruption, took the bribes, looked the other way. Then they framed you to cover their tracks. Now you\'ll build what they couldn\'t destroy.',
    startingCrew: [
      { name: 'Sergeant Wong', role: 'Informant', loyalty: 75, skill: 85, description: 'Your old partner. Still on the inside.' },
      { name: 'Tommy Gun', role: 'Weapons Expert', loyalty: 80, skill: 75, description: 'Former SWAT. Discharged same time as you.' },
    ],
    specialAbility: {
      id: 'police_intel',
      name: 'Inside Information',
      description: 'Your contacts warn you before police operations',
      cooldown: 2,
      effect: 'Reduce heat by 25 points instantly',
    },
    uniqueEvents: [
      {
        id: 'old_partner',
        title: 'Ghost from the Force',
        description: 'Your former captain, the one who framed you, is now investigating your operations personally.',
        triggerWeek: 5,
        choices: [
          { text: 'Gather evidence against him', outcome: 'Time to fight corruption with exposure.', effect: [{ type: 'heat', value: -20 }, { type: 'reputation', value: 20 }] },
          { text: 'Bribe him', outcome: 'Everyone has a price. Even him.', effect: [{ type: 'money', value: -5000 }, { type: 'heat', value: -30 }] },
          { text: 'Eliminate the threat', outcome: 'Permanent solution. Major heat.', effect: [{ type: 'heat', value: 40 }, { type: 'reputation', value: 30 }] },
        ],
      },
    ],
    originObjectives: [
      { id: 'clean_house', title: 'Clean House', description: 'Complete 10 operations without getting caught', target: 10, reward: { type: 'ability', value: 1 } },
      { id: 'revenge', title: 'Revenge', description: 'Reduce heat to 0 three times', target: 3, reward: { type: 'crew', value: 2 } },
    ],
  },
  {
    id: 'businessman',
    name: 'Failed Businessman',
    description: 'Your legitimate business collapsed. Now you use those same skills to build an empire of a different kind.',
    icon: '💼',
    bonuses: [
      { stat: 'charisma', value: 3 },
      { stat: 'cunning', value: 2 },
    ],
    startingMoney: 10000,
    startingReputation: 5,
    startingRank: 'Street Thug',
    startingDistrict: 'tsim_sha_tsui',
    narrativeIntro: 'Three restaurants, two nightclubs, one property development. All gone when your partner fled with the money. The banks won\'t help. The law won\'t help. But you know other ways.',
    startingCrew: [
      { name: 'Lisa Wong', role: 'Accountant', loyalty: 95, skill: 90, description: 'Your CFO. Stayed when everyone else left.' },
      { name: 'Big Tony', role: 'Bouncer', loyalty: 80, skill: 60, description: 'Former club security. Knows the nightlife.' },
    ],
    specialAbility: {
      id: 'money_laundering',
      name: 'Clean Books',
      description: 'Your business expertise makes money harder to trace',
      cooldown: 4,
      effect: 'All income this week generates 0 heat',
    },
    uniqueEvents: [
      {
        id: 'former_partner',
        title: 'The Traitor Returns',
        description: 'Your former business partner who stole everything is back in Hong Kong, flaunting wealth at high-end clubs.',
        triggerWeek: 7,
        choices: [
          { text: 'Kidnap and interrogate', outcome: 'Find out where he hid the money.', effect: [{ type: 'money', value: 25000 }, { type: 'heat', value: 20 }] },
          { text: 'Ruin him financially', outcome: 'Use your connections to destroy his new ventures.', effect: [{ type: 'reputation', value: 25 }] },
          { text: 'Make him work for you', outcome: 'His skills are valuable. Keep enemies closer.', effect: [{ type: 'crew', value: 1 }, { type: 'income', value: 500 }] },
        ],
      },
    ],
    originObjectives: [
      { id: 'rebuild_empire', title: 'Rebuild the Empire', description: 'Earn $100,000 total income', target: 100000, reward: { type: 'business', value: 1 } },
      { id: 'legitimate_front', title: 'Legitimate Front', description: 'Own 5 business fronts', target: 5, reward: { type: 'heat', value: -50 } },
    ],
  },
  {
    id: 'fighter',
    name: 'Underground Fighter',
    description: 'You made your name in illegal fighting pits. Your fists opened doors that money couldn\'t.',
    icon: '👊',
    bonuses: [
      { stat: 'strength', value: 4 },
      { stat: 'intimidation', value: 1 },
    ],
    startingMoney: 3000,
    startingReputation: 25,
    startingRank: 'Street Thug',
    startingDistrict: 'mong_kok',
    narrativeIntro: 'They called you "Iron Dragon" in the pits. 47 fights, 47 wins. But fighting for others\' profit gets old. Now you fight for yourself, and the prize is an empire.',
    startingCrew: [
      { name: 'Coach Ma', role: 'Trainer', loyalty: 90, skill: 70, description: 'Trained you since you were 16. Like a father.' },
      { name: 'Razor', role: 'Fighter', loyalty: 85, skill: 80, description: 'Your sparring partner. Deadly with a blade.' },
      { name: 'The Doc', role: 'Medic', loyalty: 75, skill: 85, description: 'Patched you up after every fight.' },
    ],
    specialAbility: {
      id: 'iron_dragon',
      name: 'Iron Dragon',
      description: 'Your fighting reputation precedes you',
      cooldown: 3,
      effect: 'Auto-win one combat encounter this week',
    },
    uniqueEvents: [
      {
        id: 'championship_fight',
        title: 'One Last Fight',
        description: 'The underground circuit offers you a comeback fight. Win, and you\'ll have funds and fame. Lose, and you\'ll lose more than the match.',
        triggerWeek: 3,
        choices: [
          { text: 'Accept the fight', outcome: 'Step back into the ring one more time.', effect: [{ type: 'money', value: 15000 }, { type: 'reputation', value: 20 }] },
          { text: 'Refuse - fix the fight', outcome: 'Bet against yourself, throw the match.', effect: [{ type: 'money', value: 30000 }, { type: 'reputation', value: -15 }] },
          { text: 'Take over the circuit', outcome: 'Why fight when you can own the whole operation?', effect: [{ type: 'income', value: 1000 }, { type: 'heat', value: 15 }] },
        ],
      },
    ],
    originObjectives: [
      { id: 'undefeated', title: 'Undefeated', description: 'Win 10 combat encounters', target: 10, reward: { type: 'strength', value: 3 } },
      { id: 'fight_club', title: 'Fight Club', description: 'Recruit 5 combat-specialized crew members', target: 5, reward: { type: 'specialCrew', value: 1 } },
    ],
  },
];

export const CHARACTER_TRAITS: CharacterTrait[] = [
  // Combat
  { id: 'iron_fist', name: 'Iron Fist', description: 'Your punches hit harder', effect: '+20% combat damage', category: 'combat' },
  { id: 'quick_reflexes', name: 'Quick Reflexes', description: 'First to act in combat', effect: '+2 speed in combat', category: 'combat' },
  { id: 'intimidating', name: 'Intimidating Presence', description: 'Enemies think twice', effect: 'Enemies have lower morale', category: 'combat' },
  
  // Social
  { id: 'silver_tongue', name: 'Silver Tongue', description: 'You could sell ice to eskimos', effect: 'Better negotiation outcomes', category: 'social' },
  { id: 'connected', name: 'Well Connected', description: 'You know people who know people', effect: 'Access to special contacts', category: 'social' },
  { id: 'respected', name: 'Respected', description: 'Your word carries weight', effect: '+5 starting reputation', category: 'social' },
  
  // Business
  { id: 'shrewd', name: 'Shrewd Businessman', description: 'Every dollar stretches further', effect: '10% discount on all costs', category: 'business' },
  { id: 'collector', name: 'Efficient Collector', description: 'You always get what\'s owed', effect: '+15% income from rackets', category: 'business' },
  { id: 'investor', name: 'Smart Investor', description: 'Your money works for you', effect: 'Passive income bonus', category: 'business' },
  
  // Survival
  { id: 'lucky', name: 'Born Lucky', description: 'Fortune favors you', effect: 'Better random event outcomes', category: 'survival' },
  { id: 'survivor', name: 'Street Survivor', description: 'You\'ve been through worse', effect: 'Reduced heat gain', category: 'survival' },
  { id: 'ghost', name: 'Ghost', description: 'You know how to disappear', effect: 'Can escape bad situations easier', category: 'survival' },
];

export const AVATAR_OPTIONS = [
  { id: 1, label: 'The Boss' },
  { id: 2, label: 'The Veteran' },
  { id: 3, label: 'The Young Gun' },
  { id: 4, label: 'The Strategist' },
  { id: 5, label: 'The Enforcer' },
  { id: 6, label: 'The Shadow' },
];

export const STYLE_OPTIONS: { id: PlayerCharacter['appearance']['style']; label: string; description: string }[] = [
  { id: 'traditional', label: 'Traditional', description: 'Classic triad attire - respect for the old ways' },
  { id: 'modern', label: 'Modern', description: 'Sharp suits and designer wear' },
  { id: 'street', label: 'Street', description: 'Casual, blend in with the crowd' },
  { id: 'sharp', label: 'Sharp', description: 'Flashy and intimidating' },
];
