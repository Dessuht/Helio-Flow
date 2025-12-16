import { useState } from 'react';
import { Crown, Shield, Users, ChevronRight, Star, Swords, DollarSign, UserPlus, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { FamilyMember, Rank } from '@/types/game';

interface FamilyHierarchyAppProps {
  family: FamilyMember[];
  playerRank: Rank;
  playerReputation: number;
  playerMoney: number;
  onMeetLeader: (memberId: string) => void;
  onRequestFavor: (memberId: string, favorType: 'money' | 'crew' | 'protection') => void;
  onChallenge: (memberId: string) => void;
}

interface HierarchyMember {
  id: string;
  name: string;
  title: string;
  rank: number; // 1 = Dragon Head, 2 = Mountain Lord, etc.
  influence: number;
  relationship: number;
  trait?: string;
  isInteractable: boolean;
  description: string;
}

interface FavorOption {
  type: 'money' | 'crew' | 'protection';
  label: string;
  description: string;
  relationshipCost: number;
  reward: string;
  minRelationship: number;
}

const FAVOR_OPTIONS: FavorOption[] = [
  { 
    type: 'money', 
    label: 'Request Loan', 
    description: 'Ask for financial support',
    relationshipCost: 15,
    reward: '$2,000 - $5,000',
    minRelationship: 40
  },
  { 
    type: 'crew', 
    label: 'Request Manpower', 
    description: 'Borrow crew members for a job',
    relationshipCost: 20,
    reward: '2-3 temporary fighters',
    minRelationship: 50
  },
  { 
    type: 'protection', 
    label: 'Request Protection', 
    description: 'Get family backing against rivals',
    relationshipCost: 25,
    reward: 'Reduced heat, rival caution',
    minRelationship: 60
  },
];

const TRIAD_HIERARCHY: HierarchyMember[] = [
  { id: 'dragon_head', name: 'Chan Siu-Lung', title: 'Dragon Head (龍頭)', rank: 1, influence: 100, relationship: 30, trait: 'Ruthless Strategist', isInteractable: true, description: 'The supreme leader of the Sun Yee On. His word is absolute law.' },
  { id: 'deputy', name: 'Wong Tai-Wai', title: 'Deputy Mountain Lord', rank: 2, influence: 85, relationship: 45, trait: 'Old School', isInteractable: true, description: 'Second in command. Handles day-to-day operations.' },
  { id: 'vanguard', name: 'Lee Pak-Ho', title: 'Vanguard (先鋒)', rank: 3, influence: 75, relationship: 50, trait: 'Enforcer', isInteractable: true, description: 'Military leader. Commands all fighters.' },
  { id: 'incense', name: 'Master Yeung', title: 'Incense Master (香主)', rank: 3, influence: 70, relationship: 55, trait: 'Keeper of Traditions', isInteractable: true, description: 'Oversees rituals and initiations.' },
  { id: 'straw', name: 'Fong Chi-Ming', title: 'Straw Sandal (草鞋)', rank: 4, influence: 60, relationship: 40, trait: 'Negotiator', isInteractable: true, description: 'Liaison between triads. Master diplomat.' },
  { id: 'red_pole_1', name: 'Ah Keung', title: 'Red Pole (紅棍)', rank: 5, influence: 45, relationship: 60, trait: 'Street Fighter', isInteractable: true, description: 'Enforcer and combat specialist.' },
  { id: 'red_pole_2', name: 'Tiger Lam', title: 'Red Pole (紅棍)', rank: 5, influence: 50, relationship: 35, trait: 'Ambitious', isInteractable: true, description: 'Rising star. Hungry for power.' },
  { id: 'white_fan', name: 'Accountant Ho', title: 'White Paper Fan (白紙扇)', rank: 5, influence: 55, relationship: 70, trait: 'Money Mind', isInteractable: true, description: 'Financial advisor. Manages all money.' },
];

const LOW_RANK_MEMBERS = [
  'Blue Lantern Chan', 'Little Dragon', 'Fat Boy Wong', 'Skinny Ma',
  'Old Ghost', 'Brother Hung', 'Ah Fai', 'Scar Face Lo',
  'Quick Hand Lee', 'Silent Wang', 'Big Ear', 'Lucky Chen',
];

const MEETING_OUTCOMES = [
  { text: "You discuss family business. Your standing improves.", relationshipGain: 10, reputationGain: 5 },
  { text: "The elder shares wisdom about navigating these troubled times.", relationshipGain: 15, reputationGain: 3 },
  { text: "A tense conversation. You're tested on your loyalty.", relationshipGain: 5, reputationGain: 8 },
  { text: "The meeting goes well. You're given a small task to prove yourself.", relationshipGain: 12, reputationGain: 10 },
];

export const FamilyHierarchyApp = ({
  family,
  playerRank,
  playerReputation,
  playerMoney,
  onMeetLeader,
  onRequestFavor,
  onChallenge,
}: FamilyHierarchyAppProps) => {
  const [selectedMember, setSelectedMember] = useState<HierarchyMember | null>(null);
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [showFavorDialog, setShowFavorDialog] = useState(false);
  const [showMeetingResult, setShowMeetingResult] = useState(false);
  const [meetingResult, setMeetingResult] = useState<typeof MEETING_OUTCOMES[0] | null>(null);

  const handleMemberSelect = (member: HierarchyMember) => {
    if (member.isInteractable) {
      setSelectedMember(member);
      setShowMemberDialog(true);
    }
  };

  const handleMeeting = () => {
    if (!selectedMember) return;
    const outcome = MEETING_OUTCOMES[Math.floor(Math.random() * MEETING_OUTCOMES.length)];
    setMeetingResult(outcome);
    setShowMemberDialog(false);
    setShowMeetingResult(true);
    onMeetLeader(selectedMember.id);
  };

  const handleFavorRequest = (favor: FavorOption) => {
    if (!selectedMember) return;
    onRequestFavor(selectedMember.id, favor.type);
    setShowFavorDialog(false);
    setSelectedMember(null);
  };

  const handleChallenge = () => {
    if (!selectedMember) return;
    onChallenge(selectedMember.id);
    setShowMemberDialog(false);
    setSelectedMember(null);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-gold" />;
    if (rank <= 3) return <Shield className="h-5 w-5 text-primary" />;
    if (rank <= 5) return <Star className="h-5 w-5 text-secondary" />;
    return <Users className="h-5 w-5 text-muted-foreground" />;
  };

  const getRelationshipColor = (relationship: number) => {
    if (relationship >= 70) return 'text-accent';
    if (relationship >= 40) return 'text-gold';
    return 'text-destructive';
  };

  return (
    <>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
            <div className="flex items-center gap-2 mb-1">
              <Crown className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Sun Yee On Hierarchy</span>
            </div>
            <p className="text-xs text-muted-foreground">Your rank: {playerRank}</p>
          </div>

          {/* High Ranking Members */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Leadership</h3>
            {TRIAD_HIERARCHY.map((member) => (
              <button
                key={member.id}
                onClick={() => handleMemberSelect(member)}
                className={`w-full p-3 rounded-lg border transition-colors text-left ${
                  member.isInteractable 
                    ? 'bg-muted/20 border-border hover:bg-muted/40 cursor-pointer'
                    : 'bg-muted/10 border-border/50 cursor-default opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center">
                    {getRankIcon(member.rank)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-foreground">{member.name}</span>
                      {member.trait && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/20 text-secondary">
                          {member.trait}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">{member.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Influence</div>
                      <div className="text-sm font-medium text-foreground">{member.influence}%</div>
                    </div>
                    {member.isInteractable && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Low Ranking Members (non-interactable list) */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground">
              Street Level ({LOW_RANK_MEMBERS.length})
            </h3>
            <div className="p-3 rounded-lg bg-muted/10 border border-border/50">
              <div className="flex flex-wrap gap-2">
                {LOW_RANK_MEMBERS.map((name, idx) => (
                  <span 
                    key={idx}
                    className="text-xs px-2 py-1 rounded bg-muted/20 text-muted-foreground"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Member Interaction Dialog */}
      <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          {selectedMember && (
            <div className="p-4 space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-card border-2 border-border flex items-center justify-center">
                  {getRankIcon(selectedMember.rank)}
                </div>
                <div>
                  <div className="font-display text-lg text-foreground">{selectedMember.name}</div>
                  <div className="text-xs text-muted-foreground">{selectedMember.title}</div>
                  {selectedMember.trait && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/20 text-secondary">
                      {selectedMember.trait}
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground">
                {selectedMember.description}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-muted/20">
                  <div className="text-xs text-muted-foreground">Influence</div>
                  <div className="font-display text-lg text-foreground">{selectedMember.influence}%</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <div className="text-xs text-muted-foreground">Relationship</div>
                  <div className={`font-display text-lg ${getRelationshipColor(selectedMember.relationship)}`}>
                    {selectedMember.relationship}%
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={handleMeeting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-primary/20 text-primary border border-primary/40 font-medium"
                >
                  <Users className="h-4 w-4" />
                  Request Meeting
                </button>
                
                <button
                  onClick={() => { setShowMemberDialog(false); setShowFavorDialog(true); }}
                  disabled={selectedMember.relationship < 40}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-gold/20 text-gold border border-gold/40 font-medium disabled:opacity-50"
                >
                  <Star className="h-4 w-4" />
                  Request Favor
                  {selectedMember.relationship < 40 && (
                    <span className="text-xs">(Need 40%)</span>
                  )}
                </button>

                {selectedMember.rank >= 5 && (
                  <button
                    onClick={handleChallenge}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-destructive/20 text-destructive border border-destructive/40 font-medium"
                  >
                    <Swords className="h-4 w-4" />
                    Challenge Position
                  </button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Favor Selection Dialog */}
      <Dialog open={showFavorDialog} onOpenChange={setShowFavorDialog}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          <div className="p-4 space-y-4">
            <div className="text-center">
              <h3 className="font-display text-lg text-foreground">Request a Favor</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Choose wisely. Favors come with obligations.
              </p>
            </div>

            <div className="space-y-2">
              {FAVOR_OPTIONS.map((favor) => {
                const canRequest = (selectedMember?.relationship || 0) >= favor.minRelationship;
                return (
                  <button
                    key={favor.type}
                    onClick={() => handleFavorRequest(favor)}
                    disabled={!canRequest}
                    className="w-full p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 disabled:opacity-50 disabled:cursor-not-allowed text-left transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center">
                        {favor.type === 'money' && <DollarSign className="h-5 w-5 text-gold" />}
                        {favor.type === 'crew' && <UserPlus className="h-5 w-5 text-gold" />}
                        {favor.type === 'protection' && <Shield className="h-5 w-5 text-gold" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm text-foreground">{favor.label}</div>
                        <div className="text-xs text-muted-foreground">{favor.description}</div>
                        <div className="flex items-center gap-3 mt-2 text-xs">
                          <span className="text-accent">Reward: {favor.reward}</span>
                          <span className="text-destructive">-{favor.relationshipCost}% relationship</span>
                        </div>
                        {!canRequest && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-destructive">
                            <AlertTriangle className="h-3 w-3" />
                            Need {favor.minRelationship}% relationship
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Meeting Result Dialog */}
      <Dialog open={showMeetingResult} onOpenChange={setShowMeetingResult}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          <div className="p-4 space-y-4">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-display text-lg text-foreground">Meeting Complete</h3>
            </div>

            {meetingResult && (
              <>
                <p className="text-sm text-muted-foreground text-center">
                  {meetingResult.text}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-accent/20 text-center">
                    <div className="text-xs text-muted-foreground">Relationship</div>
                    <div className="font-display text-lg text-accent">+{meetingResult.relationshipGain}%</div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/20 text-center">
                    <div className="text-xs text-muted-foreground">Reputation</div>
                    <div className="font-display text-lg text-primary">+{meetingResult.reputationGain}</div>
                  </div>
                </div>
              </>
            )}

            <button
              onClick={() => setShowMeetingResult(false)}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium"
            >
              Continue
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
