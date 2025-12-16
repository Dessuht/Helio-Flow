import { useState } from 'react';
import { Users, Swords, Handshake, AlertTriangle, ChevronRight, Crown, Shield, Target, MessageCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { RIVAL_FACTIONS, RivalFaction } from '@/types/factions';

interface RivalFactionsAppProps {
  playerReputation: number;
  playerTerritory: number; // count of controlled districts
  onRequestMeeting: (factionId: string) => void;
  onProposeAlliance: (factionId: string) => void;
  onDeclareWar: (factionId: string) => void;
}

const getDispositionLabel = (disposition: number) => {
  if (disposition >= 50) return { label: 'Allied', color: 'text-accent', bg: 'bg-accent/20' };
  if (disposition >= 20) return { label: 'Friendly', color: 'text-secondary', bg: 'bg-secondary/20' };
  if (disposition >= -20) return { label: 'Neutral', color: 'text-muted-foreground', bg: 'bg-muted/20' };
  if (disposition >= -50) return { label: 'Hostile', color: 'text-gold', bg: 'bg-gold/20' };
  return { label: 'At War', color: 'text-destructive', bg: 'bg-destructive/20' };
};

export const RivalFactionsApp = ({
  playerReputation,
  playerTerritory,
  onRequestMeeting,
  onProposeAlliance,
  onDeclareWar,
}: RivalFactionsAppProps) => {
  const [selectedFaction, setSelectedFaction] = useState<typeof RIVAL_FACTIONS[0] | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const handleFactionClick = (faction: typeof RIVAL_FACTIONS[0]) => {
    setSelectedFaction(faction);
    setShowDialog(true);
  };

  return (
    <>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
            <div className="flex items-center gap-2 mb-1">
              <Swords className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-foreground">Rival Triads</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Meet with rivals to negotiate, form alliances, or declare war
            </p>
          </div>

          {/* Your Standing */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-center">
              <div className="text-lg font-display text-primary">{playerReputation}</div>
              <div className="text-[10px] text-muted-foreground">YOUR REP</div>
            </div>
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/30 text-center">
              <div className="text-lg font-display text-accent">{playerTerritory}</div>
              <div className="text-[10px] text-muted-foreground">TERRITORIES</div>
            </div>
          </div>

          {/* Faction List */}
          <div className="space-y-3">
            {RIVAL_FACTIONS.map((faction) => {
              const status = getDispositionLabel(faction.disposition);
              const dragonHead = faction.leaders.find(l => l.id === faction.dragonHead);
              
              return (
                <button
                  key={faction.id}
                  onClick={() => handleFactionClick(faction)}
                  className="w-full p-4 rounded-xl border border-border bg-card hover:bg-muted/30 text-left transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: `${faction.color}30` }}
                      >
                        <Users className="h-5 w-5" style={{ color: faction.color }} />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{faction.name}</div>
                        <div className="text-xs text-muted-foreground">{faction.chineseName}</div>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${status.bg} ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs mb-2">
                    <div>
                      <div className="text-foreground font-medium">{faction.strength}%</div>
                      <div className="text-muted-foreground">Strength</div>
                    </div>
                    <div>
                      <div className="text-foreground font-medium">{faction.crewSize}</div>
                      <div className="text-muted-foreground">Crew</div>
                    </div>
                    <div>
                      <div className="text-foreground font-medium">{faction.territory.length}</div>
                      <div className="text-muted-foreground">Turf</div>
                    </div>
                  </div>

                  {dragonHead && (
                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <Crown className="h-3 w-3 text-gold" />
                      <span className="text-xs text-muted-foreground">
                        Led by <span className="text-foreground">{dragonHead.name}</span>
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollArea>

      {/* Faction Detail Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-sm p-0 bg-card border-border overflow-hidden">
          {selectedFaction && (
            <div className="p-4 space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${selectedFaction.color}30` }}
                >
                  <Users className="h-7 w-7" style={{ color: selectedFaction.color }} />
                </div>
                <div>
                  <div className="font-display text-xl text-foreground">{selectedFaction.name}</div>
                  <div className="text-sm text-muted-foreground">{selectedFaction.chineseName}</div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">{selectedFaction.description}</p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-muted/20">
                  <div className="text-xs text-muted-foreground mb-1">Power</div>
                  <Progress value={selectedFaction.strength} className="h-2" />
                  <div className="text-right text-xs text-foreground mt-1">{selectedFaction.strength}%</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <div className="text-xs text-muted-foreground mb-1">Disposition</div>
                  <Progress 
                    value={50 + selectedFaction.disposition / 2} 
                    className="h-2 [&>div]:bg-accent" 
                  />
                  <div className="text-right text-xs text-foreground mt-1">
                    {selectedFaction.disposition > 0 ? '+' : ''}{selectedFaction.disposition}
                  </div>
                </div>
              </div>

              {/* Specialties */}
              <div>
                <div className="text-xs text-muted-foreground mb-2">Specialties</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFaction.specialties.map((spec, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-1 rounded-full bg-secondary/20 text-secondary">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Leadership */}
              <div>
                <div className="text-xs text-muted-foreground mb-2">Leadership</div>
                <div className="space-y-2">
                  {selectedFaction.leaders.map((leader) => (
                    <div key={leader.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20">
                      <Crown className="h-4 w-4 text-gold" />
                      <div className="flex-1">
                        <div className="text-sm text-foreground">{leader.name}</div>
                        <div className="text-xs text-muted-foreground">{leader.title}</div>
                      </div>
                      <div className={`text-xs ${leader.disposition >= 0 ? 'text-accent' : 'text-destructive'}`}>
                        {leader.disposition >= 0 ? '+' : ''}{leader.disposition}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2 border-t border-border">
                <button
                  onClick={() => { onRequestMeeting(selectedFaction.id); setShowDialog(false); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-secondary/20 text-secondary border border-secondary/40 font-medium"
                >
                  <MessageCircle className="h-4 w-4" />
                  Request Meeting
                </button>
                
                <button
                  onClick={() => { onProposeAlliance(selectedFaction.id); setShowDialog(false); }}
                  disabled={selectedFaction.disposition < 20 || playerReputation < 200}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-accent/20 text-accent border border-accent/40 font-medium disabled:opacity-50"
                >
                  <Handshake className="h-4 w-4" />
                  Propose Alliance
                  {(selectedFaction.disposition < 20 || playerReputation < 200) && (
                    <span className="text-xs">(Need 200+ rep, 20+ disposition)</span>
                  )}
                </button>

                <button
                  onClick={() => { onDeclareWar(selectedFaction.id); setShowDialog(false); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-destructive/20 text-destructive border border-destructive/40 font-medium"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Declare War
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
