import { useState } from 'react';
import { 
  Coffee, Wine, ShoppingBag, Stethoscope, Sparkles, Home, Building2,
  MessageCircle, Coins, Heart, AlertTriangle, Info
} from 'lucide-react';
import { LocationState, LocationNPC } from '@/types/gameState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface LocationVisitProps {
  location: LocationState;
  hasVisited: boolean;
  money: number;
  onVisit: (locationId: string) => void;
  onInteract: (locationId: string, action: string, cost?: number) => void;
}

const locationConfig: Record<string, { 
  icon: React.ElementType; 
  color: string;
  description: string;
  actions: { id: string; label: string; description: string; cost?: number }[];
}> = {
  teahouse: {
    icon: Coffee,
    color: 'text-secondary',
    description: 'A traditional teahouse where information flows as freely as the tea. Good place to hear rumors and meet contacts.',
    actions: [
      { id: 'listen', label: 'Listen to Gossip', description: 'Hear what people are saying about the streets' },
      { id: 'meet', label: 'Meet a Contact', description: 'Arrange a meeting with a useful person' },
      { id: 'relax', label: 'Relax', description: 'Reduce stress and clear your mind' },
    ],
  },
  bar: {
    icon: Wine,
    color: 'text-primary',
    description: 'The Red Lantern is where deals are made after dark. Dangerous, but lucrative connections await.',
    actions: [
      { id: 'drink', label: 'Have a Drink', description: 'Socialize and reduce stress', cost: 50 },
      { id: 'gamble', label: 'Gamble', description: 'Test your luck at the back tables', cost: 100 },
      { id: 'network', label: 'Network', description: 'Make new connections in the underworld' },
    ],
  },
  market: {
    icon: ShoppingBag,
    color: 'text-accent',
    description: 'Temple Street Market - everything has a price here, and everyone has something to sell.',
    actions: [
      { id: 'browse', label: 'Browse Goods', description: 'See what items are available' },
      { id: 'fence', label: 'Visit Auntie Ping', description: 'Fence stolen goods or buy from the black market' },
      { id: 'intel', label: 'Buy Intel', description: 'Pay for street-level information', cost: 200 },
    ],
  },
  clinic: {
    icon: Stethoscope,
    color: 'text-accent',
    description: "Dr. Yeung asks no questions. He treats wounds that can't be explained to regular doctors.",
    actions: [
      { id: 'checkup', label: 'Get a Checkup', description: 'Check your health status' },
      { id: 'treatment', label: 'Get Treatment', description: 'Heal injuries and restore health', cost: 300 },
      { id: 'supplies', label: 'Buy Medical Supplies', description: 'Stock up on first aid', cost: 150 },
    ],
  },
  fortuneTeller: {
    icon: Sparkles,
    color: 'text-neon-magenta',
    description: "Lucky Liu sees what others cannot. Some say he's a fraud. Others swear by his visions.",
    actions: [
      { id: 'fortune', label: 'Get Your Fortune', description: 'Receive a cryptic hint about the future', cost: 100 },
      { id: 'fengshui', label: 'Feng Shui Consultation', description: 'Improve luck for your next operation', cost: 250 },
      { id: 'charm', label: 'Buy Lucky Charm', description: 'A one-time luck boost', cost: 500 },
    ],
  },
  temple: {
    icon: Building2,
    color: 'text-gold',
    description: 'Man Mo Temple - dedicated to the gods of literature and war. A place for reflection and oaths.',
    actions: [
      { id: 'pray', label: 'Pray', description: 'Seek spiritual guidance and reduce stress' },
      { id: 'offering', label: 'Make an Offering', description: 'Donate for good karma', cost: 100 },
      { id: 'oath', label: 'Swear an Oath', description: 'Make a binding promise with consequences' },
    ],
  },
};

export const LocationVisit = ({ 
  location, 
  hasVisited, 
  money, 
  onVisit, 
  onInteract 
}: LocationVisitProps) => {
  const [open, setOpen] = useState(false);
  const config = locationConfig[location.id];
  
  if (!config) return null;

  const Icon = config.icon;

  const handleAction = (actionId: string, cost?: number) => {
    if (cost && money < cost) return;
    onInteract(location.id, actionId, cost);
    if (!hasVisited) {
      onVisit(location.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button 
          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
            hasVisited 
              ? 'bg-muted/20 hover:bg-muted/30 opacity-70' 
              : 'bg-muted/30 hover:bg-muted/50 border border-border hover:border-primary/30'
          }`}
        >
          <Icon className={`h-5 w-5 ${config.color}`} />
          <div className="text-left flex-1">
            <div className="text-sm font-medium text-foreground">{location.name}</div>
            {hasVisited && (
              <div className="text-xs text-muted-foreground">Visited this week</div>
            )}
          </div>
          {!location.available && (
            <AlertTriangle className="h-4 w-4 text-destructive" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg bg-muted/30 ${config.color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl text-foreground">
                {location.name}
              </DialogTitle>
              {hasVisited && (
                <span className="text-xs text-muted-foreground">Already visited this week</span>
              )}
            </div>
          </div>
        </DialogHeader>

        <p className="text-sm text-muted-foreground leading-relaxed my-4">
          {config.description}
        </p>

        {/* NPCs Present */}
        {location.npcsPresent.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-muted/20">
            <div className="text-xs text-muted-foreground mb-2">People here:</div>
            <div className="space-y-1">
              {location.npcsPresent.map((npc) => (
                <div key={npc.id} className="flex items-center gap-2 text-sm">
                  <span className={`h-2 w-2 rounded-full ${
                    npc.disposition === 'friendly' ? 'bg-accent' :
                    npc.disposition === 'hostile' ? 'bg-destructive' : 'bg-muted-foreground'
                  }`} />
                  <span className="text-foreground">{npc.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          {config.actions.map((action) => (
            <Button
              key={action.id}
              variant="outline"
              className="w-full justify-between h-auto py-3"
              onClick={() => handleAction(action.id, action.cost)}
              disabled={action.cost !== undefined && money < action.cost}
            >
              <div className="text-left">
                <div className="font-medium">{action.label}</div>
                <div className="text-xs text-muted-foreground">{action.description}</div>
              </div>
              {action.cost && (
                <span className={`text-sm ${money >= action.cost ? 'text-gold' : 'text-destructive'}`}>
                  ${action.cost}
                </span>
              )}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
