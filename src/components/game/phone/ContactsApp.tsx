import { useState } from 'react';
import { Users, Heart, DollarSign, Briefcase, ChevronRight, Send, AlertTriangle, MessageCircle, Shield, Sword } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { CrewMember, FamilyMember } from '@/types/game';

interface ContactsAppProps {
  crew: CrewMember[];
  family: FamilyMember[];
  money: number;
  onGiftCrew: (crewId: string, amount: number) => void;
  onSendOnMission: (crewId: string) => void;
  onFamilyContact: (familyId: string) => void;
}

type ConversationTopic = 'greeting' | 'loyalty' | 'rumors' | 'advice' | 'personal';

const CREW_RESPONSES: Record<ConversationTopic, { high: string[]; medium: string[]; low: string[] }> = {
  greeting: {
    high: [
      "Boss! Always good to hear from you. What do you need?",
      "Ready and waiting, boss. Just say the word.",
      "You know I've got your back. What's the play?"
    ],
    medium: [
      "Hey boss. What's going on?",
      "You called? I'm listening.",
      "What's the situation?"
    ],
    low: [
      "Yeah? What do you want?",
      "Make it quick, I'm busy.",
      "This better be important."
    ]
  },
  loyalty: {
    high: [
      "You've always treated me right, boss. I'm with you til the end.",
      "After everything you've done for me? I'd take a bullet for you.",
      "The others talk, but I know who really looks out for us."
    ],
    medium: [
      "Things have been... okay. Could be better, could be worse.",
      "I'm doing my job. That's what you pay me for, right?",
      "We're good. Just keep the work coming."
    ],
    low: [
      "Look, I'm starting to wonder if this is worth it.",
      "Some of the boys are talking. Just saying.",
      "Pay's been light lately. Just something to think about."
    ]
  },
  rumors: {
    high: [
      "Word on the street is 14K is making moves in Mong Kok. Be careful out there.",
      "I heard the cops are sniffing around the docks. Might want to lay low.",
      "There's a new player trying to muscle in. Want me to look into it?"
    ],
    medium: [
      "I've heard some things... but nothing concrete.",
      "People are talking about a big score coming up. Don't know details.",
      "The usual stuff. Rivals posturing, cops being cops."
    ],
    low: [
      "Why would I tell you what I've heard?",
      "Information costs money, boss.",
      "Maybe if you treated people better, they'd talk more."
    ]
  },
  advice: {
    high: [
      "If I were you, I'd focus on building up the crew. Loyalty wins wars.",
      "The smart money is on expanding slowly. Don't overextend.",
      "Keep your friends close and your enemies closer. Classic, but true."
    ],
    medium: [
      "Not sure I'm the one to be giving advice...",
      "Just do what you think is right, I guess.",
      "Maybe invest in some better equipment?"
    ],
    low: [
      "You're asking ME for advice? That's rich.",
      "Here's some advice: pay your people better.",
      "I don't get paid enough to think for you."
    ]
  },
  personal: {
    high: [
      "Life's good, boss. The family's doing well. Thanks for asking.",
      "Got my eye on a little place in the New Territories. Saving up.",
      "Honestly? This is the best crew I've ever been with."
    ],
    medium: [
      "Just living day to day, you know how it is.",
      "Nothing special. Work, sleep, repeat.",
      "Personal stuff is personal, boss."
    ],
    low: [
      "Why do you care about my personal life all of a sudden?",
      "None of your business.",
      "We're not friends. Let's keep it professional."
    ]
  }
};

const FAMILY_RESPONSES = {
  greeting: [
    "Ah, young one. It's been a while since we spoke.",
    "The family appreciates your call. How can I help?",
    "Business or pleasure? Either way, I'm listening."
  ],
  concerns: [
    "The elders are watching your progress closely. Don't disappoint.",
    "There are whispers about your loyalty. Actions speak louder than words.",
    "The 36 Oaths are not mere words. Remember them."
  ],
  support: [
    "The family takes care of its own. What do you need?",
    "You've shown promise. Perhaps we can assist you.",
    "Connections are everything in this world. Use them wisely."
  ]
};

export const ContactsApp = ({
  crew,
  family,
  money,
  onGiftCrew,
  onSendOnMission,
  onFamilyContact,
}: ContactsAppProps) => {
  const [selectedCrew, setSelectedCrew] = useState<CrewMember | null>(null);
  const [selectedFamily, setSelectedFamily] = useState<FamilyMember | null>(null);
  const [showCrewDialog, setShowCrewDialog] = useState(false);
  const [showFamilyDialog, setShowFamilyDialog] = useState(false);
  const [giftAmount, setGiftAmount] = useState('500');
  const [dialogMessages, setDialogMessages] = useState<{ from: 'player' | 'npc'; text: string }[]>([]);

  const getLoyaltyTier = (loyalty: number): 'high' | 'medium' | 'low' => {
    if (loyalty > 70) return 'high';
    if (loyalty > 40) return 'medium';
    return 'low';
  };

  const getRandomResponse = (topic: ConversationTopic, loyalty: number): string => {
    const tier = getLoyaltyTier(loyalty);
    const responses = CREW_RESPONSES[topic][tier];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleCrewSelect = (member: CrewMember) => {
    setSelectedCrew(member);
    setShowCrewDialog(true);
    setDialogMessages([{ 
      from: 'npc', 
      text: getRandomResponse('greeting', member.loyalty) 
    }]);
  };

  const handleFamilySelect = (member: FamilyMember) => {
    setSelectedFamily(member);
    setShowFamilyDialog(true);
    onFamilyContact(member.id);
    setDialogMessages([{ 
      from: 'npc', 
      text: FAMILY_RESPONSES.greeting[Math.floor(Math.random() * FAMILY_RESPONSES.greeting.length)]
    }]);
  };

  const handleConversationTopic = (topic: ConversationTopic) => {
    if (!selectedCrew) return;
    
    const playerMessages: Record<ConversationTopic, string> = {
      greeting: "Just checking in.",
      loyalty: "How are things? You happy with how things are going?",
      rumors: "Heard anything interesting on the streets?",
      advice: "What do you think I should focus on?",
      personal: "How's life outside of work?"
    };
    
    setDialogMessages(prev => [
      ...prev,
      { from: 'player', text: playerMessages[topic] },
      { from: 'npc', text: getRandomResponse(topic, selectedCrew.loyalty) }
    ]);
  };

  const handleFamilyTopic = (topic: 'concerns' | 'support') => {
    if (!selectedFamily) return;
    
    const playerMessages = {
      concerns: "Is there anything the family is worried about?",
      support: "I could use some help with something."
    };
    
    setDialogMessages(prev => [
      ...prev,
      { from: 'player', text: playerMessages[topic] },
      { from: 'npc', text: FAMILY_RESPONSES[topic][Math.floor(Math.random() * FAMILY_RESPONSES[topic].length)] }
    ]);
  };

  const handleGift = () => {
    const amount = parseInt(giftAmount) || 0;
    if (amount > 0 && amount <= money && selectedCrew) {
      onGiftCrew(selectedCrew.id, amount);
      const response = amount >= 2000 
        ? "Boss, this is too generous! I won't forget this. 🙏"
        : amount >= 1000 
        ? "Thank you, boss! I'll put this to good use."
        : amount >= 500 
        ? "Appreciated. Thanks for looking out."
        : "Every bit helps. Thanks.";
      
      setDialogMessages(prev => [
        ...prev,
        { from: 'player', text: `Here's $${amount.toLocaleString()} for your hard work.` },
        { from: 'npc', text: response }
      ]);
    }
  };

  const handleSendMission = () => {
    if (selectedCrew) {
      onSendOnMission(selectedCrew.id);
      setDialogMessages(prev => [
        ...prev,
        { from: 'player', text: "I have a job for you. Go earn some money." },
        { from: 'npc', text: "On it, boss. I'll be back with results." }
      ]);
      setTimeout(() => setShowCrewDialog(false), 1000);
    }
  };

  return (
    <>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          {/* Crew Section */}
          <div>
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <Users className="h-3 w-3" /> Crew ({crew.length})
            </h3>
            <div className="space-y-2">
              {crew.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleCrewSelect(member)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <span className="text-accent font-medium">{member.name[0]}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-foreground">{member.name}</div>
                    <div className="text-xs text-muted-foreground">{member.role}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`text-xs ${
                      member.loyalty > 70 ? 'text-accent' : 
                      member.loyalty > 40 ? 'text-gold' : 'text-destructive'
                    }`}>
                      {member.loyalty}%
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Family Section */}
          <div>
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <Heart className="h-3 w-3" /> Family ({family.length})
            </h3>
            <div className="space-y-2">
              {family.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleFamilySelect(member)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                    <span className="text-secondary font-medium">{member.name[0]}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-foreground">{member.name}</div>
                    <div className="text-xs text-muted-foreground">{member.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`text-xs ${
                      member.relationship > 70 ? 'text-accent' : 
                      member.relationship > 40 ? 'text-gold' : 'text-destructive'
                    }`}>
                      {member.relationship}%
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Crew Conversation Dialog */}
      <Dialog open={showCrewDialog} onOpenChange={setShowCrewDialog}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          {selectedCrew && (
            <div className="flex flex-col h-[450px]">
              {/* Header */}
              <div className="p-3 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <span className="text-accent font-medium">{selectedCrew.name[0]}</span>
                  </div>
                  <div>
                    <div className="font-display text-sm text-foreground">{selectedCrew.name}</div>
                    <div className="text-xs text-muted-foreground">{selectedCrew.role} • {selectedCrew.loyalty}% loyal</div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-3">
                <div className="space-y-2">
                  {dialogMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.from === 'player' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-2.5 rounded-lg text-xs ${
                        msg.from === 'player' 
                          ? 'bg-primary text-primary-foreground rounded-br-none' 
                          : 'bg-muted/40 text-foreground rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Conversation Topics */}
              <div className="px-3 py-2 border-t border-border">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <button
                    onClick={() => handleConversationTopic('loyalty')}
                    className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/30 hover:bg-muted/50 text-xs text-foreground"
                  >
                    <Shield className="h-3 w-3" /> Loyalty
                  </button>
                  <button
                    onClick={() => handleConversationTopic('rumors')}
                    className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/30 hover:bg-muted/50 text-xs text-foreground"
                  >
                    <MessageCircle className="h-3 w-3" /> Rumors
                  </button>
                  <button
                    onClick={() => handleConversationTopic('advice')}
                    className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/30 hover:bg-muted/50 text-xs text-foreground"
                  >
                    <Sword className="h-3 w-3" /> Advice
                  </button>
                  <button
                    onClick={() => handleConversationTopic('personal')}
                    className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted/30 hover:bg-muted/50 text-xs text-foreground"
                  >
                    <Heart className="h-3 w-3" /> Personal
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="p-3 border-t border-border space-y-2">
                {/* Gift money */}
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center gap-2 p-2 rounded-lg bg-muted/20 border border-border">
                    <DollarSign className="h-4 w-4 text-gold" />
                    <Input
                      type="number"
                      value={giftAmount}
                      onChange={(e) => setGiftAmount(e.target.value)}
                      className="border-0 bg-transparent p-0 h-auto text-sm"
                      placeholder="Amount"
                    />
                  </div>
                  <button
                    onClick={handleGift}
                    disabled={parseInt(giftAmount) > money || parseInt(giftAmount) <= 0}
                    className="px-3 py-2 rounded-lg bg-gold/20 text-gold border border-gold/40 text-xs font-medium disabled:opacity-50"
                  >
                    Gift
                  </button>
                </div>

                {/* Send on mission */}
                <button
                  onClick={handleSendMission}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-medium"
                >
                  <Briefcase className="h-4 w-4" />
                  Send on Mission
                </button>

                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <AlertTriangle className="h-3 w-3" />
                  <span>Missions have risk - crew can return hurt or fail</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Family Conversation Dialog */}
      <Dialog open={showFamilyDialog} onOpenChange={setShowFamilyDialog}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          {selectedFamily && (
            <div className="flex flex-col h-[400px]">
              {/* Header */}
              <div className="p-3 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                    <span className="text-secondary font-medium">{selectedFamily.name[0]}</span>
                  </div>
                  <div>
                    <div className="font-display text-sm text-foreground">{selectedFamily.name}</div>
                    <div className="text-xs text-muted-foreground">{selectedFamily.title}</div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-3">
                <div className="space-y-2">
                  {dialogMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.from === 'player' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-2.5 rounded-lg text-xs ${
                        msg.from === 'player' 
                          ? 'bg-primary text-primary-foreground rounded-br-none' 
                          : 'bg-muted/40 text-foreground rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Conversation Topics */}
              <div className="p-3 border-t border-border">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFamilyTopic('concerns')}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-muted/30 hover:bg-muted/50 text-xs text-foreground"
                  >
                    <Shield className="h-3 w-3" /> Ask About Concerns
                  </button>
                  <button
                    onClick={() => handleFamilyTopic('support')}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-3 rounded-lg bg-secondary/20 hover:bg-secondary/30 text-xs text-secondary border border-secondary/40"
                  >
                    <Heart className="h-3 w-3" /> Request Support
                  </button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};