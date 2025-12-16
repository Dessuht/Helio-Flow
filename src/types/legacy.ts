// Endgame & Legacy System

export type EndingType = 
  | 'dragon_head_victory'    // Become Dragon Head
  | 'mountain_lord_victory'  // Ultimate victory
  | 'betrayal_ending'        // Betrayed by crew/family
  | 'police_ending'          // Arrested by police
  | 'icac_ending'            // ICAC investigation succeeds
  | 'assassination_ending'   // Killed by rivals
  | 'exile_ending'           // Forced to flee Hong Kong
  | 'reform_ending'          // Leave the life voluntarily
  | 'handover_ending';       // Outcome based on handover position

export interface GameEnding {
  type: EndingType;
  title: string;
  description: string;
  epilogueItems: EpilogueItem[];
  unlocksForNextGame: string[];
  score: number;
}

export interface EpilogueItem {
  character: string;
  fate: string;
  reason: string;
}

// Ending Definitions
export const ENDINGS: Record<EndingType, { title: string; description: string }> = {
  dragon_head_victory: {
    title: 'The Dragon Rises',
    description: 'You have become the Dragon Head of Sun Yee On. Hong Kong bows before your power.',
  },
  mountain_lord_victory: {
    title: 'Legend of the Mountain',
    description: 'You have united the families under your banner. Your name will be spoken in whispers for generations.',
  },
  betrayal_ending: {
    title: 'Blood in the Water',
    description: 'Those closest to you plunged the knife deepest. Trust no one.',
  },
  police_ending: {
    title: 'Behind Bars',
    description: 'The law finally caught up. You will grow old in Stanley Prison.',
  },
  icac_ending: {
    title: 'Nowhere to Hide',
    description: 'ICAC built an airtight case. Your empire crumbles as the trial begins.',
  },
  assassination_ending: {
    title: 'The Final Price',
    description: 'You lived by the sword. You die by it.',
  },
  exile_ending: {
    title: 'The Long Goodbye',
    description: 'Hong Kong is no longer safe. You board a plane, never to return.',
  },
  reform_ending: {
    title: 'A Different Path',
    description: 'You chose to leave the life. Whether for love, redemption, or simply survival.',
  },
  handover_ending: {
    title: 'A New Era',
    description: 'The handover changed everything. Your fate depends on which side of history you chose.',
  },
};

// Character Epilogue Templates
export const EPILOGUE_TEMPLATES = {
  crew_loyal: '{name} remained by your side until the end. They now run operations in {district}.',
  crew_betrayed: '{name} turned against you when the pressure mounted. They were found dead a week later.',
  crew_fled: '{name} saw the writing on the wall and fled to {destination}.',
  romance_together: '{name} stands beside you, a partner in all things.',
  romance_abandoned: '{name} left when they realized what you truly were.',
  romance_dead: '{name} paid the ultimate price for loving you.',
  rival_destroyed: 'The {faction} is no more. Their leaders are dead or imprisoned.',
  rival_allied: 'The {faction} now operates under your protection.',
  rival_dominant: 'The {faction} rose to power in your absence.',
};

// Legacy System - New Game+
export interface LegacyUnlock {
  id: string;
  name: string;
  description: string;
  requirement: { type: string; value: number };
  benefit: { type: string; value: number | string };
}

export const LEGACY_UNLOCKS: LegacyUnlock[] = [
  { id: 'veteran_start', name: 'Veteran Start', description: 'Start with +$5000', requirement: { type: 'complete_game', value: 1 }, benefit: { type: 'starting_money', value: 5000 } },
  { id: 'street_cred', name: 'Street Credibility', description: 'Start with +20 reputation', requirement: { type: 'dragon_head_victory', value: 1 }, benefit: { type: 'starting_reputation', value: 20 } },
  { id: 'old_guard_origin', name: 'New Origin: Old Guard', description: 'Play as a retired triad returning', requirement: { type: 'complete_game', value: 3 }, benefit: { type: 'unlock_origin', value: 'old_guard' } },
  { id: 'undercover_origin', name: 'New Origin: Undercover Cop', description: 'Play as a cop infiltrating the triads', requirement: { type: 'police_ending', value: 1 }, benefit: { type: 'unlock_origin', value: 'undercover' } },
  { id: 'hard_mode', name: 'Hard Mode', description: 'Unlock Nightmare difficulty', requirement: { type: 'mountain_lord_victory', value: 1 }, benefit: { type: 'unlock_difficulty', value: 'nightmare' } },
  { id: 'lucky_jade', name: 'Lucky Jade Pendant', description: 'Start with +2 Luck', requirement: { type: 'total_money_earned', value: 500000 }, benefit: { type: 'starting_stat', value: 'luck:2' } },
  { id: 'family_heirloom', name: 'Family Heirloom', description: 'Start with secret weapon', requirement: { type: 'kills', value: 50 }, benefit: { type: 'starting_item', value: 'dragon_blade' } },
];

// Legacy State
export interface LegacyState {
  gamesCompleted: number;
  endings: { type: EndingType; count: number }[];
  totalMoneyEarned: number;
  totalKills: number;
  totalWeeksSurvived: number;
  unlockedContent: string[];
}

// Score Calculation
export interface ScoreBreakdown {
  baseScore: number;
  wealthBonus: number;
  reputationBonus: number;
  territoryBonus: number;
  survivalBonus: number;
  styleBonus: number;
  penalties: { reason: string; value: number }[];
  totalScore: number;
}
