import { useState } from 'react';
import { 
  Briefcase, ShoppingBag, TrendingUp,
  Zap, Award, Target, DollarSign
} from 'lucide-react';
import { GameAction, GameEvent, District, Objective } from '@/types/game';
import { PlayerCharacter } from '@/types/character';
import { Progress } from '@/components/ui/progress';
import { JobsPanel, JobOption } from './JobsPanel';

interface MobileDashboardProps {
  actionsRemaining: number;
  events: GameEvent[];
  districts: District[];
  money: number;
  reputation: number;
  character: PlayerCharacter | null;
  objectives: Objective[];
  onActionSelect: (action: GameAction) => void;
  onTabChange: (tab: 'territory' | 'crew' | 'family' | 'combat') => void;
  onJobSelect?: (job: JobOption) => void;
}

// Simplified action buttons
const quickActions = [
  { 
    id: 'jobs', 
    label: 'Do Jobs', 
    desc: 'Earn money and rep',
    icon: Briefcase, 
    color: 'bg-accent text-accent-foreground',
    opensPanel: true,
  },
  { 
    id: 'property', 
    label: 'Properties', 
    desc: 'Buy turf for income',
    icon: ShoppingBag, 
    color: 'bg-primary text-primary-foreground',
    tab: 'territory',
  },
];

export const MobileDashboard = ({
  actionsRemaining,
  events,
  districts,
  money,
  reputation,
  character,
  objectives,
  onActionSelect,
  onTabChange,
  onJobSelect,
}: MobileDashboardProps) => {
  const [showJobs, setShowJobs] = useState(false);
  
  const activeObjective = objectives.find(o => !o.completed);
  const controlledTurf = districts.filter((d) => d.controlPercent > 50).length;
  const weeklyIncome = districts
    .filter((d) => d.controlPercent > 50)
    .reduce((sum, d) => sum + Math.floor(d.wealth * d.controlPercent / 100) * 10, 0);

  const level = Math.floor(reputation / 100) + 1;
  const expProgress = reputation % 100;

  const handleQuickAction = (action: typeof quickActions[0]) => {
    if (action.opensPanel) {
      setShowJobs(true);
    } else if (action.tab) {
      onTabChange(action.tab as any);
    }
  };

  const handleJobSelect = (job: JobOption) => {
    if (onJobSelect) {
      onJobSelect(job);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Jobs Panel */}
      <JobsPanel 
        isOpen={showJobs} 
        onClose={() => setShowJobs(false)}
        actionsRemaining={actionsRemaining}
        money={money}
        onJobSelect={handleJobSelect}
      />

      {/* Player Level Bar */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border border-primary/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            <span className="font-display text-lg text-foreground">Level {level}</span>
          </div>
          <span className="text-sm text-muted-foreground">{character?.origin.name || 'Street Thug'}</span>
        </div>
        <Progress value={expProgress} className="h-2" />
        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>EXP: {expProgress}/100</span>
          <span>Next: Level {level + 1}</span>
        </div>
      </div>

      {/* Energy/Actions Display */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-accent" />
          <span className="font-medium text-foreground">Energy</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div 
                key={i}
                className={`w-6 h-3 rounded-sm ${i < actionsRemaining ? 'bg-accent' : 'bg-muted'}`}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-foreground">{actionsRemaining}/4</span>
        </div>
      </div>

      {/* Main Action Buttons - Mob Wars Style */}
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          const isDisabled = !action.tab && actionsRemaining <= 0;
          
          return (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action)}
              disabled={isDisabled}
              className={`
                p-4 rounded-xl text-left transition-all active:scale-[0.98]
                ${action.color}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-110'}
              `}
            >
              <Icon className="h-6 w-6 mb-2" />
              <div className="font-display text-base">{action.label}</div>
              <div className="text-xs opacity-80">{action.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Stats Summary - Mob Wars Style */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-lg bg-muted/30 border border-border text-center">
          <DollarSign className="h-4 w-4 mx-auto text-gold mb-1" />
          <div className="font-display text-lg text-foreground">{money.toLocaleString()}</div>
          <div className="text-[10px] text-muted-foreground uppercase">Cash</div>
        </div>
        <div className="p-3 rounded-lg bg-muted/30 border border-border text-center">
          <Target className="h-4 w-4 mx-auto text-primary mb-1" />
          <div className="font-display text-lg text-foreground">{controlledTurf}</div>
          <div className="text-[10px] text-muted-foreground uppercase">Turf</div>
        </div>
        <div className="p-3 rounded-lg bg-muted/30 border border-border text-center">
          <TrendingUp className="h-4 w-4 mx-auto text-accent mb-1" />
          <div className="font-display text-lg text-foreground">+{weeklyIncome}</div>
          <div className="text-[10px] text-muted-foreground uppercase">Income</div>
        </div>
      </div>

      {/* Current Objective - Simple */}
      {activeObjective && (
        <div className="p-4 rounded-xl bg-secondary/10 border border-secondary/30">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-secondary" />
            <span className="text-sm font-medium text-foreground">Mission</span>
          </div>
          <div className="text-sm text-muted-foreground mb-2">{activeObjective.title}</div>
          <Progress value={(activeObjective.progress / activeObjective.target) * 100} className="h-1.5" />
        </div>
      )}

      {/* Recent Activity - Simple List */}
      {events.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground uppercase tracking-wider px-1">Recent</div>
          {events.slice(0, 2).map((event) => (
            <div key={event.id} className="p-3 rounded-lg bg-muted/20 border border-border">
              <div className="text-sm text-foreground">{event.title}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
