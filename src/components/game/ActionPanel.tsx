import { useState } from 'react';
import { ActionCard } from './ActionCard';
import { GameAction, ActionCategory } from '@/types/game';
import { AVAILABLE_ACTIONS } from '@/data/initialGameState';
import { Target, Users, Heart, MapPin } from 'lucide-react';

interface ActionPanelProps {
  actionsRemaining: number;
  onActionSelect: (action: GameAction) => void;
}

const categories: { id: ActionCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'operations', label: 'Operations', icon: <Target className="w-4 h-4" /> },
  { id: 'crew', label: 'Crew', icon: <Users className="w-4 h-4" /> },
  { id: 'family', label: 'Family', icon: <Heart className="w-4 h-4" /> },
  { id: 'expansion', label: 'Expansion', icon: <MapPin className="w-4 h-4" /> },
];

export const ActionPanel = ({ actionsRemaining, onActionSelect }: ActionPanelProps) => {
  const [selectedCategory, setSelectedCategory] = useState<ActionCategory>('operations');

  const filteredActions = AVAILABLE_ACTIONS.filter(
    (action) => action.category === selectedCategory
  );

  return (
    <div className="card-noir rounded-xl p-6 animate-fade-in">
      <h3 className="font-display text-xl text-foreground mb-4 neon-underline inline-block">
        Weekly Actions
      </h3>

      {/* Category Tabs */}
      <div className="flex gap-2 mb-6">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
              ${
                selectedCategory === category.id
                  ? 'bg-primary text-primary-foreground shadow-[0_0_15px_hsl(var(--primary)/0.4)]'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              }
            `}
          >
            {category.icon}
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
        {filteredActions.map((action) => (
          <ActionCard
            key={action.id}
            action={action}
            onSelect={onActionSelect}
            disabled={actionsRemaining === 0}
          />
        ))}
      </div>

      {actionsRemaining === 0 && (
        <p className="text-center text-crimson mt-4 text-sm animate-pulse">
          No actions remaining this week. End the week to continue.
        </p>
      )}
    </div>
  );
};
