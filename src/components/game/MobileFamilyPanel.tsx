import { Home, Gift, MessageCircle, Heart, Star, AlertTriangle } from 'lucide-react';
import { FamilyMember } from '@/types/game';
import { Progress } from '@/components/ui/progress';

interface MobileFamilyPanelProps {
  family: FamilyMember[];
  money: number;
  actionsRemaining: number;
  onMeet: (member: FamilyMember) => void;
  onGift: (member: FamilyMember) => void;
}

const relationshipLabel = (value: number) => {
  if (value >= 80) return { label: 'Devoted', color: 'text-accent' };
  if (value >= 60) return { label: 'Close', color: 'text-secondary' };
  if (value >= 40) return { label: 'Neutral', color: 'text-muted-foreground' };
  if (value >= 20) return { label: 'Strained', color: 'text-gold' };
  return { label: 'Hostile', color: 'text-destructive' };
};

export const MobileFamilyPanel = ({
  family,
  money,
  actionsRemaining,
  onMeet,
  onGift,
}: MobileFamilyPanelProps) => {
  const avgRelationship = Math.floor(family.reduce((sum, f) => sum + f.relationship, 0) / family.length);
  const troubledMembers = family.filter(f => f.relationship < 40).length;

  return (
    <div className="p-4 space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-secondary/10 border border-secondary/20">
          <div className="flex items-center gap-2 mb-1">
            <Home className="h-4 w-4 text-secondary" />
            <span className="text-xs text-muted-foreground">FAMILY</span>
          </div>
          <div className="text-2xl font-display text-foreground">{family.length}</div>
          <div className="text-xs text-muted-foreground">members</div>
        </div>
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
          <div className="flex items-center gap-2 mb-1">
            <Heart className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">AVG BOND</span>
          </div>
          <div className="text-2xl font-display text-primary">{avgRelationship}%</div>
        </div>
      </div>

      {/* Warning if troubled relationships */}
      {troubledMembers > 0 && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
          <div className="flex-1">
            <div className="text-sm font-medium text-foreground">
              {troubledMembers} strained relationship{troubledMembers > 1 ? 's' : ''}
            </div>
            <div className="text-xs text-muted-foreground">Spend time with family to improve bonds</div>
          </div>
        </div>
      )}

      {/* Family List */}
      <div className="space-y-3">
        {family.map((member) => {
          const status = relationshipLabel(member.relationship);
          return (
            <div
              key={member.id}
              className="p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border"
            >
              <div className="flex items-start justify-between mb-3">
              <div>
                  <div className="font-medium text-foreground">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.title}</div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className={`h-4 w-4 ${status.color}`} />
                  <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Relationship</span>
                  <span className="text-secondary">{member.relationship}%</span>
                </div>
                <Progress value={member.relationship} className="h-2 [&>div]:bg-secondary" />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onMeet(member)}
                  disabled={actionsRemaining <= 0}
                  className="flex-1 py-2.5 rounded-lg bg-secondary/20 text-secondary text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-secondary/30 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Meet
                </button>
                <button
                  onClick={() => onGift(member)}
                  disabled={money < 500}
                  className="flex-1 py-2.5 rounded-lg bg-gold/20 text-gold text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-gold/30 transition-colors"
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
  );
};
