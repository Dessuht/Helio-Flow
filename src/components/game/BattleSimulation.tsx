import { useState } from 'react';
import { ArmyState, BattleResult, District, RivalFaction } from '@/types/game';
import { BattleInterventionCheck, PreBattleScreen, BattleResolution } from './battle';

type BattlePhase = 'intervention' | 'pre_battle' | 'battle' | 'claim_success';

interface BattleSimulationProps {
  playerArmy: ArmyState;
  targetDistrict?: District;
  playerMoney: number;
  playerReputation: number;
  playerHeat: number;
  onBattleComplete: (result: BattleResult) => void;
  onCancel: () => void;
}

interface EnemyArmy {
  faction: RivalFaction;
  soldiers: number;
  quality: number;
  morale: number;
  captain: string;
}

const FACTION_CAPTAINS: Record<RivalFaction, string[]> = {
  '14K': ['Iron Hand Lo', 'Broken Tooth Chan', 'Mad Dog Wong'],
  'Wo Shing Wo': ['Ghost Face Tam', 'Knife Cheung', 'Silent Wong'],
  'Big Circle Boys': ['Thunder Fist', 'Mainland Tiger', 'Red Eagle'],
  'none': ['Local Boss'],
};

export const BattleSimulation = ({
  playerArmy,
  targetDistrict,
  playerMoney,
  playerReputation,
  playerHeat,
  onBattleComplete,
  onCancel,
}: BattleSimulationProps) => {
  const [phase, setPhase] = useState<BattlePhase>('intervention');
  const [enemyArmy, setEnemyArmy] = useState<EnemyArmy | null>(null);

  // Handle no district
  if (!targetDistrict) {
    // Training battle - skip intervention
    const trainingEnemy: EnemyArmy = {
      faction: 'none',
      soldiers: 30 + Math.floor(Math.random() * 20),
      quality: 40,
      morale: 60,
      captain: 'Training Dummy',
    };

    return (
      <BattleResolution
        playerArmy={playerArmy}
        enemyArmy={trainingEnemy}
        targetDistrict={{
          id: 'training',
          name: 'Training Ground',
          type: 'neutral',
          wealth: 0,
          stability: 100,
          heat: 0,
          controlPercent: 0,
          rivalPresence: 0,
        }}
        onComplete={onBattleComplete}
      />
    );
  }

  // Phase 1: Intervention Check
  if (phase === 'intervention') {
    return (
      <BattleInterventionCheck
        targetDistrict={targetDistrict}
        playerReputation={playerReputation}
        playerArmy={playerArmy}
        heat={playerHeat}
        onResult={(intervention) => {
          if (!intervention) {
            // Player retreated
            onCancel();
            return;
          }

          if (intervention.willIntervene) {
            // Set up enemy army from intervention
            const captains = FACTION_CAPTAINS[intervention.rivalFaction];
            setEnemyArmy({
              faction: intervention.rivalFaction,
              soldiers: intervention.rivalStrength,
              quality: 40 + Math.floor(Math.random() * 30),
              morale: 60 + Math.floor(Math.random() * 30),
              captain: intervention.rivalCaptain || captains[Math.floor(Math.random() * captains.length)],
            });
            setPhase('pre_battle');
          } else {
            // No intervention - claim territory without battle
            setPhase('claim_success');
          }
        }}
      />
    );
  }

  // Claim success (no battle needed)
  if (phase === 'claim_success') {
    const result: BattleResult = {
      outcome: 'victory',
      victory: true,
      playerCasualties: 0,
      enemyCasualties: 0,
      messages: ['Territory claimed without resistance!'],
      heatGained: 10,
      retaliationChance: 10,
      rewards: {
        money: 1000,
        reputation: 5,
        territoryGained: targetDistrict.id,
      },
    };

    return (
      <div className="p-4 space-y-4 text-center">
        <div className="p-6 rounded-full bg-accent/20 w-fit mx-auto">
          <svg className="h-16 w-16 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="font-display text-2xl text-accent">Territory Claimed!</h2>
        <p className="text-muted-foreground">
          {targetDistrict.name} is now under your control
        </p>
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/30">
          <div className="flex justify-center gap-6 text-sm">
            <div>
              <span className="text-gold">$</span>
              <span className="text-foreground ml-1">+1,000</span>
            </div>
            <div>
              <span className="text-primary">★</span>
              <span className="text-foreground ml-1">+5 Rep</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onBattleComplete(result)}
          className="w-full py-4 rounded-lg bg-primary text-primary-foreground font-medium"
        >
          Continue
        </button>
      </div>
    );
  }

  // Phase 2: Pre-battle screen
  if (phase === 'pre_battle' && enemyArmy) {
    return (
      <PreBattleScreen
        playerArmy={playerArmy}
        enemyArmy={enemyArmy}
        targetDistrict={targetDistrict}
        playerMoney={playerMoney}
        onFight={() => setPhase('battle')}
        onWithdraw={() => {
          // Retreat with minor rep loss
          const result: BattleResult = {
            outcome: 'retreat',
            victory: false,
            playerCasualties: 0,
            enemyCasualties: 0,
            messages: ['You withdrew before the battle began'],
            heatGained: 0,
            retaliationChance: 5,
            consequences: {
              reputationLoss: 3,
            },
          };
          onBattleComplete(result);
        }}
        onBribe={() => {
          // Bribe successful - claim territory
          const bribeCost = enemyArmy.soldiers * 50;
          const result: BattleResult = {
            outcome: 'victory',
            victory: true,
            playerCasualties: 0,
            enemyCasualties: 0,
            messages: [`Paid $${bribeCost.toLocaleString()} to avoid bloodshed`],
            heatGained: 5,
            retaliationChance: 25,
            rewards: {
              money: -bribeCost, // Will be subtracted
              reputation: 3,
              territoryGained: targetDistrict.id,
            },
          };
          onBattleComplete(result);
        }}
        onNegotiate={() => {
          // Negotiation - 50/50 chance
          const success = Math.random() > 0.5;
          if (success) {
            const result: BattleResult = {
              outcome: 'victory',
              victory: true,
              playerCasualties: 0,
              enemyCasualties: 0,
              messages: ['Successful negotiation - territory shared'],
              heatGained: 0,
              retaliationChance: 15,
              rewards: {
                money: 500,
                reputation: 5,
                territoryGained: 'partial',
              },
            };
            onBattleComplete(result);
          } else {
            // Failed negotiation - forced battle
            setPhase('battle');
          }
        }}
      />
    );
  }

  // Phase 3: Battle
  if (phase === 'battle' && enemyArmy) {
    return (
      <BattleResolution
        playerArmy={playerArmy}
        enemyArmy={enemyArmy}
        targetDistrict={targetDistrict}
        onComplete={onBattleComplete}
      />
    );
  }

  return null;
};