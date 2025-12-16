import { useState, useEffect } from 'react';
import { Swords, Trophy, Skull, Shield, AlertTriangle, ChevronRight, Flame, Users, TrendingDown, TrendingUp } from 'lucide-react';
import { ArmyState, BattleResult, BattleOutcome, RivalFaction, District } from '@/types/game';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';

interface BattleResolutionProps {
  playerArmy: ArmyState;
  enemyArmy: {
    faction: RivalFaction;
    soldiers: number;
    quality: number;
    morale: number;
    captain: string;
  };
  targetDistrict: District;
  onComplete: (result: BattleResult) => void;
}

interface SimulationRound {
  round: number;
  playerRemaining: number;
  enemyRemaining: number;
  playerLosses: number;
  enemyLosses: number;
  narrative: string;
  advantage: 'player' | 'enemy' | 'neutral';
}

const simulateBattle = (
  playerArmy: ArmyState,
  enemyArmy: { soldiers: number; quality: number; morale: number; captain: string; faction: RivalFaction }
): { outcome: BattleOutcome; rounds: SimulationRound[]; finalResult: BattleResult } => {
  const rounds: SimulationRound[] = [];
  
  let playerSoldiers = playerArmy.soldiers;
  let enemySoldiers = enemyArmy.soldiers;
  let playerMorale = playerArmy.morale;
  let enemyMorale = enemyArmy.morale;
  
  const playerPower = playerArmy.soldierQuality / 100;
  const enemyPower = enemyArmy.quality / 100;
  
  const perkBonus = playerArmy.perks.reduce((sum, p) => sum + p.combatBonus, 0) / 100;
  
  const narratives = {
    player_advance: [
      'Your soldiers push forward with fierce determination!',
      'A coordinated assault breaks enemy lines!',
      'The enemy falters under your onslaught!',
    ],
    enemy_advance: [
      'Enemy reinforcements arrive from the flanks!',
      `${enemyArmy.captain} rallies their troops for a counterattack!`,
      'Your lines buckle under heavy pressure!',
    ],
    stalemate: [
      'Both sides clash in brutal close combat!',
      'The battle rages without clear advantage!',
      'Casualties mount on both sides!',
    ],
  };
  
  let round = 1;
  while (playerSoldiers > 0 && enemySoldiers > 0 && round <= 6) {
    const playerRoll = Math.random() * playerPower * (1 + perkBonus) * (playerMorale / 100);
    const enemyRoll = Math.random() * enemyPower * (enemyMorale / 100);
    
    const playerLosses = Math.floor(Math.max(1, enemySoldiers * enemyRoll * 0.15));
    const enemyLosses = Math.floor(Math.max(1, playerSoldiers * playerRoll * 0.15));
    
    playerSoldiers = Math.max(0, playerSoldiers - playerLosses);
    enemySoldiers = Math.max(0, enemySoldiers - enemyLosses);
    
    // Morale effects
    if (playerLosses > enemyLosses * 1.5) {
      playerMorale = Math.max(10, playerMorale - 10);
    } else if (enemyLosses > playerLosses * 1.5) {
      enemyMorale = Math.max(10, enemyMorale - 10);
    }
    
    const advantage = playerRoll > enemyRoll * 1.2 ? 'player' : 
                      enemyRoll > playerRoll * 1.2 ? 'enemy' : 'neutral';
    
    const narrativePool = advantage === 'player' ? narratives.player_advance :
                          advantage === 'enemy' ? narratives.enemy_advance :
                          narratives.stalemate;
    
    rounds.push({
      round,
      playerRemaining: playerSoldiers,
      enemyRemaining: enemySoldiers,
      playerLosses,
      enemyLosses,
      narrative: narrativePool[Math.floor(Math.random() * narrativePool.length)],
      advantage,
    });
    
    // Check for rout
    if (enemyMorale < 20 && enemySoldiers < enemyArmy.soldiers * 0.3) {
      break; // Enemy routes
    }
    if (playerMorale < 20 && playerSoldiers < playerArmy.soldiers * 0.3) {
      break; // Player routes
    }
    
    round++;
  }
  
  // Determine outcome
  const playerCasualties = playerArmy.soldiers - playerSoldiers;
  const enemyCasualties = enemyArmy.soldiers - enemySoldiers;
  const playerSurvivalRate = playerSoldiers / playerArmy.soldiers;
  const enemySurvivalRate = enemySoldiers / enemyArmy.soldiers;
  
  let outcome: BattleOutcome;
  let heatGained = 15;
  let retaliationChance = 20;
  
  if (playerSoldiers > enemySoldiers && enemySurvivalRate < 0.3) {
    outcome = 'victory';
    heatGained = 20;
    retaliationChance = 15;
  } else if (playerSoldiers > enemySoldiers) {
    outcome = 'narrow_victory';
    heatGained = 25;
    retaliationChance = 40;
  } else if (playerSoldiers > 0 && playerSurvivalRate > 0.5) {
    outcome = 'retreat';
    heatGained = 10;
    retaliationChance = 10;
  } else {
    outcome = 'defeat';
    heatGained = 30;
    retaliationChance = 60;
  }
  
  const messages = rounds.map(r => 
    `Round ${r.round}: ${r.narrative} (You: -${r.playerLosses}, Enemy: -${r.enemyLosses})`
  );
  
  const finalResult: BattleResult = {
    outcome,
    victory: outcome === 'victory' || outcome === 'narrow_victory',
    playerCasualties,
    enemyCasualties,
    messages,
    heatGained,
    retaliationChance,
    rewards: (outcome === 'victory' || outcome === 'narrow_victory') ? {
      money: 3000 + Math.floor(enemyCasualties * 40),
      reputation: outcome === 'victory' ? 15 : 8,
      territoryGained: outcome === 'victory' ? 'full' : 'partial',
    } : undefined,
    consequences: outcome === 'defeat' ? {
      reputationLoss: 10,
      arrestRisk: 15,
      rivalInfluenceChange: 20,
    } : outcome === 'retreat' ? {
      reputationLoss: 5,
    } : outcome === 'narrow_victory' ? {
      crewInjured: ['Multiple soldiers wounded'],
    } : undefined,
  };
  
  return { outcome, rounds, finalResult };
};

export const BattleResolution = ({
  playerArmy,
  enemyArmy,
  targetDistrict,
  onComplete,
}: BattleResolutionProps) => {
  const [phase, setPhase] = useState<'simulating' | 'result'>('simulating');
  const [currentRound, setCurrentRound] = useState(0);
  const [simulation, setSimulation] = useState<ReturnType<typeof simulateBattle> | null>(null);

  useEffect(() => {
    const result = simulateBattle(playerArmy, enemyArmy);
    setSimulation(result);
    
    // Animate through rounds
    result.rounds.forEach((_, index) => {
      setTimeout(() => {
        setCurrentRound(index + 1);
        if (index === result.rounds.length - 1) {
          setTimeout(() => setPhase('result'), 1200);
        }
      }, (index + 1) * 1000);
    });
  }, []);

  if (!simulation) return null;

  const { rounds, finalResult, outcome } = simulation;

  if (phase === 'simulating') {
    const currentData = rounds[currentRound - 1];
    
    return (
      <div className="p-4 space-y-4">
        <div className="text-center mb-4">
          <Swords className="h-12 w-12 text-primary mx-auto animate-pulse" />
          <h2 className="font-display text-xl text-foreground mt-2">Battle in Progress</h2>
        </div>

        {/* Live Soldier Count */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 rounded-xl bg-accent/10 border border-accent/30">
            <div className="text-2xl font-display text-accent">
              {currentData?.playerRemaining ?? playerArmy.soldiers}
            </div>
            <div className="text-xs text-muted-foreground">Your Soldiers</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-destructive/10 border border-destructive/30">
            <div className="text-2xl font-display text-destructive">
              {currentData?.enemyRemaining ?? enemyArmy.soldiers}
            </div>
            <div className="text-xs text-muted-foreground">Enemy Soldiers</div>
          </div>
        </div>

        {/* Battle Log */}
        <div className="p-4 rounded-xl bg-card border border-border min-h-[180px]">
          <ScrollArea className="h-[160px]">
            <div className="space-y-2">
              {rounds.slice(0, currentRound).map((round, i) => (
                <div 
                  key={i}
                  className={`p-2 rounded-lg text-sm animate-in fade-in slide-in-from-bottom-2 ${
                    round.advantage === 'player' ? 'bg-accent/10 border-l-2 border-accent' :
                    round.advantage === 'enemy' ? 'bg-destructive/10 border-l-2 border-destructive' :
                    'bg-muted/30 border-l-2 border-muted'
                  }`}
                >
                  <div className="font-medium text-foreground">Round {round.round}</div>
                  <div className="text-muted-foreground text-xs">{round.narrative}</div>
                  <div className="flex gap-4 text-xs mt-1">
                    <span className="text-destructive">You: -{round.playerLosses}</span>
                    <span className="text-accent">Enemy: -{round.enemyLosses}</span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <Progress value={(currentRound / rounds.length) * 100} className="h-2" />
      </div>
    );
  }

  // Result Phase
  const outcomeConfig = {
    victory: { icon: Trophy, color: 'text-accent', bg: 'bg-accent/20', label: 'VICTORY!' },
    narrow_victory: { icon: Shield, color: 'text-secondary', bg: 'bg-secondary/20', label: 'NARROW VICTORY' },
    defeat: { icon: Skull, color: 'text-destructive', bg: 'bg-destructive/20', label: 'DEFEAT' },
    retreat: { icon: AlertTriangle, color: 'text-muted-foreground', bg: 'bg-muted/20', label: 'RETREAT' },
  };
  
  const config = outcomeConfig[outcome];
  const Icon = config.icon;

  return (
    <div className="p-4 space-y-4">
      {/* Outcome Header */}
      <div className="text-center mb-4">
        <div className={`p-4 rounded-full w-fit mx-auto ${config.bg}`}>
          <Icon className={`h-12 w-12 ${config.color}`} />
        </div>
        <h2 className={`font-display text-2xl mt-3 ${config.color}`}>{config.label}</h2>
      </div>

      {/* Casualty Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
          <TrendingDown className="h-5 w-5 text-destructive mx-auto mb-1" />
          <div className="text-xl font-display text-destructive">{finalResult.playerCasualties}</div>
          <div className="text-xs text-muted-foreground">Your Casualties</div>
        </div>
        <div className="p-3 rounded-xl bg-muted/30 border border-border text-center">
          <TrendingUp className="h-5 w-5 text-accent mx-auto mb-1" />
          <div className="text-xl font-display text-accent">{finalResult.enemyCasualties}</div>
          <div className="text-xs text-muted-foreground">Enemy Casualties</div>
        </div>
      </div>

      {/* Rewards (if victory) */}
      {finalResult.rewards && (
        <div className="p-3 rounded-xl bg-accent/10 border border-accent/30">
          <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-accent" />
            Victory Rewards
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-1">
              <span className="text-gold">$</span>
              <span className="text-foreground">{finalResult.rewards.money.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-primary">★</span>
              <span className="text-foreground">+{finalResult.rewards.reputation} Rep</span>
            </div>
          </div>
        </div>
      )}

      {/* Consequences (if defeat/narrow) */}
      {finalResult.consequences && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30">
          <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            Consequences
          </h3>
          <div className="space-y-1 text-xs text-muted-foreground">
            {finalResult.consequences.reputationLoss && (
              <div>Reputation: -{finalResult.consequences.reputationLoss}</div>
            )}
            {finalResult.consequences.arrestRisk && (
              <div>Arrest Risk: {finalResult.consequences.arrestRisk}%</div>
            )}
            {finalResult.consequences.rivalInfluenceChange && (
              <div>Rival Influence: +{finalResult.consequences.rivalInfluenceChange}%</div>
            )}
            {finalResult.consequences.crewInjured && (
              <div>{finalResult.consequences.crewInjured.join(', ')}</div>
            )}
          </div>
        </div>
      )}

      {/* Post-Battle Effects */}
      <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/30">
        <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
          <Flame className="h-4 w-4 text-secondary" />
          Post-Battle Effects
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Heat Gained: </span>
            <span className="text-secondary">+{finalResult.heatGained}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Retaliation: </span>
            <span className="text-destructive">{finalResult.retaliationChance}%</span>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={() => onComplete(finalResult)}
        className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2"
      >
        Continue
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};