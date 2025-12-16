// Police System Types

export interface PoliceOfficer {
  id: string;
  name: string;
  rank: 'Constable' | 'Sergeant' | 'Inspector' | 'Superintendent' | 'Commissioner';
  department: 'uniformed' | 'cid' | 'organized_crime' | 'icac';
  
  // Corruption
  corruption: number; // 0-100 (100 = fully corrupt, 0 = incorruptible)
  bribeAmount: number; // HKD to buy them off
  isBribed: boolean;
  
  // Personality
  motivation: 'justice' | 'money' | 'power' | 'family' | 'revenge';
  personality: 'aggressive' | 'methodical' | 'lazy' | 'ambitious' | 'by_the_book';
  
  // Tracking player
  suspicion: number; // 0-100 how much they suspect you
  evidence: number; // 0-100 how much evidence against you
  
  // Personal
  familyVulnerable: boolean;
  hasDebt: boolean;
  secretVice?: string;
  
  // Status
  isActive: boolean;
  assignedDistrict?: string;
}

export interface ICACInvestigation {
  id: string;
  name: string;
  target: 'player' | 'rival' | 'police_corruption';
  intensity: number; // 1-10
  progress: number; // 0-100
  weeksActive: number;
  evidence: string[];
  witnesses: string[];
  canBeBribed: false; // ICAC cannot be bribed
}

export interface UndercoverCop {
  crewMemberId: string;
  handler: string;
  infiltrationWeek: number;
  intelGathered: string[];
  exposureRisk: number; // 0-100
  mission: 'gather_intel' | 'build_case' | 'turn_members' | 'assassinate';
}

export interface PoliceOperation {
  id: string;
  type: 'raid' | 'surveillance' | 'arrest_warrant' | 'roadblock' | 'informant_meeting';
  district: string;
  week: number;
  officers: string[];
  target: 'general' | 'specific_player' | 'specific_rival';
  tipped: boolean; // Player has been tipped off
}

// Police System State
export interface PoliceState {
  officers: PoliceOfficer[];
  icacInvestigations: ICACInvestigation[];
  undercoverCops: UndercoverCop[];
  activeOperations: PoliceOperation[];
  weeklyBudget: number;
  publicPressure: number; // 0-100 pressure to crack down
  crackdownActive: boolean;
}

// Initial Police Officers
export const INITIAL_POLICE: PoliceOfficer[] = [
  {
    id: 'po1',
    name: 'Inspector James Liu',
    rank: 'Inspector',
    department: 'organized_crime',
    corruption: 60,
    bribeAmount: 10000,
    isBribed: false,
    motivation: 'money',
    personality: 'methodical',
    suspicion: 20,
    evidence: 0,
    familyVulnerable: true,
    hasDebt: true,
    secretVice: 'gambling',
    isActive: true,
    assignedDistrict: 'wan_chai',
  },
  {
    id: 'po2',
    name: 'Superintendent Sarah Chen',
    rank: 'Superintendent',
    department: 'organized_crime',
    corruption: 5,
    bribeAmount: 0, // Cannot be bribed
    isBribed: false,
    motivation: 'justice',
    personality: 'aggressive',
    suspicion: 35,
    evidence: 10,
    familyVulnerable: false,
    hasDebt: false,
    isActive: true,
  },
  {
    id: 'po3',
    name: 'Sergeant Fat Wong',
    rank: 'Sergeant',
    department: 'uniformed',
    corruption: 90,
    bribeAmount: 2000,
    isBribed: true, // Already on payroll
    motivation: 'money',
    personality: 'lazy',
    suspicion: 0,
    evidence: 0,
    familyVulnerable: false,
    hasDebt: true,
    secretVice: 'opium',
    isActive: true,
    assignedDistrict: 'mong_kok',
  },
  {
    id: 'po4',
    name: 'Inspector Michael Tam',
    rank: 'Inspector',
    department: 'icac',
    corruption: 0,
    bribeAmount: 0,
    isBribed: false,
    motivation: 'justice',
    personality: 'by_the_book',
    suspicion: 15,
    evidence: 5,
    familyVulnerable: true,
    hasDebt: false,
    isActive: true,
  },
];

// Police Actions
export interface PoliceAction {
  id: string;
  name: string;
  description: string;
  cost: number;
  target: 'officer' | 'operation' | 'evidence';
  successChance: number;
  consequences: {
    success: string;
    failure: string;
  };
}

export const POLICE_ACTIONS: PoliceAction[] = [
  { id: 'bribe', name: 'Bribe Officer', description: 'Pay off a corrupt cop', cost: 0, target: 'officer', successChance: 80, consequences: { success: 'Officer is now on payroll', failure: 'Officer reports the bribe attempt' } },
  { id: 'blackmail', name: 'Blackmail Officer', description: 'Use their secrets against them', cost: 0, target: 'officer', successChance: 60, consequences: { success: 'Officer does your bidding', failure: 'Officer becomes hostile' } },
  { id: 'tip_operation', name: 'Get Tipped Off', description: 'Pay for advance warning of operations', cost: 5000, target: 'operation', successChance: 70, consequences: { success: 'You know where and when', failure: 'False information' } },
  { id: 'destroy_evidence', name: 'Destroy Evidence', description: 'Break into evidence locker', cost: 10000, target: 'evidence', successChance: 40, consequences: { success: 'Evidence destroyed', failure: 'Caught in the act' } },
  { id: 'frame_rival', name: 'Frame Rival', description: 'Plant evidence against a rival gang', cost: 15000, target: 'operation', successChance: 50, consequences: { success: 'Police raid rival', failure: 'Trail leads back to you' } },
];
