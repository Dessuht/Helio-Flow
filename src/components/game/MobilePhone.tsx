import { useState } from 'react';
import { 
  Phone, User, Users, MessageSquare, TrendingUp, 
  Newspaper, FileText, ChevronLeft, X, Home,
  Heart, Briefcase, DollarSign, ArrowUpRight, ArrowDownRight, Plus, Minus,
  Landmark, Crown, Swords
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { CrewMember, FamilyMember, Rank, District } from '@/types/game';
import { PlayerCharacter } from '@/types/character';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { StockMarketApp } from './phone/StockMarketApp';
import { ContactsApp } from './phone/ContactsApp';
import { FamilyHierarchyApp } from './phone/FamilyHierarchyApp';
import { BankApp } from './phone/BankApp';
import { RankProgressionApp } from './phone/RankProgressionApp';
import { RivalFactionsApp } from './phone/RivalFactionsApp';
import gangsterPortrait from '@/assets/gangster-portrait-1.png';

interface PortfolioEntry {
  shares: number;
  avgBuyPrice: number;
}

interface MobilePhoneProps {
  isOpen: boolean;
  onClose: () => void;
  character: PlayerCharacter | null;
  crew: CrewMember[];
  family: FamilyMember[];
  money: number;
  bankBalance: number;
  portfolioValue: number;
  weeklyNews: string[];
  intel: string[];
  portfolio: Record<string, PortfolioEntry>;
  unspentSkillPoints: number;
  playerRank: Rank;
  playerReputation: number;
  districts: District[];
  familyName?: string;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
  onCrewContact: (crewId: string) => void;
  onFamilyContact: (familyId: string) => void;
  onBuyStock: (stockId: string, shares: number, totalCost: number, pricePerShare: number) => void;
  onSellStock: (stockId: string, shares: number, totalValue: number) => void;
  onUpgradeStat: (stat: keyof PlayerCharacter['stats']) => void;
  onGiftCrew: (crewId: string, amount: number) => void;
  onSendCrewMission: (crewId: string) => void;
  onMeetLeader: (memberId: string) => void;
  onRequestFavor: (memberId: string, favorType: 'money' | 'crew' | 'protection') => void;
  onChallenge: (memberId: string) => void;
  onRivalMeeting?: (factionId: string) => void;
  onRivalAlliance?: (factionId: string) => void;
  onRivalWar?: (factionId: string) => void;
  onAcceptRankMission?: (missionId: string) => void;
}

type PhoneApp = 'home' | 'profile' | 'contacts' | 'messages' | 'investments' | 'news' | 'notes' | 'family' | 'bank' | 'rank' | 'rivals';

const APPS = [
  { id: 'profile' as PhoneApp, name: 'Profile', icon: User, color: 'bg-primary' },
  { id: 'rank' as PhoneApp, name: 'Rank', icon: Crown, color: 'bg-gold/80' },
  { id: 'bank' as PhoneApp, name: 'Bank', icon: Landmark, color: 'bg-accent' },
  { id: 'contacts' as PhoneApp, name: 'Contacts', icon: Users, color: 'bg-secondary' },
  { id: 'family' as PhoneApp, name: 'Family', icon: Home, color: 'bg-primary/70' },
  { id: 'rivals' as PhoneApp, name: 'Rivals', icon: Swords, color: 'bg-destructive/80' },
  { id: 'investments' as PhoneApp, name: 'Invest', icon: TrendingUp, color: 'bg-gold/60' },
  { id: 'news' as PhoneApp, name: 'News', icon: Newspaper, color: 'bg-muted-foreground' },
];

export const MobilePhone = ({
  isOpen,
  onClose,
  character,
  crew,
  family,
  money,
  bankBalance,
  portfolioValue,
  weeklyNews,
  intel,
  portfolio,
  unspentSkillPoints,
  playerRank,
  playerReputation,
  districts,
  familyName = 'Sun Yee On',
  onDeposit,
  onWithdraw,
  onCrewContact,
  onFamilyContact,
  onBuyStock,
  onSellStock,
  onUpgradeStat,
  onGiftCrew,
  onSendCrewMission,
  onMeetLeader,
  onRequestFavor,
  onChallenge,
  onRivalMeeting,
  onRivalAlliance,
  onRivalWar,
  onAcceptRankMission,
}: MobilePhoneProps) => {
  const [currentApp, setCurrentApp] = useState<PhoneApp>('home');

  const controlledDistricts = districts.filter(d => d.controlPercent >= 50).length;

  const handleBack = () => {
    setCurrentApp('home');
  };

  const renderHomeScreen = () => (
    <div className="p-4">
      {/* Status bar */}
      <div className="flex justify-between items-center mb-6 text-xs text-muted-foreground">
        <span>Hong Kong Mobile</span>
        <span>1997</span>
      </div>

      {/* App Grid */}
      <div className="grid grid-cols-3 gap-4">
        {APPS.map((app) => {
          const Icon = app.icon;
          return (
            <button
              key={app.id}
              onClick={() => setCurrentApp(app.id)}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-muted/30 transition-colors"
            >
              <div className={`w-14 h-14 rounded-2xl ${app.color} flex items-center justify-center shadow-lg`}>
                <Icon className="h-7 w-7 text-white" />
              </div>
              <span className="text-xs text-foreground">{app.name}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="mt-8 p-4 rounded-xl bg-muted/20 border border-border">
        <div className="grid grid-cols-3 gap-2">
          <div>
            <div className="text-xs text-muted-foreground">Cash</div>
            <div className="font-display text-sm text-foreground">${money.toLocaleString()}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Bank</div>
            <div className="font-display text-sm text-accent">${bankBalance.toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Invested</div>
            <div className="font-display text-sm text-gold">${portfolioValue.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProfileApp = () => {
    if (!character) {
      return (
        <div className="p-4 text-center text-muted-foreground">
          No character data available.
        </div>
      );
    }

    return (
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          {/* Avatar & Name */}
          <div className="text-center">
            <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-primary shadow-lg mb-3">
              <img 
                src={gangsterPortrait} 
                alt={character.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="font-display text-xl text-foreground">{character.name}</h2>
            <p className="text-sm text-muted-foreground">{character.origin.name}</p>
          </div>

          {/* Skill Points Available */}
          {unspentSkillPoints > 0 && (
            <div className="p-3 rounded-lg bg-accent/20 border border-accent/40">
              <div className="flex items-center justify-between">
                <span className="text-sm text-accent font-medium">Skill Points Available</span>
                <span className="font-display text-lg text-accent">{unspentSkillPoints}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Tap + to upgrade stats</p>
            </div>
          )}

          {/* Stats with upgrade buttons */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Attributes</h3>
            {Object.entries(character.stats).map(([stat, value]) => (
              <div key={stat} className="space-y-1">
                <div className="flex justify-between items-center text-sm">
                  <span className="capitalize text-foreground">{stat}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-medium">{value}</span>
                    {unspentSkillPoints > 0 && value < 10 && (
                      <button
                        onClick={() => onUpgradeStat(stat as keyof PlayerCharacter['stats'])}
                        className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center hover:bg-accent/40 transition-colors"
                      >
                        <Plus className="h-3 w-3 text-accent" />
                      </button>
                    )}
                  </div>
                </div>
                <Progress value={value * 10} className="h-1.5" />
              </div>
            ))}
          </div>

          {/* Traits */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Traits</h3>
            <div className="flex flex-wrap gap-2">
              {character.traits.map((trait) => (
                <div
                  key={trait.id}
                  className="px-3 py-1.5 rounded-full bg-secondary/20 border border-secondary/40"
                >
                  <span className="text-xs text-secondary">{trait.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Origin Story */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Background</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {character.origin.description}
            </p>
          </div>
        </div>
      </ScrollArea>
    );
  };

  const renderContactsApp = () => (
    <ContactsApp
      crew={crew}
      family={family}
      money={money}
      onGiftCrew={onGiftCrew}
      onSendOnMission={onSendCrewMission}
      onFamilyContact={onFamilyContact}
    />
  );

  const renderFamilyApp = () => (
    <FamilyHierarchyApp
      family={family}
      playerRank={playerRank}
      playerReputation={playerReputation}
      playerMoney={money}
      onMeetLeader={onMeetLeader}
      onRequestFavor={onRequestFavor}
      onChallenge={onChallenge}
    />
  );

  const renderInvestmentsApp = () => (
    <StockMarketApp
      money={money}
      portfolio={portfolio}
      onBuyStock={onBuyStock}
      onSellStock={onSellStock}
    />
  );

  const renderNewsApp = () => (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-3">
        <div className="text-center border-b border-border pb-3 mb-3">
          <h2 className="font-display text-lg text-foreground">South China Morning Post</h2>
          <div className="text-xs text-muted-foreground">Week in Review</div>
        </div>
        {weeklyNews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Newspaper className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <div className="text-sm">No news this week</div>
          </div>
        ) : (
          weeklyNews.map((headline, index) => (
            <div key={index} className="p-3 rounded-lg bg-muted/20 border border-border">
              <p className="text-sm text-foreground">{headline}</p>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );

  const renderNotesApp = () => (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-3">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Gathered Intel</h3>
        {intel.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <div className="text-sm">No intel gathered yet</div>
            <div className="text-xs mt-1">Complete jobs and talk to contacts</div>
          </div>
        ) : (
          intel.map((note, index) => (
            <div key={index} className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
              <p className="text-sm text-foreground">{note}</p>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );

  const renderBankApp = () => (
    <BankApp
      money={money}
      bankBalance={bankBalance}
      onDeposit={onDeposit}
      onWithdraw={onWithdraw}
    />
  );

  const renderRankApp = () => (
    <RankProgressionApp
      currentRank={playerRank}
      reputation={playerReputation}
      familyName={familyName}
      onAcceptMission={onAcceptRankMission}
    />
  );

  const renderRivalsApp = () => (
    <RivalFactionsApp
      playerReputation={playerReputation}
      playerTerritory={controlledDistricts}
      onRequestMeeting={onRivalMeeting || (() => {})}
      onProposeAlliance={onRivalAlliance || (() => {})}
      onDeclareWar={onRivalWar || (() => {})}
    />
  );

  const renderCurrentApp = () => {
    switch (currentApp) {
      case 'home': return renderHomeScreen();
      case 'profile': return renderProfileApp();
      case 'contacts': return renderContactsApp();
      case 'family': return renderFamilyApp();
      case 'bank': return renderBankApp();
      case 'rank': return renderRankApp();
      case 'rivals': return renderRivalsApp();
      case 'investments': return renderInvestmentsApp();
      case 'news': return renderNewsApp();
      case 'notes': return renderNotesApp();
      default: return renderHomeScreen();
    }
  };

  const currentAppData = APPS.find(a => a.id === currentApp);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm p-0 bg-card border-border overflow-hidden">
        {/* Phone Frame */}
        <div className="relative">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-background rounded-b-xl z-10" />
          
          {/* Header */}
          {currentApp !== 'home' && (
            <div className="flex items-center justify-between p-4 pt-8 border-b border-border bg-muted/20">
              <button onClick={handleBack} className="flex items-center gap-1 text-primary">
                <ChevronLeft className="h-5 w-5" />
                <span className="text-sm">Back</span>
              </button>
              <h2 className="font-display text-base text-foreground">
                {currentAppData?.name || 'Phone'}
              </h2>
              <div className="w-16" /> {/* Spacer for centering */}
            </div>
          )}

          {currentApp === 'home' && (
            <div className="absolute top-2 right-2 z-20">
              <button onClick={onClose} className="p-2 rounded-full bg-muted/50 hover:bg-muted">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          )}

          {/* Content */}
          <div className={`${currentApp === 'home' ? 'h-[450px]' : 'h-[400px]'}`}>
            {renderCurrentApp()}
          </div>

          {/* Home Indicator */}
          <div className="h-8 flex items-center justify-center">
            <div className="w-32 h-1 rounded-full bg-muted-foreground/30" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
