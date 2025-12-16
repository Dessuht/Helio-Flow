import { useState } from 'react';
import { Briefcase, AlertTriangle, ChevronRight, DollarSign, Star, Flame, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { GameAction } from '@/types/game';

interface JobsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  actionsRemaining: number;
  money: number;
  onJobSelect: (job: JobOption) => void;
}

export interface JobOption {
  id: string;
  name: string;
  description: string;
  risk: 'low' | 'medium' | 'high';
  cost: number;
  rewards: {
    money: { min: number; max: number };
    reputation: number;
    heat: number;
  };
  successChance: number;
}

const JOBS: JobOption[] = [
  // Low Risk
  {
    id: 'protection',
    name: 'Protection Racket',
    description: 'Collect protection money from local shops. Safe but modest returns.',
    risk: 'low',
    cost: 0,
    rewards: { money: { min: 200, max: 500 }, reputation: 2, heat: 5 },
    successChance: 90,
  },
  {
    id: 'gambling',
    name: 'Run Gambling Den',
    description: 'Operate illegal mahjong games. Steady income from degenerate gamblers.',
    risk: 'low',
    cost: 100,
    rewards: { money: { min: 300, max: 800 }, reputation: 3, heat: 5 },
    successChance: 85,
  },
  // Medium Risk
  {
    id: 'smuggling',
    name: 'Smuggling Run',
    description: 'Move goods across the harbor. Higher pay, higher visibility.',
    risk: 'medium',
    cost: 300,
    rewards: { money: { min: 800, max: 2000 }, reputation: 8, heat: 15 },
    successChance: 70,
  },
  {
    id: 'loan_shark',
    name: 'Loan Sharking',
    description: 'Collect on debts with interest. Sometimes they resist.',
    risk: 'medium',
    cost: 500,
    rewards: { money: { min: 1000, max: 2500 }, reputation: 10, heat: 12 },
    successChance: 75,
  },
  // High Risk
  {
    id: 'heist',
    name: 'Warehouse Heist',
    description: 'Hit a rival\'s warehouse. Big score, big consequences.',
    risk: 'high',
    cost: 1000,
    rewards: { money: { min: 3000, max: 8000 }, reputation: 25, heat: 30 },
    successChance: 55,
  },
  {
    id: 'assassination',
    name: 'Contract Hit',
    description: 'Someone needs to disappear. Extremely lucrative, extremely dangerous.',
    risk: 'high',
    cost: 2000,
    rewards: { money: { min: 5000, max: 15000 }, reputation: 40, heat: 45 },
    successChance: 45,
  },
];

const riskStyles = {
  low: { bg: 'bg-accent/20', border: 'border-accent/40', text: 'text-accent', label: 'Safe' },
  medium: { bg: 'bg-secondary/20', border: 'border-secondary/40', text: 'text-secondary', label: 'Risky' },
  high: { bg: 'bg-destructive/20', border: 'border-destructive/40', text: 'text-destructive', label: 'Dangerous' },
};

export const JobsPanel = ({ isOpen, onClose, actionsRemaining, money, onJobSelect }: JobsPanelProps) => {
  const [selectedRisk, setSelectedRisk] = useState<'low' | 'medium' | 'high' | 'all'>('all');
  const [selectedJob, setSelectedJob] = useState<JobOption | null>(null);

  const filteredJobs = selectedRisk === 'all' 
    ? JOBS 
    : JOBS.filter(j => j.risk === selectedRisk);

  const handleConfirm = () => {
    if (selectedJob) {
      onJobSelect(selectedJob);
      setSelectedJob(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[85vh] flex flex-col p-0 gap-0 bg-card border-border">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle className="font-display text-lg text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-accent" />
            Do Jobs
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Choose your risk. Higher risk = higher reward.
          </p>
        </DialogHeader>

        {/* Risk Filter */}
        <div className="flex gap-2 p-4 border-b border-border">
          {(['all', 'low', 'medium', 'high'] as const).map((risk) => (
            <button
              key={risk}
              onClick={() => setSelectedRisk(risk)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                selectedRisk === risk
                  ? risk === 'all' 
                    ? 'bg-primary text-primary-foreground'
                    : `${riskStyles[risk].bg} ${riskStyles[risk].text}`
                  : 'bg-muted/30 text-muted-foreground'
              }`}
            >
              {risk === 'all' ? 'All' : riskStyles[risk].label}
            </button>
          ))}
        </div>

        {/* Jobs List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredJobs.map((job) => {
            const style = riskStyles[job.risk];
            const canAfford = money >= job.cost;
            const hasActions = actionsRemaining > 0;
            const isDisabled = !canAfford || !hasActions;
            const isSelected = selectedJob?.id === job.id;

            return (
              <button
                key={job.id}
                onClick={() => setSelectedJob(isSelected ? null : job)}
                disabled={isDisabled}
                className={`w-full p-4 rounded-xl border text-left transition-all ${
                  isSelected 
                    ? `${style.bg} ${style.border} border-2` 
                    : isDisabled
                    ? 'bg-muted/10 border-border/50 opacity-50'
                    : 'bg-muted/20 border-border hover:border-primary/50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{job.name}</span>
                      {isSelected && <Check className="h-4 w-4 text-primary" />}
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}>
                      {style.label}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-foreground font-medium">
                      {job.successChance}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">success</div>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground mb-3">{job.description}</p>

                {/* Rewards/Costs */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-1.5 rounded bg-background/50">
                    <DollarSign className="h-3 w-3 mx-auto text-gold mb-0.5" />
                    <div className="text-[10px] text-gold">
                      ${job.rewards.money.min}-{job.rewards.money.max}
                    </div>
                  </div>
                  <div className="p-1.5 rounded bg-background/50">
                    <Star className="h-3 w-3 mx-auto text-secondary mb-0.5" />
                    <div className="text-[10px] text-secondary">+{job.rewards.reputation}</div>
                  </div>
                  <div className="p-1.5 rounded bg-background/50">
                    <Flame className="h-3 w-3 mx-auto text-destructive mb-0.5" />
                    <div className="text-[10px] text-destructive">+{job.rewards.heat}</div>
                  </div>
                </div>

                {job.cost > 0 && (
                  <div className="mt-2 text-xs text-muted-foreground text-center">
                    Cost: ${job.cost}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Footer */}
        {selectedJob && (
          <div className="p-4 border-t border-border bg-muted/20">
            <button
              onClick={handleConfirm}
              disabled={actionsRemaining <= 0 || money < selectedJob.cost}
              className="w-full py-3 rounded-lg btn-blood text-primary-foreground font-display flex items-center justify-center gap-2"
            >
              <Briefcase className="h-4 w-4" />
              Do {selectedJob.name}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
