"use client";

import { useState } from 'react';
import { Users, Dumbbell, UserCheck, DollarSign, Heart, Zap, Lock, Crown, Shield, Gift, Plus, Minus, UserPlus, Building2 } from 'lucide-react';
import { CrewMember, Rank, ArmyState, District, Property } from '@/types/game';
import { Progress } from '@/components/ui/progress';
import { RIGHT_HAND_COST, RECRUITABLE_CREW_ROLES, RecruitableCrewInfo } from '@/data/initialGameState'; // Import RIGHT_HAND_COST and RECRUITABLE_CREW_ROLES
import { toast as sonnerToast } from "sonner"; // Import sonner for pop-ups

interface MobileCrewListProps {
  crew: CrewMember[];
  money: number;
  actionsRemaining: number;
  playerRank: Rank;
  rightHandMan: CrewMember | null;
  hasUnlockedRightHand: boolean;
  hasUnlockedSoldiers: boolean; // This now means 'Soldier rank or higher achieved'
  army: ArmyState;
  districts: District[]; // Add districts prop
  onTrain: (member: CrewMember) => void;
  onAssign: (member: CrewMember, role: CrewMember['role']) => void;
  onGift: (member: CrewMember) => void;
  onRecruitSoldiers: (count: number) => void;
  onRecruitRightHand: () => void;
  onRecruitCrewMember: (recruitInfo: RecruitableCrewInfo) => void; // New prop for specialized crew recruitment
  canRecruitSoldiersViaPanel: boolean; // New prop for direct soldier recruitment availability
  territoriesClaimed: number; // New prop to check if player has turf
}

const roleColors: Record<CrewMember['role'], string> = {
  Bruiser: 'text-destructive bg-destructive/10',
  Enforcer: 'text-destructive bg-destructive/10',
  Soldier: 'text-primary bg-primary/10',
  Runner: 'text-accent bg-accent/10',
  Ghost: 'text-accent bg-accent/10',
  Lookout: 'text-secondary bg-secondary/10',
  Ear: 'text-secondary bg-secondary/10',
  Knife: 'text-neon-magenta bg-neon-magenta/10',
  'Right Hand': 'text-gold bg-gold/10',
  Scout: 'text-green-500 bg-green-500/10',
  Driver: 'text-blue-500 bg-blue-500/10',
  Medic: 'text-purple-500 bg-purple-500/10',
  Fixer: 'text-orange-500 bg-orange-500/10',
  Hacker: 'text-teal-500 bg-teal-500/10',
  Advisor: 'text-indigo-500 bg-indigo-500/10',
  'Weapons Expert': 'text-red-500 bg-red-500/10',
};

const SOLDIER_COST = 100; // Cost per soldier

export const MobileCrewList = ({
  crew,
  money,
  actionsRemaining,
  playerRank,
  rightHandMan,
  hasUnlockedRightHand,
  hasUnlockedSoldiers,
  army,
  districts, // Use districts prop
  onTrain,
  onAssign,
  onGift,
  onRecruitSoldiers,
  onRecruitRightHand,
  onRecruitCrewMember, // Destructure new prop
  canRecruitSoldiersViaPanel, // Destructure new prop
  territoriesClaimed, // Destructure new prop
}: MobileCrewListProps) => {
  const totalUpkeep = crew.reduce((sum, m) => sum + m.upkeep, 0);
  const [recruitCount, setRecruitCount] = useState(10);

  const maxAffordable = Math.floor(money / SOLDIER_COST);
  const maxRecruitable = Math.min(maxAffordable, army.maxSoldiers - army.soldiers);

  const handleAssignClick = (member: CrewMember) => {
    sonnerToast.info('Assign Crew', {
      description: `You assigned ${member.name} to a task. (Feature in development)`,
    });
    onAssign(member, member.role);
  };

  // Get all unique recruit options from owned properties
  const availablePropertyRecruits: { property: Property; recruit: RecruitableCrewInfo }[] = [];
  districts.forEach(district => {
    if (district.controlPercent >= 50 && district.properties) {
      district.properties.forEach(property => {
        const recruitsForProperty = RECRUITABLE_CREW_ROLES[property.type];
        if (recruitsForProperty) {
          recruitsForProperty.forEach(recruit => {
            availablePropertyRecruits.push({ property, recruit });
          });
        }
      });
    }
  });

  return (
    <div className="p-4 space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
          <div className="flex items-center gap-1 mb-1">
            <Crown className="h-3 w-3 text-primary" />
            <span className="text-[10px] text-muted-foreground">RANK</span>
          </div>
          <div className="text-sm font-display text-foreground truncate">{playerRank}</div>
        </div>
        <div className="p-3 rounded-xl bg-accent/10 border border-accent/20">
          <div className="flex items-center gap-1 mb-1">
            <Users className="h-3 w-3 text-accent" />
            <span className="text-[10px] text-muted-foreground">CREW</span>
          </div>
          <div className="text-sm font-display text-foreground">{crew.length}</div>
        </div>
        <div className="p-3 rounded-xl bg-gold/10 border border-gold/20">
          <div className="flex items-center gap-1 mb-1">
            <DollarSign className="h-3 w-3 text-gold" />
            <span className="text-[10px] text-muted-foreground">UPKEEP</span>
          </div>
          <div className="text-sm font-display text-gold">${totalUpkeep}</div>
        </div>
      </div>

      {/* Progression Status */}
      <div className="grid grid-cols-2 gap-2">
        <div className={`p-3 rounded-lg border ${hasUnlockedRightHand ? 'bg-accent/10 border-accent/30' : 'bg-muted/20 border-border'}`}>
          <div className="flex items-center gap-2 mb-1">
            <Crown className={`h-4 w-4 ${hasUnlockedRightHand ? 'text-accent' : 'text-muted-foreground'}`} />
            <span className="text-xs font-medium text-foreground">Right Hand</span>
          </div>
          {hasUnlockedRightHand ? (
            rightHandMan ? (
              <div className="text-xs text-accent">✓ {rightHandMan.name}</div>
            ) : (
              <button
                onClick={onRecruitRightHand}
                disabled={money < RIGHT_HAND_COST}
                className="w-full py-2 rounded-lg bg-secondary/20 text-secondary text-xs font-medium disabled:opacity-50 flex items-center justify-center gap-1 mt-2"
              >
                <UserPlus className="h-3 w-3" />
                Recruit ($5K)
              </button>
            )
          ) : (
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Lock className="h-3 w-3" />
              Red Pole
            </div>
          )}
        </div>

        <div className={`p-3 rounded-lg border ${hasUnlockedSoldiers ? 'bg-accent/10 border-accent/30' : 'bg-muted/20 border-border'}`}>
          <div className="flex items-center gap-2 mb-1">
            <Shield className={`h-4 w-4 ${hasUnlockedSoldiers ? 'text-accent' : 'text-muted-foreground'}`} />
            <span className="text-xs font-medium text-foreground">Soldiers</span>
          </div>
          {hasUnlockedSoldiers ? (
            <div className="text-xs text-accent">{army.soldiers} / {army.maxSoldiers}</div>
          ) : (
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Lock className="h-3 w-3" />
              Straw Sandal
            </div>
          )}
        </div>
      </div>

      {/* Right Hand Man Card */}
      {rightHandMan && (
        <div className="p-4 rounded-xl bg-gold/10 border border-gold/30">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-gold" />
              <div>
                <div className="font-medium text-foreground">{rightHandMan.name}</div>
                <span className="text-xs text-gold">Right Hand Man</span>
              </div>
            </div>
            <div className="text-xs text-gold">${rightHandMan.upkeep}/wk</div>
          </div>
          
          {rightHandMan.relationship && (
            <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
              <div>
                <span className="text-muted-foreground">Trust: </span>
                <span className="text-foreground">{rightHandMan.relationship.trust}%</span>
              </div>
              <div>
                <span className="text-muted-foreground">Betrayal: </span>
                <span className={rightHandMan.relationship.betrayalRisk > 30 ? 'text-destructive' : 'text-foreground'}>
                  {rightHandMan.relationship.betrayalRisk}%
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => onGift(rightHandMan)}
              disabled={money < 500}
              className="flex-1 py-2 rounded-lg bg-gold/20 text-gold text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Gift className="h-4 w-4" />
              Gift $500
            </button>
            <button
              onClick={() => onTrain(rightHandMan)}
              disabled={actionsRemaining <= 0 || money < 300}
              className="flex-1 py-2 rounded-lg bg-muted text-foreground text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Dumbbell className="h-4 w-4" />
              Train
            </button>
          </div>
        </div>
      )}

      {/* Specialized Crew Recruitment */}
      {availablePropertyRecruits.length > 0 && (
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Users className="h-5 w-5 text-secondary" />
            <span className="font-medium text-foreground">Recruit Specialized Crew</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Recruit unique crew members from your owned properties.
          </p>
          <div className="space-y-2">
            {availablePropertyRecruits.map(({ property, recruit }) => (
              <button
                key={`${property.id}-${recruit.role}`}
                onClick={() => onRecruitCrewMember(recruit)}
                disabled={money < recruit.cost || actionsRemaining <= 0}
                className="w-full p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 text-left transition-colors disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground">{recruit.namePrefix} {recruit.role}</div>
                    <div className="text-xs text-muted-foreground">From: {property.name} in {property.districtId}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gold">${recruit.cost}</div>
                    <div className="text-xs text-muted-foreground">Upkeep: ${recruit.upkeep}/wk</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{recruit.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Soldier Recruitment Controls */}
      {canRecruitSoldiersViaPanel ? (
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-accent" />
              <span className="font-medium text-foreground">Recruit Soldiers</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {army.soldiers} / {army.maxSoldiers}
            </span>
          </div>
          
          <div className="space-y-3">
            <Progress value={(army.soldiers / army.maxSoldiers) * 100} className="h-2" />
            
            {/* Recruit Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRecruitCount(Math.max(1, recruitCount - 10))}
                className="p-2 rounded-lg bg-muted hover:bg-muted/80"
              >
                <Minus className="h-4 w-4 text-foreground" />
              </button>
              <div className="flex-1 text-center">
                <span className="text-lg font-medium text-foreground">{recruitCount}</span>
                <span className="text-xs text-muted-foreground block">
                  ${(recruitCount * SOLDIER_COST).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setRecruitCount(Math.min(maxRecruitable, recruitCount + 10))}
                className="p-2 rounded-lg bg-muted hover:bg-muted/80"
              >
                <Plus className="h-4 w-4 text-foreground" />
              </button>
            </div>

            <button
              onClick={() => onRecruitSoldiers(recruitCount)}
              disabled={recruitCount > maxRecruitable || recruitCount === 0}
              className="w-full py-3 rounded-lg bg-accent text-accent-foreground font-medium disabled:opacity-50"
            >
              Recruit {recruitCount} Soldiers
            </button>
            {maxRecruitable > 0 && (
              <button
                onClick={() => onRecruitSoldiers(maxRecruitable)}
                disabled={maxRecruitable === 0}
                className="w-full py-3 rounded-lg bg-primary/20 text-primary font-medium disabled:opacity-50 mt-2"
              >
                Recruit Max ({maxRecruitable}) Soldiers
              </button>
            )}
          </div>
        </div>
      ) : (
        territoriesClaimed > 0 && availablePropertyRecruits.length === 0 && (
          <div className="p-4 rounded-xl bg-muted/20 border border-border text-center">
            <Building2 className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-2">
              Build properties on your controlled turf to unlock new crew types.
            </p>
            <p className="text-xs text-muted-foreground">
              (Visit the Territory tab to build properties)
            </p>
          </div>
        )
      )}

      {/* Crew List */}
      {crew.filter(m => m.role !== 'Right Hand').length === 0 && availablePropertyRecruits.length === 0 && !canRecruitSoldiersViaPanel ? (
        <div className="text-center py-8">
          <Users className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground mb-2">No crew members yet</p>
          <p className="text-xs text-muted-foreground">
            Recruit soldiers directly if you have no turf, or build properties on turf to unlock units.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {crew.filter(m => m.role !== 'Right Hand').map((member) => (
            <div
              key={member.id}
              className="p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-medium text-foreground">{member.name}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${roleColors[member.role]}`}>
                    {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Skill</div>
                  <div className="text-lg font-display text-accent">{member.skill}</div>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Heart className="h-3 w-3" /> Loyalty
                    </span>
                    <span className="text-primary">{member.loyalty}%</span>
                  </div>
                  <Progress value={member.loyalty} className="h-1.5" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Zap className="h-3 w-3" /> HP
                    </span>
                    <span className="text-accent">{member.hp}/{member.maxHp}</span>
                  </div>
                  <Progress value={(member.hp / member.maxHp) * 100} className="h-1.5 [&>div]:bg-accent" />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onGift(member)}
                  disabled={money < 200}
                  className="flex-1 py-2 rounded-lg bg-gold/20 text-gold text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Gift className="h-4 w-4" />
                  Gift
                </button>
                <button
                  onClick={() => onTrain(member)}
                  disabled={actionsRemaining <= 0 || money < 300}
                  className="flex-1 py-2 rounded-lg bg-muted text-foreground text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Dumbbell className="h-4 w-4" />
                  Train
                </button>
                <button
                  onClick={() => handleAssignClick(member)}
                  className="flex-1 py-2 rounded-lg bg-accent/20 hover:bg-accent/30 text-accent disabled:opacity-50 flex items-center justify-center gap-1 text-sm"
                >
                  <UserCheck className="h-4 w-4" />
                  Assign
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};