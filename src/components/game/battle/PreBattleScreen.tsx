import { useState } from 'react';
import { Swords, Shield, Users, Zap, DollarSign, Flame, HandshakeIcon, Phone, X, ChevronRight } from 'lucide-react';
import { ArmyState, BattleModifier, PreBattleState, RivalFaction, District } from '@/types/game';
import { Progress } from '@/components/ui/progress';

interface PreBattleScreenProps {
  playerArmy: ArmyState;
  enemyArmy: {
    faction: RivalFaction;
    soldiers: number;
    quality: number;
    morale: number;
    captain: string;
  };
  targetDistrict: District;
  playerMoney: number;
  onFight: () => void;
  onWithdraw: () => void;
  onBribe: () => void;
  onNegotiate: () => void;
}

const calculateModifiers = (
  playerArmy: ArmyState,
  enemySoldiers: number,
  district: District
): BattleModifier[] => {
  const modifiers: BattleModifier[] = [];

  // Territory bonus
  if (district.controlPercent > 30) {
    modifiers.push({
      name: 'Home Turf',
      description: 'Fighting in familiar territory',
      playerBonus: 10,
      enemyBonus: 0,
      source: 'territory',
    });
  } else if (district.rivalPresence > 60) {
    modifiers.push({
      name: 'Enemy Territory',
      description: 'Fighting on rival ground',
      playerBonus: 0,
      enemyBonus: 15,
      source: 'territory',
    });
  }

  // Morale
  if (playerArmy.morale > 80) {
    modifiers.push({
      name: 'High Spirits',
      description: 'Your soldiers are eager to fight',
      playerBonus: 10,
      enemyBonus: 0,
      source: 'morale',
    });
  } else if (playerArmy.morale < 40) {
    modifiers.push({
      name: 'Low Morale',
      description: 'Your soldiers are demoralized',
      playerBonus: -15,
      enemyBonus: 0,
      source: 'morale',
    });
  }

  // Numbers advantage
  if (playerArmy.soldiers > enemySoldiers * 1.5) {
    modifiers.push({
      name: 'Numerical Superiority',
      description: 'You significantly outnumber the enemy',
      playerBonus: 20,
      enemyBonus: 0,
      source: 'equipment',
    });
  } else if (playerArmy.soldiers < enemySoldiers * 0.6) {
    modifiers.push({
      name: 'Outnumbered',
      description: 'The enemy has superior numbers',
      playerBonus: 0,
      enemyBonus: 20,
      source: 'equipment',
    });
  }

  // Perks
  playerArmy.perks.forEach(perk => {
    modifiers.push({
      name: perk.name,
      description: perk.description,
      playerBonus: perk.combatBonus,
      enemyBonus: 0,
      source: 'perk',
    });
  });

  return modifiers;
};

const predictOutcome = (
  playerPower: number,
  enemyPower: number
): 'likely_victory' | 'uncertain' | 'likely_defeat' => {
  const ratio = playerPower / enemyPower;
  if (ratio > 1.3) return 'likely_victory';
  if (ratio < 0.7) return 'likely_defeat';
  return 'uncertain';
};

export const PreBattleScreen = ({
  playerArmy,
  enemyArmy,
  targetDistrict,
  playerMoney,
  onFight,
  onWithdraw,
  onBribe,
  onNegotiate,
}: PreBattleScreenProps) => {
  const modifiers = calculateModifiers(playerArmy, enemyArmy.soldiers, targetDistrict);
  
  const playerBonus = modifiers.reduce((sum, m) => sum + m.playerBonus, 0);
  const enemyBonus = modifiers.reduce((sum, m) => sum + m.enemyBonus, 0);
  
  const playerPower = playerArmy.soldiers * (playerArmy.soldierQuality / 100) * (playerArmy.morale / 100) * (1 + playerBonus / 100);
  const enemyPower = enemyArmy.soldiers * (enemyArmy.quality / 100) * (enemyArmy.morale / 100) * (1 + enemyBonus / 100);
  
  const prediction = predictOutcome(playerPower, enemyPower);
  const totalSoldiers = playerArmy.soldiers + enemyArmy.soldiers;
  const playerPercent = (playerArmy.soldiers / totalSoldiers) * 100;
  
  const estimatedCasualties = {
    min: Math.floor(playerArmy.soldiers * 0.1),
    max: Math.floor(playerArmy.soldiers * 0.4),
  };
  
  const bribeCost = enemyArmy.soldiers * 50;
  const canBribe = playerMoney >= bribeCost;

  return (
    <div className="p-4 space-y-4">
      {/* Total War Style Header */}
      <div className="text-center mb-4">
        <Swords className="h-10 w-10 text-primary mx-auto mb-2" />
        <h2 className="font-display text-xl text-foreground">Battle for {targetDistrict.name}</h2>
        <p className="text-xs text-muted-foreground">Choose your strategy</p>
      </div>

      {/* Army Comparison - Total War Style */}
      <div className="relative">
        <div className="grid grid-cols-2 gap-2 mb-2">
          {/* Player Side */}
          <div className="p-3 rounded-l-xl bg-accent/10 border border-accent/30 text-center">
            <Shield className="h-6 w-6 text-accent mx-auto mb-1" />
            <div className="text-lg font-display text-foreground">{playerArmy.soldiers}</div>
            <div className="text-xs text-muted-foreground">Your Forces</div>
          </div>

          {/* Enemy Side */}
          <div className="p-3 rounded-r-xl bg-destructive/10 border border-destructive/30 text-center">
            <Swords className="h-6 w-6 text-destructive mx-auto mb-1" />
            <div className="text-lg font-display text-foreground">{enemyArmy.soldiers}</div>
            <div className="text-xs text-muted-foreground">{enemyArmy.faction}</div>
          </div>
        </div>

        {/* VS divider */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 py-1 rounded-full border border-border">
          <span className="text-xs font-bold text-muted-foreground">VS</span>
        </div>
      </div>

      {/* Power Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Power: {Math.floor(playerPower)}</span>
          <span>Power: {Math.floor(enemyPower)}</span>
        </div>
        <div className="h-3 bg-destructive/30 rounded-full overflow-hidden">
          <div 
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${(playerPower / (playerPower + enemyPower)) * 100}%` }}
          />
        </div>
      </div>

      {/* Prediction */}
      <div className={`p-3 rounded-xl border text-center ${
        prediction === 'likely_victory' ? 'bg-accent/10 border-accent/30' :
        prediction === 'likely_defeat' ? 'bg-destructive/10 border-destructive/30' :
        'bg-secondary/10 border-secondary/30'
      }`}>
        <div className={`text-sm font-medium ${
          prediction === 'likely_victory' ? 'text-accent' :
          prediction === 'likely_defeat' ? 'text-destructive' :
          'text-secondary'
        }`}>
          {prediction === 'likely_victory' && '⚔️ Victory Expected'}
          {prediction === 'likely_defeat' && '💀 Defeat Likely'}
          {prediction === 'uncertain' && '⚖️ Outcome Uncertain'}
        </div>
      </div>

      {/* Modifiers */}
      {modifiers.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs text-muted-foreground">Battle Modifiers</span>
          <div className="grid grid-cols-2 gap-2">
            {modifiers.slice(0, 4).map((mod, i) => (
              <div key={i} className={`p-2 rounded-lg text-xs ${
                mod.playerBonus > 0 ? 'bg-accent/10 text-accent' :
                mod.enemyBonus > 0 ? 'bg-destructive/10 text-destructive' :
                'bg-muted/30 text-muted-foreground'
              }`}>
                <Zap className="h-3 w-3 inline mr-1" />
                {mod.name}: {mod.playerBonus > 0 ? `+${mod.playerBonus}%` : `-${mod.enemyBonus}%`}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stakes */}
      <div className="p-3 rounded-xl bg-muted/30 border border-border space-y-2">
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <Flame className="h-3 w-3" /> Stakes
        </span>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Est. Casualties: </span>
            <span className="text-destructive">{estimatedCasualties.min}-{estimatedCasualties.max}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Heat Gain: </span>
            <span className="text-secondary">+15-25</span>
          </div>
        </div>
      </div>

      {/* Enemy Captain */}
      <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
            <Users className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <div className="text-sm font-medium text-foreground">{enemyArmy.captain}</div>
            <div className="text-xs text-muted-foreground">{enemyArmy.faction} Captain</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-2">
        {/* Primary Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onWithdraw}
            className="py-3 rounded-lg bg-muted text-foreground font-medium flex items-center justify-center gap-2"
          >
            <X className="h-4 w-4" />
            Withdraw
          </button>
          <button
            onClick={onFight}
            className="py-3 rounded-lg bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2"
          >
            <Swords className="h-4 w-4" />
            Fight
          </button>
        </div>

        {/* Alternative Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onBribe}
            disabled={!canBribe}
            className="py-2 rounded-lg bg-gold/20 text-gold font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-1"
          >
            <DollarSign className="h-3 w-3" />
            Bribe (${bribeCost.toLocaleString()})
          </button>
          <button
            onClick={onNegotiate}
            className="py-2 rounded-lg bg-secondary/20 text-secondary font-medium text-sm flex items-center justify-center gap-1"
          >
            <HandshakeIcon className="h-3 w-3" />
            Negotiate
          </button>
        </div>
      </div>
    </div>
  );
};