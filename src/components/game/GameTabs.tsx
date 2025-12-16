import { LayoutDashboard, Map, Users, Home, Swords } from 'lucide-react';
import { GameTab } from '@/types/game';

interface GameTabsProps {
  activeTab: GameTab;
  onTabChange: (tab: GameTab) => void;
  combatActive?: boolean;
}

const tabs: { id: GameTab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'territory', label: 'Territory', icon: Map },
  { id: 'crew', label: 'Crew', icon: Users },
  { id: 'family', label: 'Family', icon: Home },
  { id: 'combat', label: 'Combat', icon: Swords },
];

export const GameTabs = ({ activeTab, onTabChange, combatActive }: GameTabsProps) => {
  return (
    <div className="flex gap-1 p-1 bg-muted/30 rounded-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isCombat = tab.id === 'combat';
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm
              ${isActive 
                ? 'bg-card text-foreground shadow-lg' 
                : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
              }
              ${isCombat && combatActive ? 'text-primary animate-pulse' : ''}
            `}
          >
            <Icon className={`h-4 w-4 ${isCombat && combatActive ? 'text-primary' : ''}`} />
            <span className="hidden sm:inline">{tab.label}</span>
            {isCombat && combatActive && (
              <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            )}
          </button>
        );
      })}
    </div>
  );
};
