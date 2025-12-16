import { Home, Heart, Star, MessageSquare, Gift, Handshake } from 'lucide-react';
import { FamilyMember } from '@/types/game';
import { Progress } from '@/components/ui/progress';

interface FamilyTabProps {
  family: FamilyMember[];
  money: number;
  actionsRemaining: number;
  onMeet: (member: FamilyMember) => void;
  onGift: (member: FamilyMember) => void;
}

const getRelationshipStatus = (value: number) => {
  if (value >= 80) return { label: 'Devoted', color: 'text-accent' };
  if (value >= 60) return { label: 'Favorable', color: 'text-secondary' };
  if (value >= 40) return { label: 'Neutral', color: 'text-foreground' };
  if (value >= 20) return { label: 'Strained', color: 'text-destructive' };
  return { label: 'Hostile', color: 'text-destructive' };
};

export const FamilyTab = ({
  family,
  money,
  actionsRemaining,
  onMeet,
  onGift,
}: FamilyTabProps) => {
  const avgRelationship = Math.round(family.reduce((sum, m) => sum + m.relationship, 0) / family.length);
  const totalInfluence = family.reduce((sum, m) => sum + m.influence, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Family Members */}
      <div className="lg:col-span-2 space-y-4">
        <div className="card-noir rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl text-foreground flex items-center gap-2">
              <Home className="h-5 w-5 text-secondary" />
              The Family
            </h2>
          </div>

          <div className="grid gap-4">
            {family.map((member) => {
              const status = getRelationshipStatus(member.relationship);
              
              return (
                <div 
                  key={member.id}
                  className="p-4 rounded-lg bg-muted/20 border border-border hover:border-secondary/30 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-display text-lg text-foreground">{member.name}</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-secondary">{member.title}</span>
                        {member.trait && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {member.trait}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${status.color}`}>{status.label}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        <Star className="h-3 w-3 text-gold" />
                        {member.influence} influence
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Heart className="h-3 w-3" /> Relationship
                      </span>
                      <span className={status.color}>{member.relationship}%</span>
                    </div>
                    <Progress 
                      value={member.relationship} 
                      className="h-2 bg-muted"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onMeet(member)}
                      disabled={actionsRemaining <= 0}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded text-sm bg-muted hover:bg-muted/80 text-foreground disabled:opacity-50"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Meet
                    </button>
                    <button
                      onClick={() => onGift(member)}
                      disabled={money < 500}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded text-sm bg-secondary/20 hover:bg-secondary/30 text-secondary disabled:opacity-50"
                    >
                      <Gift className="h-4 w-4" />
                      Gift ($500)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Family Stats Sidebar */}
      <div className="space-y-4">
        <div className="card-noir rounded-lg p-4">
          <h3 className="font-display text-lg text-foreground mb-4">Family Standing</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Average Relationship</span>
              </div>
              <div className="text-3xl font-display text-secondary">{avgRelationship}%</div>
              <Progress 
                value={avgRelationship} 
                className="h-2 bg-muted mt-2"
              />
            </div>
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Combined Influence</span>
                <span className="text-xl font-display text-gold">{totalInfluence}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-noir rounded-lg p-4">
          <h3 className="font-display text-lg text-foreground mb-3">Family Actions</h3>
          <div className="space-y-2">
            <button
              disabled={actionsRemaining <= 0 || money < 500}
              className="w-full flex items-center gap-2 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors text-left disabled:opacity-50"
            >
              <Handshake className="h-5 w-5 text-secondary" />
              <div>
                <div className="text-sm font-medium text-foreground">Attend Ceremony</div>
                <div className="text-xs text-muted-foreground">+10 loyalty ($500)</div>
              </div>
            </button>
            <button
              disabled={actionsRemaining <= 0}
              className="w-full flex items-center gap-2 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors text-left disabled:opacity-50"
            >
              <MessageSquare className="h-5 w-5 text-accent" />
              <div>
                <div className="text-sm font-medium text-foreground">Resolve Dispute</div>
                <div className="text-xs text-muted-foreground">+8 reputation, +3 loyalty</div>
              </div>
            </button>
          </div>
        </div>

        <div className="card-noir rounded-lg p-4">
          <h3 className="font-display text-lg text-foreground mb-3">Hierarchy</h3>
          <div className="space-y-2">
            {family
              .sort((a, b) => b.influence - a.influence)
              .map((member, index) => (
                <div key={member.id} className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground w-4">{index + 1}.</span>
                  <span className="text-foreground flex-1">{member.name}</span>
                  <span className="text-gold">{member.influence}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
