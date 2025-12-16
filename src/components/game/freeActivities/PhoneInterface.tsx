import { useState } from 'react';
import { Phone, Users, Heart, Briefcase, X, MessageCircle, User } from 'lucide-react';
import { CrewMember, FamilyMember } from '@/types/game';
import { RomanceState, SpecialistRelationship } from '@/types/gameState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

interface PhoneInterfaceProps {
  crew: CrewMember[];
  family: FamilyMember[];
  romances: RomanceState[];
  specialists: SpecialistRelationship[];
  crewConversations: string[];
  familyCheckIns: string[];
  romanceVisits: string[];
  onCrewConversation: (crewId: string) => void;
  onFamilyCheckIn: (familyId: string) => void;
  onRomanceVisit: (romanceId: string) => void;
  onSpecialistCall: (specialistId: string) => void;
}

export const PhoneInterface = ({
  crew,
  family,
  romances,
  specialists,
  crewConversations,
  familyCheckIns,
  romanceVisits,
  onCrewConversation,
  onFamilyCheckIn,
  onRomanceVisit,
  onSpecialistCall,
}: PhoneInterfaceProps) => {
  const [open, setOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<{ type: string; id: string; name: string } | null>(null);

  const hasUnreadCrew = crew.some(c => !crewConversations.includes(c.id));
  const hasUnreadFamily = family.some(f => !familyCheckIns.includes(f.id));

  const handleContactSelect = (type: string, id: string, name: string) => {
    setSelectedContact({ type, id, name });
  };

  const handleInteract = () => {
    if (!selectedContact) return;
    
    switch (selectedContact.type) {
      case 'crew':
        onCrewConversation(selectedContact.id);
        break;
      case 'family':
        onFamilyCheckIn(selectedContact.id);
        break;
      case 'romance':
        onRomanceVisit(selectedContact.id);
        break;
      case 'specialist':
        onSpecialistCall(selectedContact.id);
        break;
    }
    setSelectedContact(null);
  };

  const getLoyaltyColor = (loyalty: number) => {
    if (loyalty >= 80) return 'text-accent';
    if (loyalty >= 50) return 'text-secondary';
    return 'text-destructive';
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="relative flex items-center gap-3 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border hover:border-primary/30 transition-all w-full">
          <Phone className="h-6 w-6 text-primary" />
          <div className="text-left">
            <div className="text-sm font-medium text-foreground">Phone</div>
            <div className="text-xs text-muted-foreground">Contact your people</div>
          </div>
          {(hasUnreadCrew || hasUnreadFamily) && (
            <span className="absolute top-2 right-2 h-3 w-3 bg-primary rounded-full animate-pulse" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-lg max-h-[80vh] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" />
            Contacts
          </DialogTitle>
        </DialogHeader>

        {selectedContact ? (
          <div className="py-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <User className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <div className="font-medium text-foreground">{selectedContact.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{selectedContact.type}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleInteract} className="flex-1">
                <MessageCircle className="h-4 w-4 mr-2" />
                {selectedContact.type === 'crew' ? 'Have a Conversation' :
                 selectedContact.type === 'family' ? 'Check In' :
                 selectedContact.type === 'romance' ? 'Arrange a Meeting' : 'Call'}
              </Button>
              <Button variant="outline" onClick={() => setSelectedContact(null)}>
                Back
              </Button>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="crew" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-muted/30">
              <TabsTrigger value="crew" className="relative">
                <Users className="h-4 w-4 mr-1" />
                Crew
                {hasUnreadCrew && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
                )}
              </TabsTrigger>
              <TabsTrigger value="family" className="relative">
                Family
                {hasUnreadFamily && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
                )}
              </TabsTrigger>
              <TabsTrigger value="romance">
                <Heart className="h-4 w-4 mr-1" />
              </TabsTrigger>
              <TabsTrigger value="specialists">
                <Briefcase className="h-4 w-4 mr-1" />
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[300px] mt-4">
              <TabsContent value="crew" className="space-y-2 m-0">
                {crew.map((member) => {
                  const hasSpoken = crewConversations.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      onClick={() => handleContactSelect('crew', member.id, member.name)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                        hasSpoken 
                          ? 'bg-muted/20 opacity-70' 
                          : 'bg-muted/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-lg">{member.name[0]}</span>
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-foreground">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.role}</div>
                      </div>
                      <div className={`text-xs ${getLoyaltyColor(member.loyalty)}`}>
                        {member.loyalty}% loyal
                      </div>
                      {hasSpoken && (
                        <span className="text-xs text-muted-foreground">✓</span>
                      )}
                    </button>
                  );
                })}
              </TabsContent>

              <TabsContent value="family" className="space-y-2 m-0">
                {family.map((member) => {
                  const hasCheckedIn = familyCheckIns.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      onClick={() => handleContactSelect('family', member.id, member.name)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                        hasCheckedIn 
                          ? 'bg-muted/20 opacity-70' 
                          : 'bg-muted/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center">
                        <span className="text-lg">{member.name[0]}</span>
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-foreground">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.title}</div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {member.relationship}% relationship
                      </div>
                    </button>
                  );
                })}
              </TabsContent>

              <TabsContent value="romance" className="space-y-2 m-0">
                {romances.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Heart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <div className="text-sm">No romantic interests yet</div>
                    <div className="text-xs">Visit locations to meet people</div>
                  </div>
                ) : (
                  romances.map((romance) => (
                    <button
                      key={romance.interestId}
                      onClick={() => handleContactSelect('romance', romance.interestId, romance.name)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all"
                    >
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Heart className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-foreground">{romance.name}</div>
                        <div className="text-xs text-muted-foreground capitalize">{romance.stage}</div>
                      </div>
                      <div className="text-xs text-primary">
                        {romance.affection}% ❤
                      </div>
                    </button>
                  ))
                )}
              </TabsContent>

              <TabsContent value="specialists" className="space-y-2 m-0">
                {specialists.map((specialist) => (
                  <button
                    key={specialist.id}
                    onClick={() => handleContactSelect('specialist', specialist.id, specialist.name)}
                    disabled={!specialist.available}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                      specialist.available 
                        ? 'bg-muted/30 hover:bg-muted/50' 
                        : 'bg-muted/10 opacity-50'
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
                      <Briefcase className="h-5 w-5 text-accent" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium text-foreground">{specialist.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {specialist.type.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </div>
                    <div className="text-xs text-accent">
                      {specialist.trust}% trust
                    </div>
                  </button>
                ))}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
};
