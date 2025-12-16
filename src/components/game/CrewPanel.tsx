import { CrewMember } from '@/types/game';
import { User, Shield, Skull, Star, Coins } from 'lucide-react';

interface CrewPanelProps {
  crew: CrewMember[];
}

const roleColors: Record<CrewMember['role'], string> = {
  Bruiser: 'text-crimson',
  Enforcer: 'text-gold',
  Ear: 'text-neon-cyan',
  Soldier: 'text-primary',
  Ghost: 'text-muted-foreground',
  Knife: 'text-neon-magenta',
  'Right Hand': 'text-accent',
  Scout: 'text-green-500',
  Driver: 'text-blue-500',
  Medic: 'text-purple-500',
  Fixer: 'text-orange-500',
  Hacker: 'text-teal-500',
  Advisor: 'text-indigo-500',
  'Weapons Expert': 'text-red-500',
  Runner: 'text-accent', // Added
  Lookout: 'text-secondary', // Added
};

export const CrewPanel = ({ crew }: CrewPanelProps) => {
  return (
    <div className="card-noir rounded-xl p-6 animate-fade-in">
      <h3 className="font-display text-xl text-foreground mb-4 neon-underline inline-block">
        Your Crew
      </h3>

      <div className="space-y-3">
        {crew.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-4 p-3 bg-smoke/50 rounded-lg border border-border hover:border-primary/50 transition-all duration-300 group"
          >
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <User className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">{member.name}</span>
                <span className={`text-xs font-medium ${roleColors[member.role]}`}>
                  {member.role}
                </span>
                {member.trait && (
                  <span className="text-xs text-muted-foreground italic">
                    "{member.trait}"
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 mt-1 text-xs">
                <span className="flex items-center gap-1" title="Loyalty">
                  <Shield className="w-3 h-3 text-neon-cyan" />
                  <span className={member.loyalty < 50 ? 'text-crimson' : 'text-foreground'}>
                    {member.loyalty}%
                  </span>
                </span>
                <span className="flex items-center gap-1" title="Fear">
                  <Skull className="w-3 h-3 text-crimson" />
                  <span>{member.fear}%</span>
                </span>
                <span className="flex items-center gap-1" title="Skill">
                  <Star className="w-3 h-3 text-gold" />
                  <span>{member.skill}</span>
                </span>
                <span className="flex items-center gap-1 text-muted-foreground" title="Upkeep">
                  <Coins className="w-3 h-3" />
                  <span>${member.upkeep}/wk</span>
                </span>
              </div>
            </div>

            {/* Loyalty Bar */}
            <div className="w-20">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    member.loyalty > 70 ? 'bg-neon-cyan' : member.loyalty > 40 ? 'bg-gold' : 'bg-crimson'
                  }`}
                  style={{ width: `${member.loyalty}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Total Crew: <span className="text-foreground">{crew.length}</span>
        </span>
        <span className="text-muted-foreground">
          Weekly Upkeep:{' '}
          <span className="text-gold">
            ${crew.reduce((sum, m) => sum + m.upkeep, 0).toLocaleString()}
          </span>
        </span>
      </div>
    </div>
  );
};