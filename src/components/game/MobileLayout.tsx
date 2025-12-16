import { ReactNode } from 'react';
import { 
  LayoutDashboard, Map, Users, Home, Phone,
  DollarSign, Star, Flame, Heart, Zap
} from 'lucide-react';
import { GameTab, Rank, RANK_ACTIONS } from '@/types/game';

interface MobileLayoutProps {
  children: ReactNode;
  activeTab: GameTab;
  onTabChange: (tab: GameTab) => void;
  onPhoneOpen: () => void;
  week: number;
  rank: Rank;
  actionsRemaining: number;
  money: number;
  reputation: number;
  heat: number;
  loyalty: number;
  combatActive?: boolean;
  onEndWeek: () => void;
}

// Updated tabs - removed Fight, added Phone
const tabs: { id: GameTab | 'phone'; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'territory', label: 'Turf', icon: Map },
  { id: 'crew', label: 'Crew', icon: Users },
  { id: 'phone', label: 'Phone', icon: Phone },
];

export const MobileLayout = ({
  children,
  activeTab,
  onTabChange,
  onPhoneOpen,
  week,
  rank,
  actionsRemaining,
  money,
  reputation,
  heat,
  loyalty,
  combatActive,
  onEndWeek,
}: MobileLayoutProps) => {
  const maxActions = RANK_ACTIONS[rank];
  const handoverWeeks = Math.max(0, 52 - week);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header Bar - Mob Wars Style */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        {/* City skyline gradient header */}
        <div className="h-12 bg-gradient-to-b from-muted to-card relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%2020%22%3E%3Cpath%20fill%3D%22%23111%22%20d%3D%22M0%2020h5v-8h3v8h4v-12h2v12h3v-6h4v6h5v-10h3v10h4v-14h2v14h5v-8h3v8h4v-5h3v5h5v-15h2v15h5v-10h3v10h4v-18h2v18h5v-7h3v7h4v-12h3v12h5v-9h3v9h5V20z%22%2F%3E%3C%2Fsvg%3E')] bg-bottom bg-repeat-x opacity-30" />
          <div className="absolute inset-0 flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="font-display text-lg text-foreground">Week {week}</div>
              <button
                onClick={onEndWeek}
                className="px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-primary text-xs font-medium hover:bg-primary/30 transition-colors"
              >
                End Week
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">{handoverWeeks}w to handover</div>
              <div className="flex items-center gap-1 px-2 py-1 rounded bg-muted/50">
                <Zap className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium text-foreground">{actionsRemaining}/{maxActions}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Resource Bar - Mob Wars Style */}
        <div className="grid grid-cols-4 divide-x divide-border bg-gradient-to-r from-card via-muted/30 to-card">
          <ResourceStat 
            icon={<DollarSign className="h-4 w-4" />} 
            value={money >= 1000 ? Math.floor(money/1000) + 'K' : money}
            label="Cash"
            color="gold"
          />
          <ResourceStat 
            icon={<Star className="h-4 w-4" />} 
            value={reputation}
            label="Rep"
            color="secondary"
          />
          <ResourceStat 
            icon={<Flame className="h-4 w-4" />} 
            value={`${heat}%`}
            label="Heat"
            color="destructive"
            warning={heat > 50}
          />
          <ResourceStat 
            icon={<Heart className="h-4 w-4" />} 
            value={`${loyalty}%`}
            label="Loyalty"
            color="primary"
            warning={loyalty < 40}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Bottom Navigation - iOS Tab Bar Style */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur border-t border-border safe-area-inset-bottom">
        <div className="flex items-stretch h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'phone') {
                    onPhoneOpen();
                  } else {
                    onTabChange(tab.id as GameTab);
                  }
                }}
                className={`flex-1 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-b-full" />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

interface ResourceStatProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  color: 'gold' | 'secondary' | 'destructive' | 'primary' | 'accent';
  warning?: boolean;
}

const colorMap = {
  gold: 'text-gold',
  secondary: 'text-secondary',
  destructive: 'text-destructive',
  primary: 'text-primary',
  accent: 'text-accent',
};

const ResourceStat = ({ icon, value, label, color, warning }: ResourceStatProps) => (
  <div className={`flex flex-col items-center py-2 ${warning ? 'animate-pulse' : ''}`}>
    <div className={`flex items-center gap-1 ${colorMap[color]}`}>
      {icon}
      <span className="font-semibold text-sm">{value}</span>
    </div>
    <span className="text-[9px] text-muted-foreground uppercase tracking-wider">{label}</span>
  </div>
);
