import { useState, useEffect } from 'react';
import { AlertTriangle, Shield, X, Swords } from 'lucide-react';
import { RivalIntervention, RivalFaction, ArmyState, District } from '@/types/game';

interface BattleInterventionCheckProps {
  targetDistrict: District;
  playerReputation: number;
  playerArmy: ArmyState;
  heat: number;
  onResult: (intervention: RivalIntervention | null) => void;
}

const FACTION_AGGRESSION: Record<RivalFaction, number> = {
  '14K': 70,
  'Wo Shing Wo': 50,
  'Big Circle Boys': 80,
  'none': 0,
};

const FACTION_CAPTAINS: Record<RivalFaction, string[]> = {
  '14K': ['Iron Hand Lo', 'Broken Tooth Chan', 'Mad Dog Wong', 'Tiger Claw'],
  'Wo Shing Wo': ['Ghost Face Tam', 'Knife Cheung', 'Silent Wong', 'Cold Blood Li'],
  'Big Circle Boys': ['Thunder Fist', 'Mainland Tiger', 'Red Eagle', 'Dragon Brother'],
  'none': ['Local Boss'],
};

export const calculateIntervention = (
  district: District,
  playerReputation: number,
  playerArmy: ArmyState,
  heat: number
): RivalIntervention => {
  const faction = district.rivalFaction || 'none';
  
  if (faction === 'none' || district.rivalPresence < 20) {
    return {
      willIntervene: false,
      reason: 'No significant rival presence in this territory',
      rivalFaction: faction,
      rivalStrength: 0,
      rivalCaptain: '',
    };
  }

  // Calculate intervention chance
  const baseChance = FACTION_AGGRESSION[faction];
  const notorietyMod = Math.min(playerReputation / 5, 20); // High rep = more likely to defend
  const strengthMod = playerArmy.soldiers > 100 ? -10 : 10; // Strong army deters
  const presenceMod = district.rivalPresence / 3; // Higher presence = more likely
  const heatMod = heat / 5; // High heat = rivals more cautious
  
  const interventionChance = Math.max(10, Math.min(95, 
    baseChance + notorietyMod + strengthMod + presenceMod - heatMod
  ));
  
  const willIntervene = Math.random() * 100 < interventionChance;
  
  const captains = FACTION_CAPTAINS[faction];
  const rivalCaptain = captains[Math.floor(Math.random() * captains.length)];
  
  const baseSoldiers = 30 + Math.floor(district.rivalPresence * 1.5);
  const rivalStrength = baseSoldiers + Math.floor(Math.random() * 40);
  
  let reason = '';
  if (willIntervene) {
    if (district.rivalPresence > 60) {
      reason = `${faction} has deep roots here and will defend their territory`;
    } else if (playerReputation > 50) {
      reason = `Your growing reputation has caught ${faction}'s attention`;
    } else {
      reason = `${rivalCaptain} refuses to let this territory fall`;
    }
  } else {
    if (heat > 50) {
      reason = 'Police activity has made rivals cautious';
    } else if (playerArmy.soldiers > 150) {
      reason = 'Your show of force has intimidated the opposition';
    } else {
      reason = 'Rivals are occupied elsewhere';
    }
  }
  
  return {
    willIntervene,
    reason,
    rivalFaction: faction,
    rivalStrength,
    rivalCaptain,
  };
};

export const BattleInterventionCheck = ({
  targetDistrict,
  playerReputation,
  playerArmy,
  heat,
  onResult,
}: BattleInterventionCheckProps) => {
  const [checking, setChecking] = useState(true);
  const [result, setResult] = useState<RivalIntervention | null>(null);

  useEffect(() => {
    // Simulate checking delay for tension
    const timer = setTimeout(() => {
      const intervention = calculateIntervention(targetDistrict, playerReputation, playerArmy, heat);
      setResult(intervention);
      setChecking(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [targetDistrict, playerReputation, playerArmy, heat]);

  if (checking) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[40vh]">
        <div className="relative">
          <AlertTriangle className="h-16 w-16 text-secondary animate-pulse" />
          <div className="absolute -inset-4 border-2 border-secondary/30 rounded-full animate-ping" />
        </div>
        <h2 className="font-display text-xl text-foreground mt-6 mb-2">Checking for Rivals...</h2>
        <p className="text-sm text-muted-foreground text-center">
          Scouts are surveying enemy response
        </p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="p-4 space-y-4">
      <div className="text-center mb-6">
        {result.willIntervene ? (
          <>
            <div className="p-4 rounded-full bg-destructive/20 w-fit mx-auto mb-4">
              <Swords className="h-12 w-12 text-destructive" />
            </div>
            <h2 className="font-display text-2xl text-destructive">Rival Intervention!</h2>
            <p className="text-sm text-muted-foreground mt-2">{result.reason}</p>
          </>
        ) : (
          <>
            <div className="p-4 rounded-full bg-accent/20 w-fit mx-auto mb-4">
              <Shield className="h-12 w-12 text-accent" />
            </div>
            <h2 className="font-display text-2xl text-accent">Path is Clear</h2>
            <p className="text-sm text-muted-foreground mt-2">{result.reason}</p>
          </>
        )}
      </div>

      {result.willIntervene && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Faction</span>
            <span className="font-medium text-destructive">{result.rivalFaction}</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Captain</span>
            <span className="font-medium text-foreground">{result.rivalCaptain}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Estimated Force</span>
            <span className="font-medium text-foreground">{result.rivalStrength} soldiers</span>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <button
          onClick={() => onResult(null)}
          className="flex-1 py-3 rounded-lg bg-muted text-foreground font-medium flex items-center justify-center gap-2"
        >
          <X className="h-4 w-4" />
          Retreat
        </button>
        <button
          onClick={() => onResult(result)}
          className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2"
        >
          <Swords className="h-4 w-4" />
          {result.willIntervene ? 'Fight' : 'Claim Territory'}
        </button>
      </div>
    </div>
  );
};