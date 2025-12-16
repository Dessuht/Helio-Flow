import { useState } from 'react';
import { 
  Phone, X, Users, Heart, Swords, Brain, Lock, 
  MessageSquare, AlertTriangle, Gift, ChevronRight 
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FamilyMember, CrewMember } from '@/types/game';

interface PhoneNavProps {
  crew: CrewMember[];
  family: FamilyMember[];
  onCrewContact: (member: CrewMember) => void;
  onFamilyContact: (member: FamilyMember) => void;
}

type PhoneTab = 'family' | 'rivals' | 'missions' | 'secrets';

const RIVAL_CONTACTS = [
  { id: '14k', name: '14K Representative', status: 'hostile', message: 'They are not responding to calls.' },
  { id: 'wsh', name: 'Wo Shing Wo Contact', status: 'neutral', message: 'Perhaps a deal can be made...' },
  { id: 'bcb', name: 'Big Circle Boys', status: 'hostile', message: 'Line disconnected.' },
];

const MISSION_BRIEFINGS = [
  { id: 'm1', title: 'Establish Presence', desc: 'Control your first territory', type: 'main', locked: false },
  { id: 'm2', title: 'Recruit Muscle', desc: 'Build your crew to 5 members', type: 'main', locked: false },
  { id: 'm3', title: 'The Handover', desc: 'Prepare for July 1997', type: 'story', locked: true },
];

const SECRETS = [
  { id: 's1', title: '???', desc: 'Discover secrets through gameplay', locked: true },
  { id: 's2', title: '???', desc: 'Complete missions to unlock', locked: true },
];

export const PhoneNav = ({ crew, family, onCrewContact, onFamilyContact }: PhoneNavProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PhoneTab>('family');

  const tabs: { id: PhoneTab; label: string; icon: React.ElementType }[] = [
    { id: 'family', label: 'Contacts', icon: Users },
    { id: 'rivals', label: 'Rivals', icon: Swords },
    { id: 'missions', label: 'Missions', icon: Brain },
    { id: 'secrets', label: 'Secrets', icon: Lock },
  ];

  const hasNotification = crew.some(c => c.loyalty < 40) || family.some(f => f.relationship < 30);

  return (
    <>
      {/* Phone Button - Used in bottom nav */}
      <button
        onClick={() => setIsOpen(true)}
        className="relative flex flex-col items-center justify-center gap-1"
      >
        <Phone className="h-5 w-5" />
        {hasNotification && (
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-destructive animate-pulse" />
        )}
      </button>

      {/* Phone Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md h-[85vh] flex flex-col p-0 gap-0 bg-card border-border">
          {/* Phone Header */}
          <DialogHeader className="p-4 border-b border-border bg-gradient-to-r from-primary/20 to-transparent">
            <div className="flex items-center justify-between">
              <DialogTitle className="font-display text-lg text-foreground flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Phone
              </DialogTitle>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-lg hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
          </DialogHeader>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors ${
                    activeTab === tab.id 
                      ? 'text-primary border-b-2 border-primary' 
                      : 'text-muted-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-[10px]">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Family/Crew Contacts */}
            {activeTab === 'family' && (
              <div className="space-y-4">
                {/* Crew */}
                <div>
                  <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Crew</h3>
                  <div className="space-y-2">
                    {crew.map(member => (
                      <button
                        key={member.id}
                        onClick={() => {
                          onCrewContact(member);
                          setIsOpen(false);
                        }}
                        className="w-full p-3 rounded-lg bg-muted/30 border border-border hover:border-primary/50 text-left flex items-center justify-between"
                      >
                        <div>
                          <div className="text-sm font-medium text-foreground">{member.name}</div>
                          <div className="text-xs text-muted-foreground">{member.role}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          {member.loyalty < 40 && (
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                          )}
                          <span className={`text-xs ${
                            member.loyalty > 70 ? 'text-accent' : 
                            member.loyalty > 40 ? 'text-secondary' : 'text-destructive'
                          }`}>
                            {member.loyalty}%
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                    {crew.length === 0 && (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        No crew members yet
                      </div>
                    )}
                  </div>
                </div>

                {/* Family */}
                <div>
                  <h3 className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Family</h3>
                  <div className="space-y-2">
                    {family.map(member => (
                      <button
                        key={member.id}
                        onClick={() => {
                          onFamilyContact(member);
                          setIsOpen(false);
                        }}
                        className="w-full p-3 rounded-lg bg-muted/30 border border-border hover:border-primary/50 text-left flex items-center justify-between"
                      >
                        <div>
                          <div className="text-sm font-medium text-foreground">{member.name}</div>
                          <div className="text-xs text-muted-foreground">{member.title}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="h-3 w-3 text-primary" />
                          <span className="text-xs text-primary">{member.relationship}%</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Rivals */}
            {activeTab === 'rivals' && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  Contact rival factions for diplomacy or threats.
                </p>
                {RIVAL_CONTACTS.map(rival => (
                  <div
                    key={rival.id}
                    className="p-3 rounded-lg bg-muted/30 border border-border"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{rival.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        rival.status === 'hostile' 
                          ? 'bg-destructive/20 text-destructive' 
                          : 'bg-secondary/20 text-secondary'
                      }`}>
                        {rival.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground italic">{rival.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Missions */}
            {activeTab === 'missions' && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  AI-generated mission briefings and objectives.
                </p>
                {MISSION_BRIEFINGS.map(mission => (
                  <div
                    key={mission.id}
                    className={`p-3 rounded-lg border ${
                      mission.locked 
                        ? 'bg-muted/10 border-border/50 opacity-60' 
                        : 'bg-muted/30 border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {mission.locked && <Lock className="h-3 w-3 text-muted-foreground" />}
                        <span className="text-sm font-medium text-foreground">{mission.title}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        mission.type === 'main' 
                          ? 'bg-primary/20 text-primary' 
                          : 'bg-secondary/20 text-secondary'
                      }`}>
                        {mission.type}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{mission.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Secrets */}
            {activeTab === 'secrets' && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  Uncover secrets through gameplay and decisions.
                </p>
                {SECRETS.map(secret => (
                  <div
                    key={secret.id}
                    className="p-3 rounded-lg bg-muted/10 border border-border/50 opacity-60"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Lock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground">{secret.title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{secret.desc}</p>
                  </div>
                ))}
                <div className="p-4 mt-4 rounded-lg bg-primary/10 border border-primary/30 text-center">
                  <Gift className="h-6 w-6 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    More secrets unlock as you progress through the story
                  </p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
