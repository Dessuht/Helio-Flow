import { PlayerCharacter } from './character';

export type Rank = 
  | 'Street Thug'
  | 'Enforcer'
  | 'Soldier'
  | 'Red Pole'
  | 'Straw Sandal'
  | 'Incense Master'
  | 'Dragon Head'
  | 'Mountain Lord';

export type ActionCategory = 'operations' | 'crew' | 'family' | 'expansion';

export interface GameAction {
  id: string;
  name: string;
  description: string;
  category: ActionCategory;
  riskLevel: 'low' | 'medium' | 'high';
  cost?: number;
  rewards?: {
    money?: number;
    reputation?: number;
    loyalty?: number;
  };
  successChance?: number;
  statBonus?: string;
}

export type TileType = 'prosperous' | 'risky' | 'neutral' | 'controlled' | 'rival';

export type RivalFaction = '14K' | 'Wo Shing Wo' | 'Big Circle Boys' | 'none';

export type PropertyType = 'nightclub' | 'karaoke' | 'mahjong' | 'restaurant' | 'market' | 'gambling_den' | 'massage_parlor' | 'house' | 'warehouse' | 'office';

export interface Property {
  id: string;
  type: PropertyType;
  name: string;
  level: number; // 1-3
  weeklyIncome: number; // For businesses
  recruitmentBonus: number; // % easier to recruit for businesses
  cost: number; // Initial purchase cost
  upkeep: number; // Weekly upkeep
  benefits: string[]; // Description of benefits (e.g., "+5 stress relief", "+1 crew capacity")
}

export interface District {
  id: string;
  name: string;
  type: TileType;
  wealth: number;
  stability: number;
  heat: number;
  controlPercent: number;
  rivalPresence: number;
  rivalFaction?: RivalFaction;
  explored?: boolean;
  // Turf upgrade system
  level?: number; // 1-5, affects income multiplier
  properties?: Property[]; // Changed from businesses to properties
}

export interface CrewMember {
  id: string;
  name: string;
  role: 'Bruiser' | 'Enforcer' | 'Ear' | 'Soldier' | 'Ghost' | 'Knife' | 'Right Hand' | 'Scout' | 'Driver' | 'Medic' | 'Fixer' | 'Hacker' | 'Advisor' | 'Weapons Expert' | 'Runner' | 'Lookout';
  loyalty: number;
  fear: number;
  skill: number;
  upkeep: number;
  trait?: string;
  hp?: number;
  maxHp?: number;
  missionCooldown?: number; // weeks until can be sent on mission again
  isRightHand?: boolean; // Special companion with deep relationship mechanics
  relationship?: {
    trust: number; // 0-100
    respect: number; // 0-100
    secrets: string[];
    betrayalRisk: number; // 0-100
  };
}

// Army-based combat system
export interface Soldier {
  id: string;
  name: string;
  skill: number; // Combat effectiveness 1-100
  loyalty: number;
  perks: SoldierPerk[];
  status: 'ready' | 'injured' | 'recovering';
}

export interface SoldierPerk {
  id: string;
  name: string;
  description: string;
  combatBonus: number;
  moraleBonus: number;
}

export interface ArmyState {
  soldiers: number; // Total soldier count
  soldierQuality: number; // Average quality 1-100
  morale: number; // Army morale 0-100
  perks: SoldierPerk[]; // Army-wide perks
  maxSoldiers: number; // Capacity based on rank/businesses
}

export type BattleOutcome = 'victory' | 'narrow_victory' | 'defeat' | 'retreat';

export interface BattleResult {
  outcome: BattleOutcome;
  victory: boolean; // kept for backwards compat
  playerCasualties: number;
  enemyCasualties: number;
  messages: string[];
  heatGained: number;
  retaliationChance: number; // % chance of follow-up attack
  rewards?: {
    money: number;
    reputation: number;
    territoryGained?: string;
  };
  consequences?: {
    crewInjured?: string[];
    arrestRisk?: number;
    rivalInfluenceChange?: number;
    reputationLoss?: number;
  };
}

export interface RivalIntervention {
  willIntervene: boolean;
  reason: string;
  rivalFaction: RivalFaction;
  rivalStrength: number;
  rivalCaptain: string;
}

export interface BattleModifier {
  name: string;
  description: string;
  playerBonus: number;
  enemyBonus: number;
  source: 'territory' | 'morale' | 'equipment' | 'loyalty' | 'perk';
}

export interface PreBattleState {
  playerArmy: ArmyState;
  enemyArmy: {
    faction: RivalFaction;
    soldiers: number;
    quality: number;
    morale: number;
    captain: string;
  };
  modifiers: BattleModifier[];
  predictedOutcome: 'likely_victory' | 'uncertain' | 'likely_defeat';
  stakes: {
    propertyAtRisk?: string;
    estimatedCasualties: { min: number; max: number };
    heatGain: number;
  };
}

export interface FamilyMember {
  id: string;
  name: string;
  title: string;
  relationship: number;
  influence: number;
  trait?: string;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  type: 'warning' | 'opportunity' | 'neutral' | 'danger';
  timestamp: number;
  choices?: EventChoice[];
  statCheck?: {
    stat: string;
    difficulty: number;
  };
}

export interface EventChoice {
  id: string;
  text: string;
  outcome: {
    money?: number;
    reputation?: number;
    loyalty?: number;
    heat?: number;
  };
  requiredStat?: {
    stat: string;
    minValue: number;
  };
}

export type CombatUnitType = 'player_leader' | 'bruiser' | 'gunman' | 'scout' | 'medic' | 'enforcer' | 'soldier' | 'training_dummy' | 'rival_thug' | 'rival_enforcer' | 'rival_leader';

export interface CombatUnit {
  id: string;
  name: string;
  unitType: CombatUnitType; // Added unitType
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  morale: number;
  position: { x: number; y: number };
  isEnemy: boolean;
  hasActed: boolean;
}

export interface CombatState {
  active: boolean;
  turn: number;
  playerUnits: CombatUnit[];
  enemyUnits: CombatUnit[];
  selectedUnit: string | null;
  combatLog: string[];
  reward?: {
    money: number;
    reputation: number;
  };
  targetDistrict?: District; // Added targetDistrict here
}

export interface Objective {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  reward: {
    money?: number;
    reputation?: number;
    type?: string;
    value?: number;
  };
  completed: boolean;
}

export interface WeekHistoryEntry {
  week: number;
  actions: { name: string; success: boolean; reward?: string }[];
  events: string[];
  moneyChange: number;
  reputationChange: number;
  worldEvents: string[];
}

export interface GameState {
  week: number;
  rank: Rank;
  actionsRemaining: number;
  money: number;
  bankBalance: number; // Safe money in bank
  reputation: number;
  heat: number;
  loyalty: number;
  crew: CrewMember[];
  family: FamilyMember[];
  districts: District[];
  events: GameEvent[];
  activeEvent: GameEvent | null;
  combat: CombatState | null;
  selectedDistrict: District | null;
  character: PlayerCharacter | null;
  objectives: Objective[];
  totalKills: number;
  territoriesClaimed: number;
  actionsCompleted: number;
  // Extended state for free activities
  weekHistory: WeekHistoryEntry[];
  currentWeekActions: { name: string; success: boolean; reward?: string }[];
  // Army system
  army: ArmyState;
  rightHandMan: CrewMember | null;
  hasUnlockedRightHand: boolean;
  hasUnlockedSoldiers: boolean;
}

export const RANK_ACTIONS: Record<Rank, number> = {
  'Street Thug': 1,
  'Enforcer': 2,
  'Soldier': 3,
  'Red Pole': 4,
  'Straw Sandal': 5,
  'Incense Master': 5,
  'Dragon Head': 6,
  'Mountain Lord': 6,
};

export const RANK_PROGRESSION: { rank: Rank; requiredRep: number }[] = [
  { rank: 'Street Thug', requiredRep: 0 },
  { rank: 'Enforcer', requiredRep: 10 },
  { rank: 'Soldier', requiredRep: 25 },
  { rank: 'Red Pole', requiredRep: 50 },
  { rank: 'Straw Sandal', requiredRep: 100 },
  { rank: 'Incense Master', requiredRep: 200 },
  { rank: 'Dragon Head', requiredRep: 400 },
  { rank: 'Mountain Lord', requiredRep: 800 },
];

export type GameTab = 'dashboard' | 'territory' | 'crew' | 'family' | 'combat' | 'phone';