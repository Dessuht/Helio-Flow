import { Check, Trophy, Target } from 'lucide-react';
import { Objective } from '@/types/game';
import { PlayerCharacter } from '@/types/character';
import { Progress } from '@/components/ui/progress';

interface ObjectivesPanelProps {
  objectives: Objective[];
  character: PlayerCharacter | null;
}

export const ObjectivesPanel = ({ objectives, character }: ObjectivesPanelProps) => {
  const completedCount = objectives.filter(o => o.completed).length;

  return (
    <div className="space-y-4">
      {/* Character Summary */}
      {character && (
        <div className="card-noir rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-2xl">{['👤', '🧔', '😎', '🤵', '💪', '🕶️'][character.appearance.avatar - 1]}</div>
            <div>
              <div className="font-display text-foreground">{character.nickname || character.name}</div>
              <div className="text-xs text-secondary">{character.origin.name}</div>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 text-center">
            {(Object.entries(character.stats) as [string, number][]).map(([stat, value]) => {
              const bonus = character.origin.bonuses.find(b => b.stat === stat)?.value || 0;
              return (
                <div key={stat} className="p-1">
                  <div className="text-sm font-medium text-primary">{value + bonus}</div>
                  <div className="text-[8px] text-muted-foreground uppercase">{stat.slice(0, 3)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Objectives */}
      <div className="card-noir rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-lg text-foreground flex items-center gap-2">
            <Target className="h-4 w-4 text-secondary" />
            Objectives
          </h3>
          <span className="text-xs text-muted-foreground">{completedCount}/{objectives.length}</span>
        </div>
        
        <div className="space-y-3">
          {objectives.map((obj) => (
            <div 
              key={obj.id}
              className={`p-3 rounded-lg border transition-colors ${
                obj.completed 
                  ? 'bg-accent/10 border-accent/30' 
                  : 'bg-muted/20 border-border'
              }`}
            >
              <div className="flex items-start gap-2">
                {obj.completed ? (
                  <Check className="h-4 w-4 text-accent mt-0.5" />
                ) : (
                  <Trophy className="h-4 w-4 text-secondary mt-0.5" />
                )}
                <div className="flex-1">
                  <div className={`text-sm font-medium ${obj.completed ? 'text-accent line-through' : 'text-foreground'}`}>
                    {obj.title}
                  </div>
                  <div className="text-xs text-muted-foreground">{obj.description}</div>
                  
                  {!obj.completed && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-foreground">{obj.progress}/{obj.target}</span>
                      </div>
                      <Progress value={(obj.progress / obj.target) * 100} className="h-1.5 bg-muted" />
                    </div>
                  )}

                  <div className="flex gap-2 mt-2 text-xs">
                    {obj.reward.money && (
                      <span className="text-gold">+${obj.reward.money}</span>
                    )}
                    {obj.reward.reputation && (
                      <span className="text-secondary">+{obj.reward.reputation} Rep</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
