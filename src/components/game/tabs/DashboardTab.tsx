import { useState } from 'react';
import { Crosshair, Users, Home, MapPin, AlertTriangle, TrendingUp, Zap } from 'lucide-react';
import { GameAction, GameEvent, District } from '@/types/game';
import { PlayerCharacter } from '@/types/character';
import { AVAILABLE_ACTIONS } from '@/data/initialGameState';

interface DashboardTabProps {
  actionsRemaining: number;
  events: GameEvent[];
  districts: District[];
  money: number;
  character: PlayerCharacter | null;
  onActionSelect: (action: GameAction) => void;
  onTabChange: (tab: 'territory' | 'crew' | 'family') => void;
}

type QuickCategory = 'operations' | 'crew' | 'family' | 'expansion';

const categoryConfig: Record<QuickCategory, { label: string; icon: React.ElementType; color: string }> = {
  operations: { label: 'Operations', icon: Crosshair, color: 'text-primary' },
  crew: { label: 'Crew', icon: Users, color: 'text-accent' },
  family: { label: 'Family', icon: Home, color: 'text-secondary' },
  expansion: { label: 'Expansion', icon: MapPin, color: 'text-neon-cyan' },
};

export const DashboardTab = ({
  actionsRemaining,
  events,
  districts,
  money,
  character,
  onActionSelect,
  onTabChange,
}: DashboardTabProps) => {
  const [selectedCategory, setSelectedCategory] = useState<QuickCategory>('operations');

  const filteredActions = AVAILABLE_ACTIONS.filter((a) => a.category === selectedCategory).slice(0, 4);
  const recentEvents = events.slice(0, 3);
  
  const controlledTurf = districts.filter((d) => d.controlPercent > 50).length;
  const threatenedTurf = districts.filter((d) => d.controlPercent > 0 && d.rivalPresence > 40).length;

  const getEventIcon = (type: GameEvent['type']) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-4 w-4 text-secondary" />;
      case 'danger': return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'opportunity': return <TrendingUp className="h-4 w-4 text-accent" />;
      default: return <div className="h-4 w-4 rounded-full bg-muted-foreground" />;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-secondary';
      default: return 'text-accent';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Quick Actions - Main Panel */}
      <div className="lg:col-span-2 space-y-4">
        <div className="card-noir rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-foreground">Quick Actions</h2>
            <span className={`text-sm ${actionsRemaining > 0 ? 'text-accent' : 'text-destructive'}`}>
              {actionsRemaining} actions remaining
            </span>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 mb-4">
            {(Object.keys(categoryConfig) as QuickCategory[]).map((cat) => {
              const config = categoryConfig[cat];
              const Icon = config.icon;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-all ${
                    selectedCategory === cat
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${selectedCategory === cat ? config.color : ''}`} />
                  <span className="hidden sm:inline">{config.label}</span>
                </button>
              );
            })}
          </div>

          {/* Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredActions.map((action) => (
              <button
                key={action.id}
                onClick={() => onActionSelect(action)}
                disabled={actionsRemaining <= 0 || (action.cost && money < action.cost)}
                className="text-left p-4 rounded-lg bg-muted/30 border border-border hover:border-primary/50 hover:bg-muted/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-foreground">{action.name}</h3>
                  <span className={`text-xs ${getRiskColor(action.riskLevel)}`}>
                    {action.riskLevel.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{action.description}</p>
                <div className="flex items-center gap-3 text-xs">
                  {action.cost && <span className="text-gold">-${action.cost}</span>}
                  {action.rewards?.money && <span className="text-accent">+${action.rewards.money}</span>}
                  {action.rewards?.reputation && <span className="text-secondary">+{action.rewards.reputation} Rep</span>}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Territory Overview */}
        <div className="card-noir rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-foreground">Territory Overview</h2>
            <button 
              onClick={() => onTabChange('territory')}
              className="text-sm text-accent hover:text-accent/80 transition-colors"
            >
              View Map →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-display text-primary">{controlledTurf}</div>
              <div className="text-xs text-muted-foreground">Controlled</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-display text-secondary">{threatenedTurf}</div>
              <div className="text-xs text-muted-foreground">Threatened</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-display text-accent">{25 - controlledTurf}</div>
              <div className="text-xs text-muted-foreground">Unclaimed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="space-y-4">
        {/* Recent Events */}
        <div className="card-noir rounded-lg p-4">
          <h2 className="font-display text-lg text-foreground mb-3">Recent Events</h2>
          <div className="space-y-3">
            {recentEvents.map((event) => (
              <div key={event.id} className="flex gap-3 p-2 rounded bg-muted/20">
                {getEventIcon(event.type)}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{event.title}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2">{event.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="card-noir rounded-lg p-4">
          <h2 className="font-display text-lg text-foreground mb-3">Quick Access</h2>
          <div className="space-y-2">
            <button 
              onClick={() => onTabChange('crew')}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors text-left"
            >
              <Users className="h-5 w-5 text-accent" />
              <div>
                <div className="text-sm font-medium text-foreground">Manage Crew</div>
                <div className="text-xs text-muted-foreground">4 members active</div>
              </div>
            </button>
            <button 
              onClick={() => onTabChange('family')}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors text-left"
            >
              <Home className="h-5 w-5 text-secondary" />
              <div>
                <div className="text-sm font-medium text-foreground">Family Affairs</div>
                <div className="text-xs text-muted-foreground">4 relationships</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
