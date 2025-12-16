import { useState } from 'react';
import { Heart, Brain, Cigarette, Wine, Dices, Home, TrendingUp, TrendingDown } from 'lucide-react';
import { PersonalLifeState } from '@/types/gameState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

interface PersonalStatsProps {
  personalLife: PersonalLifeState;
  money: number;
  onUseVice: (vice: 'cigarettes' | 'whiskey' | 'gambling', cost: number) => void;
  onUpgradeApartment: (cost: number) => void;
  onRest: () => void;
}

const apartmentConfig: Record<string, { label: string; nextCost: number; benefits: string }> = {
  slum: { label: 'Slum', nextCost: 2000, benefits: 'Basic shelter' },
  modest: { label: 'Modest Flat', nextCost: 10000, benefits: '+5 stress relief per rest' },
  comfortable: { label: 'Comfortable', nextCost: 50000, benefits: '+10 stress relief, +5 health regen' },
  luxury: { label: 'Luxury', nextCost: 150000, benefits: '+15 stress relief, +10 health regen, respect bonus' },
  penthouse: { label: 'Penthouse', nextCost: 0, benefits: 'Maximum comfort and status' },
};

export const PersonalStats = ({ 
  personalLife, 
  money, 
  onUseVice, 
  onUpgradeApartment, 
  onRest 
}: PersonalStatsProps) => {
  const [open, setOpen] = useState(false);

  const getStatusColor = (value: number) => {
    if (value >= 70) return 'text-accent';
    if (value >= 40) return 'text-secondary';
    return 'text-destructive';
  };

  const getProgressColor = (value: number) => {
    if (value >= 70) return 'bg-accent';
    if (value >= 40) return 'bg-secondary';
    return 'bg-destructive';
  };

  const apartment = apartmentConfig[personalLife.apartmentLevel];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-3 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border hover:border-primary/30 transition-all w-full">
          <Heart className="h-6 w-6 text-primary" />
          <div className="text-left flex-1">
            <div className="text-sm font-medium text-foreground">Personal Life</div>
            <div className="text-xs text-muted-foreground">
              Health: {personalLife.health}% • Stress: {personalLife.stress}%
            </div>
          </div>
          {(personalLife.health < 50 || personalLife.stress > 70) && (
            <span className="h-3 w-3 bg-destructive rounded-full animate-pulse" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Personal Life
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Core Stats */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-destructive" />
                  <span className="text-sm text-foreground">Health</span>
                </div>
                <span className={`text-sm font-medium ${getStatusColor(personalLife.health)}`}>
                  {personalLife.health}%
                </span>
              </div>
              <Progress value={personalLife.health} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-accent" />
                  <span className="text-sm text-foreground">Mental State</span>
                </div>
                <span className={`text-sm font-medium ${getStatusColor(personalLife.mentalState)}`}>
                  {personalLife.mentalState}%
                </span>
              </div>
              <Progress value={personalLife.mentalState} className="h-2" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-secondary" />
                  <span className="text-sm text-foreground">Stress</span>
                </div>
                <span className={`text-sm font-medium ${
                  personalLife.stress < 30 ? 'text-accent' : 
                  personalLife.stress < 60 ? 'text-secondary' : 'text-destructive'
                }`}>
                  {personalLife.stress}%
                </span>
              </div>
              <Progress value={personalLife.stress} className="h-2" />
            </div>
          </div>

          {/* Apartment */}
          <div className="p-4 rounded-lg bg-muted/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Home className="h-5 w-5 text-secondary" />
                <span className="font-medium text-foreground">{apartment.label}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-3">{apartment.benefits}</p>
            {apartment.nextCost > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                disabled={money < apartment.nextCost}
                onClick={() => onUpgradeApartment(apartment.nextCost)}
              >
                Upgrade (${apartment.nextCost.toLocaleString()})
              </Button>
            )}
          </div>

          {/* Vices */}
          <div>
            <div className="text-sm text-muted-foreground mb-3">Vices (reduce stress, affect health)</div>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex flex-col h-auto py-3"
                disabled={money < 20}
                onClick={() => onUseVice('cigarettes', 20)}
              >
                <Cigarette className="h-5 w-5 mb-1 text-muted-foreground" />
                <span className="text-xs">Smoke</span>
                <span className="text-xs text-gold">$20</span>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                className="flex flex-col h-auto py-3"
                disabled={money < 50}
                onClick={() => onUseVice('whiskey', 50)}
              >
                <Wine className="h-5 w-5 mb-1 text-muted-foreground" />
                <span className="text-xs">Drink</span>
                <span className="text-xs text-gold">$50</span>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                className="flex flex-col h-auto py-3"
                disabled={money < 100}
                onClick={() => onUseVice('gambling', 100)}
              >
                <Dices className="h-5 w-5 mb-1 text-muted-foreground" />
                <span className="text-xs">Gamble</span>
                <span className="text-xs text-gold">$100+</span>
              </Button>
            </div>
          </div>

          {/* Rest Action */}
          <Button
            className="w-full"
            variant="secondary"
            onClick={onRest}
          >
            Rest at Home
            <span className="text-xs ml-2 opacity-70">
              (-{10 + (personalLife.apartmentLevel === 'penthouse' ? 15 : 
                      personalLife.apartmentLevel === 'luxury' ? 10 : 
                      personalLife.apartmentLevel === 'comfortable' ? 5 : 0)} stress)
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
