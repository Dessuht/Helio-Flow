import { useState } from 'react';
import { Swords, Shield, Users, Plus, Minus, UserPlus } from 'lucide-react';
import { ArmyState, BattleResult, CrewMember, District, CombatState } from '@/types/game';
import { Progress } from '@/components/ui/progress';
import { BattleSimulation } from './BattleSimulation';

interface MobileCombatViewProps {
  army: ArmyState;
  hasUnlockedSoldiers: boolean;
  money: number;
  reputation: number;
  heat: number;
  districts: District[];
  combat: CombatState | null;
  onRecruitSoldiers: (count: number) => void;
  onBattleComplete: (result: BattleResult, districtId?: string) => void;
  onStartCombat: () => void;
}

const SOLDIER_COST = 100;

export const MobileCombatView = ({
  army,
  hasUnlockedSoldiers,
  money,
  reputation,
  heat,
  districts,
  combat,
  onRecruitSoldiers,
  onBattleComplete,
  onStartCombat,
}: MobileCombatViewProps) => {
  const [recruitCount, setRecruitCount] = useState(10);

  const maxAffordable = Math.floor(money / SOLDIER_COST);
  const maxRecruitable = Math.min(maxAffordable, army.maxSoldiers - army.soldiers);

  if (combat?.active) {
    return (
      <BattleSimulation
        playerArmy={army}
        targetDistrict={combat.targetDistrict || undefined}
        playerMoney={money}
        playerReputation={reputation}
        playerHeat={heat}
        onBattleComplete={(result) => {
          onBattleComplete(result, combat.targetDistrict?.id);
        }}
        onCancel={() => {
          onBattleComplete({ 
            outcome: 'retreat', 
            victory: false, 
            playerCasualties: 0, 
            enemyCasualties: 0, 
            messages: ['You withdrew from the battle.'], 
            heatGained: 0, 
            retaliationChance: 0,
            consequences: { reputationLoss: 3 }
          }, combat.targetDistrict?.id);
        }}
      />
    );
  }

  if (!hasUnlockedSoldiers) {
    return (
      <div className="p-4 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-6 rounded-full bg-muted/20 mb-6">
          <Swords className="h-16 w-16 text-muted-foreground" />
        </div>
        <h2 className="font-display text-2xl text-foreground mb-2">Combat Locked</h2>
        <p className="text-muted-foreground mb-4 max-w-xs">
          Recruit <span className="text-primary font-medium">Soldiers</span> by reaching the Straw Sandal rank to unlock combat.
        </p>
        <p className="text-xs text-muted-foreground">
          Build reputation through jobs and family missions
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 rounded-full bg-primary/10">
          <Swords className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="font-display text-xl text-foreground">Army Command</h2>
          <p className="text-xs text-muted-foreground">Manage your forces</p>
        </div>
      </div>

      {/* Soldiers Section */}
      <div className="p-4 rounded-xl bg-card border border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-accent" />
            <span className="font-medium text-foreground">Soldiers</span>
          </div>
          <span className="text-sm text-muted-foreground">
            {army.soldiers} / {army.maxSoldiers}
          </span>
        </div>
        
        <div className="space-y-3">
          <Progress value={(army.soldiers / army.maxSoldiers) * 100} className="h-2" />
          
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-muted/30">
              <div className="text-foreground font-medium">{army.soldierQuality}%</div>
              <div className="text-muted-foreground">Quality</div>
            </div>
            <div className="p-2 rounded-lg bg-muted/30">
              <div className="text-foreground font-medium">{army.morale}%</div>
              <div className="text-muted-foreground">Morale</div>
            </div>
            <div className="p-2 rounded-lg bg-muted/30">
              <div className="text-foreground font-medium">{army.perks.length}</div>
              <div className="text-muted-foreground">Perks</div>
            </div>
          </div>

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

      {/* Attack Districts */}
      {army.soldiers > 0 && (
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Swords className="h-5 w-5 text-destructive" />
            <span className="font-medium text-foreground">Attack Territory</span>
          </div>
          
          {districts.filter(d => d.rivalPresence > 30 && d.explored).length > 0 ? (
            <div className="space-y-2">
              {districts.filter(d => d.rivalPresence > 30 && d.explored).slice(0, 3).map((district) => (
                <button
                  key={district.id}
                  onClick={() => {
                    onStartCombat();
                  }}
                  className="w-full p-3 rounded-lg border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{district.name}</span>
                    <span className="text-xs text-destructive">{district.rivalFaction}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Enemy presence: {district.rivalPresence}%
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">
              Explore territories to find rival strongholds
            </p>
          )}

          {/* Training Battle Option */}
          <button
            onClick={onStartCombat}
            className="w-full mt-3 py-3 rounded-lg bg-primary/20 text-primary font-medium hover:bg-primary/30 transition-colors"
          >
            Training Battle
          </button>
        </div>
      )}
    </div>
  );
};