// Random Encounters & Street Events

export interface StreetEncounter {
  id: string;
  type: 'past_victim' | 'old_friend' | 'police_checkpoint' | 'mugging' | 'opportunity' | 'informant' | 'rival_scout' | 'beggar' | 'fortune';
  title: string;
  description: string;
  location: string;
  choices: EncounterChoice[];
  requirements?: { stat: string; value: number };
  timeOfDay?: string[];
  weather?: string[];
}

export interface EncounterChoice {
  id: string;
  text: string;
  requirements?: { stat: string; value: number };
  outcomes: {
    money?: number;
    reputation?: number;
    heat?: number;
    loyalty?: number;
    face?: number;
    relationship?: { npcId: string; value: number };
    unlocks?: string;
    consequence?: string;
  };
  followUp?: string; // ID of follow-up event
}

export const STREET_ENCOUNTERS: StreetEncounter[] = [
  {
    id: 'past_victim',
    type: 'past_victim',
    title: 'A Face from the Past',
    description: 'You recognize a man across the street - someone your crew shook down last month. He sees you too.',
    location: 'random',
    choices: [
      { id: 'ignore', text: 'Walk past without acknowledging', outcomes: {} },
      { id: 'apologize', text: 'Offer a sincere apology', outcomes: { reputation: -5, face: 5 } },
      { id: 'threaten', text: 'Remind him to keep quiet', outcomes: { reputation: 5, heat: 5 } },
      { id: 'compensate', text: 'Give him some money ($500)', outcomes: { money: -500, face: 10, loyalty: 5 } },
    ],
  },
  {
    id: 'old_friend',
    type: 'old_friend',
    title: 'Childhood Friend',
    description: 'An old school friend spots you. He seems nervous about your current reputation.',
    location: 'random',
    choices: [
      { id: 'catch_up', text: 'Buy him a drink and catch up', outcomes: { money: -100, face: 5, consequence: 'May provide useful connections' } },
      { id: 'brush_off', text: 'Pretend you don\'t know him', outcomes: { face: -5 } },
      { id: 'recruit', text: 'Offer him work', outcomes: { money: -500, consequence: 'Possible new crew member' } },
    ],
  },
  {
    id: 'police_checkpoint',
    type: 'police_checkpoint',
    title: 'Police Checkpoint',
    description: 'Police have set up a checkpoint ahead. They\'re checking IDs.',
    location: 'street',
    choices: [
      { id: 'proceed', text: 'Walk through normally', outcomes: { heat: 5 }, requirements: { stat: 'heat', value: 50 } },
      { id: 'detour', text: 'Take a side alley', outcomes: {} },
      { id: 'bribe', text: 'Slip the officer $200', outcomes: { money: -200, consequence: 'Officer may become contact' } },
      { id: 'distraction', text: 'Have crew create a distraction', outcomes: { heat: 10, loyalty: -5 } },
    ],
    timeOfDay: ['morning', 'afternoon'],
  },
  {
    id: 'street_mugging',
    type: 'mugging',
    title: 'Street Mugging',
    description: 'You witness two thugs robbing an old man in an alley.',
    location: 'random',
    choices: [
      { id: 'intervene', text: 'Beat the thugs and save the man', outcomes: { reputation: 10, face: 15, consequence: 'Old man may be connected' } },
      { id: 'recruit', text: 'Offer the thugs jobs', outcomes: { money: -200, consequence: 'Possible recruits' } },
      { id: 'ignore', text: 'Walk away - not your problem', outcomes: { face: -5 } },
      { id: 'rob', text: 'Rob all three of them', outcomes: { money: 300, reputation: -10, heat: 10 } },
    ],
    timeOfDay: ['night', 'after_midnight'],
  },
  {
    id: 'business_opportunity',
    type: 'opportunity',
    title: 'Suspicious Cargo',
    description: 'A nervous dock worker approaches you. He knows of an unguarded shipment tonight.',
    location: 'dock',
    choices: [
      { id: 'accept', text: 'Take the information and plan a heist', outcomes: { consequence: 'Unlocks heist mission' } },
      { id: 'buy', text: 'Pay him for the full details ($1000)', outcomes: { money: -1000, unlocks: 'heist_detailed' } },
      { id: 'decline', text: 'Too risky - decline', outcomes: {} },
      { id: 'interrogate', text: 'Make him tell you everything', outcomes: { reputation: 5, heat: 5, unlocks: 'heist_full' } },
    ],
    timeOfDay: ['night', 'after_midnight'],
  },
  {
    id: 'informant_approach',
    type: 'informant',
    title: 'Nervous Man in Shadows',
    description: 'A man in a raincoat gestures you into an alley. "I have information about the 14K..."',
    location: 'random',
    choices: [
      { id: 'listen', text: 'Hear him out', outcomes: { consequence: 'May be trap or valuable intel' } },
      { id: 'pay', text: 'Pay for the information ($500)', outcomes: { money: -500, unlocks: 'rival_intel' } },
      { id: 'suspicious', text: 'This smells like a setup', outcomes: {} },
      { id: 'capture', text: 'Grab him and find out who sent him', outcomes: { heat: 10, consequence: 'Learn truth' } },
    ],
  },
  {
    id: 'rival_scout',
    type: 'rival_scout',
    title: 'Being Watched',
    description: 'You notice a young man has been following you for three blocks. Rival gang tattoo on his neck.',
    location: 'random',
    choices: [
      { id: 'confront', text: 'Confront him directly', outcomes: { reputation: 10, consequence: 'Possible combat' } },
      { id: 'lose', text: 'Lose him in the crowd', outcomes: {}, requirements: { stat: 'cunning', value: 6 } },
      { id: 'trap', text: 'Lead him into an ambush', outcomes: { reputation: 15, heat: 5, consequence: 'Capture enemy' } },
      { id: 'ignore', text: 'Let him follow - feed false information', outcomes: { consequence: 'Misdirect rivals' } },
    ],
  },
  {
    id: 'fortune_teller',
    type: 'fortune',
    title: 'The Fortune Teller',
    description: 'An old woman on Temple Street calls out to you. "I see great danger in your path... and great opportunity."',
    location: 'temple_street',
    choices: [
      { id: 'reading', text: 'Sit for a reading ($100)', outcomes: { money: -100, consequence: 'Hint about upcoming event' } },
      { id: 'elaborate', text: 'Pay for an elaborate reading ($500)', outcomes: { money: -500, unlocks: 'fortune_detailed' } },
      { id: 'scoff', text: 'Scoff and walk away', outcomes: { consequence: 'Bad luck?' } },
    ],
  },
];

// Grudges & Debts System
export interface Grudge {
  id: string;
  type: 'grudge' | 'debt';
  fromEntity: { type: 'player' | 'npc' | 'faction'; id: string; name: string };
  toEntity: { type: 'player' | 'npc' | 'faction'; id: string; name: string };
  reason: string;
  severity: 'minor' | 'moderate' | 'major' | 'blood';
  weekCreated: number;
  resolved: boolean;
  resolutionOptions: string[];
}

export interface ScarsAndInjuries {
  scars: { name: string; description: string; source: string; weekReceived: number }[];
  permanentEffects: { stat: string; change: number; source: string }[];
}
