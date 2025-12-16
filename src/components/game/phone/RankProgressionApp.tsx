import { Crown, Target, Star, ChevronRight, Gift, Sword, Users, TrendingUp, Lock } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Rank } from '@/types/game';
import { FAMILY_HIERARCHY } from '@/types/factions';

interface RankProgressionAppProps {
  currentRank: Rank;
  reputation: number;
  familyName: string;
  onAcceptMission?: (missionId: string) => void;
}

const RANK_ORDER: Rank[] = [
  'Street Thug',
  'Enforcer',
  'Soldier',
  'Red Pole',
  'Straw Sandal',
  'Incense Master',
  'Dragon Head',
  'Mountain Lord',
];

const RANK_REQUIREMENTS: Record<Rank, { reputation: number; description: string; unlocks: string[] }> = {
  'Street Thug': { reputation: 0, description: 'Prove yourself to the family by taking on small tasks and earning respect on the streets.', unlocks: ['Basic jobs', 'Family meetings'] },
  'Enforcer': { reputation: 10, description: 'Gain enough street cred to lead small crews and enforce discipline.', unlocks: ['Lead small crews', 'Basic crew management'] },
  'Soldier': { reputation: 25, description: 'Command a small force of loyal soldiers and expand your influence.', unlocks: ['Recruit soldiers', 'Territory scouting'] },
  'Red Pole': { reputation: 50, description: 'Lead fighters and enforce discipline, becoming a trusted lieutenant.', unlocks: ['Right Hand Man', 'Family favors', 'Special missions'] },
  'Straw Sandal': { reputation: 100, description: 'Act as a diplomatic liaison between families, a master diplomat.', unlocks: ['Rival negotiations', 'Territory claims'] },
  'Incense Master': { reputation: 200, description: 'Keeper of traditions and rituals, overseeing important ceremonies.', unlocks: ['Initiation ceremonies', 'Higher income', 'Elder council access'] },
  'Dragon Head': { reputation: 400, description: 'Lead the entire family, making major decisions that shape its future.', unlocks: ['Family control', 'Major decisions', 'War declarations'] },
  'Mountain Lord': { reputation: 800, description: 'Guide multiple families, maintaining peace and order across the region.', unlocks: ['Alliance leader', 'Regional control', 'Legendary status'] },
};

const RANK_MISSIONS: Record<Rank, { id: string; name: string; description: string; reward: string }[]> = {
  'Street Thug': [
    { id: 'st_1', name: 'Prove Your Worth', description: 'Complete 3 successful jobs', reward: '+50 reputation' },
    { id: 'st_2', name: 'Family Respect', description: 'Attend a family meeting', reward: '+20 reputation' },
  ],
  'Enforcer': [
    { id: 'enf_1', name: 'Lead the Charge', description: 'Successfully complete 2 medium-risk operations', reward: '+25 reputation, $500' },
    { id: 'enf_2', name: 'Discipline the Disloyal', description: 'Successfully discipline a crew member with low loyalty', reward: '+15 reputation, +5 loyalty' },
  ],
  'Soldier': [
    { id: 'sol_1', name: 'Recruit Your First Squad', description: 'Recruit 10 soldiers for your army', reward: '+30 reputation' },
    { id: 'sol_2', name: 'Scout New Territory', description: 'Successfully scout 2 unexplored districts', reward: '+20 reputation' },
  ],
  'Red Pole': [
    { id: 'rp_1', name: 'Right Hand Training', description: 'Recruit and train your Right Hand Man', reward: '+30 reputation' },
    { id: 'rp_2', name: 'Enforce the Peace', description: 'Handle a dispute in your territory', reward: '+40 reputation, $1000' },
    { id: 'rp_3', name: 'Blood Oath', description: 'Complete a high-risk job without casualties', reward: '+60 reputation' },
  ],
  'Straw Sandal': [
    { id: 'ss_1', name: 'Build Your Army', description: 'Recruit 50 soldiers', reward: '+50 reputation' },
    { id: 'ss_2', name: 'Diplomatic Channel', description: 'Successfully negotiate with a rival', reward: '+70 reputation' },
    { id: 'ss_3', name: 'Territory Expansion', description: 'Control 3 districts', reward: '+80 reputation' },
  ],
  'Incense Master': [
    { id: 'im_1', name: 'Sacred Traditions', description: 'Conduct an initiation ceremony', reward: '+100 reputation' },
    { id: 'im_2', name: 'Elder Wisdom', description: 'Gain approval from all family elders', reward: '+120 reputation' },
  ],
  'Dragon Head': [
    { id: 'dh_1', name: 'Unify the Family', description: 'Resolve internal conflicts', reward: '+150 reputation' },
    { id: 'dh_2', name: 'Dominant Force', description: 'Control 60% of all territory', reward: '+200 reputation' },
  ],
  'Mountain Lord': [
    { id: 'ml_1', name: 'Alliance of Dragons', description: 'Form alliance with another triad', reward: 'Legendary status' },
  ],
};

export const RankProgressionApp = ({
  currentRank,
  reputation,
  familyName,
  onAcceptMission,
}: RankProgressionAppProps) => {
  const currentRankIndex = RANK_ORDER.indexOf(currentRank);
  const nextRank = RANK_ORDER[currentRankIndex + 1];
  const currentReqs = RANK_REQUIREMENTS[currentRank];
  const nextReqs = nextRank ? RANK_REQUIREMENTS[nextRank] : null;
  
  const progressToNext = nextReqs 
    ? Math.min(100, ((reputation - currentReqs.reputation) / (nextReqs.reputation - currentReqs.reputation)) * 100)
    : 100;

  const currentMissions = RANK_MISSIONS[currentRank] || [];
  const familyInfo = FAMILY_HIERARCHY.find(h => h.title === currentRank);

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        {/* Current Rank Header */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-full bg-primary/20">
              <Crown className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase">{familyName}</div>
              <div className="font-display text-xl text-foreground">{currentRank}</div>
              {familyInfo && (
                <div className="text-xs text-primary">{familyInfo.chineseTitle}</div>
              )}
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground mb-3">{currentReqs.description}</p>
          
          {/* Current unlocks */}
          <div className="flex flex-wrap gap-1.5">
            {currentReqs.unlocks.map((unlock, idx) => (
              <span 
                key={idx}
                className="text-[10px] px-2 py-1 rounded-full bg-accent/20 text-accent"
              >
                {unlock}
              </span>
            ))}
          </div>
        </div>

        {/* Progress to Next Rank */}
        {nextReqs && (
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Progress to {nextRank}</span>
              <span className="text-sm font-medium text-primary">
                {reputation} / {nextReqs.reputation}
              </span>
            </div>
            <Progress value={progressToNext} className="h-2 mb-3" />
            
            <div className="text-xs text-muted-foreground mb-2">Next rank unlocks:</div>
            <div className="flex flex-wrap gap-1.5">
              {nextReqs.unlocks.map((unlock, idx) => (
                <span 
                  key={idx}
                  className="text-[10px] px-2 py-1 rounded-full bg-muted text-muted-foreground flex items-center gap-1"
                >
                  <Lock className="h-2.5 w-2.5" />
                  {unlock}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Rank Missions */}
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Target className="h-3.5 w-3.5" />
            Rank Missions
          </h3>
          
          {currentMissions.length > 0 ? (
            currentMissions.map((mission) => (
              <button
                key={mission.id}
                onClick={() => onAcceptMission?.(mission.id)}
                className="w-full p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 text-left transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm text-foreground">{mission.name}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mb-2">{mission.description}</p>
                <div className="flex items-center gap-1 text-xs text-accent">
                  <Gift className="h-3 w-3" />
                  {mission.reward}
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <Star className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">You've reached the highest rank!</p>
            </div>
          )}
        </div>

        {/* Rank Ladder */}
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5" />
            Rank Ladder
          </h3>
          
          <div className="space-y-1">
            {RANK_ORDER.map((rank, idx) => {
              const isCurrentOrPast = idx <= currentRankIndex;
              const isCurrent = rank === currentRank;
              const reqs = RANK_REQUIREMENTS[rank];
              
              return (
                <div 
                  key={rank}
                  className={`p-3 rounded-lg border ${
                    isCurrent 
                      ? 'bg-primary/10 border-primary' 
                      : isCurrentOrPast 
                        ? 'bg-accent/10 border-accent/30' 
                        : 'bg-muted/10 border-border opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isCurrentOrPast ? (
                        <Star className={`h-4 w-4 ${isCurrent ? 'text-primary' : 'text-accent'}`} />
                      ) : (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className={`text-sm font-medium ${isCurrent ? 'text-primary' : 'text-foreground'}`}>
                        {rank}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {reqs.reputation} rep
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
};