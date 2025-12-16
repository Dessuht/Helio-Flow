import { FamilyMember } from '@/types/game';
import { Crown, TrendingUp, Heart } from 'lucide-react';

interface FamilyPanelProps {
  family: FamilyMember[];
}

export const FamilyPanel = ({ family }: FamilyPanelProps) => {
  return (
    <div className="card-noir rounded-xl p-6 animate-fade-in">
      <h3 className="font-display text-xl text-foreground mb-4 neon-underline inline-block">
        Family Relations
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {family.map((member) => (
          <div
            key={member.id}
            className="p-4 bg-smoke/50 rounded-lg border border-border hover:border-gold/50 transition-all duration-300 group"
          >
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-4 h-4 text-gold" />
              <span className="font-display text-foreground">{member.name}</span>
            </div>
            
            <p className="text-xs text-gold mb-2">{member.title}</p>
            
            {member.trait && (
              <p className="text-xs text-muted-foreground italic mb-3">"{member.trait}"</p>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Heart className="w-3 h-3" /> Relationship
                </span>
                <span className={member.relationship > 60 ? 'text-neon-cyan' : member.relationship > 30 ? 'text-gold' : 'text-crimson'}>
                  {member.relationship}%
                </span>
              </div>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    member.relationship > 60 ? 'bg-neon-cyan' : member.relationship > 30 ? 'bg-gold' : 'bg-crimson'
                  }`}
                  style={{ width: `${member.relationship}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <TrendingUp className="w-3 h-3" /> Influence
                </span>
                <span className="text-gold">{member.influence}%</span>
              </div>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold transition-all duration-500"
                  style={{ width: `${member.influence}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
