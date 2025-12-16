import { useState } from 'react';
import { X, Newspaper as NewspaperIcon } from 'lucide-react';
import { NewspaperEdition } from '@/types/gameState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NewspaperProps {
  edition: NewspaperEdition | null;
  onRead: () => void;
  hasRead: boolean;
}

export const Newspaper = ({ edition, onRead, hasRead }: NewspaperProps) => {
  const [open, setOpen] = useState(false);

  if (!edition) return null;

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !hasRead) {
      onRead();
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'crime': return 'text-destructive';
      case 'politics': return 'text-primary';
      case 'handover': return 'text-secondary';
      case 'business': return 'text-accent';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <button className={`relative w-full flex items-center gap-3 p-4 rounded-lg transition-all ${
          hasRead 
            ? 'bg-muted/20 hover:bg-muted/30' 
            : 'bg-secondary/20 hover:bg-secondary/30 border border-secondary/50'
        }`}>
          <NewspaperIcon className={`h-6 w-6 ${hasRead ? 'text-muted-foreground' : 'text-secondary'}`} />
          <div className="text-left flex-1">
            <div className="text-sm font-medium text-foreground">Hong Kong Daily</div>
            <div className="text-xs text-muted-foreground">Week {edition.week} Edition</div>
          </div>
          {!hasRead && (
            <span className="absolute top-2 right-2 h-3 w-3 bg-secondary rounded-full animate-pulse" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[80vh] bg-card border-border">
        <DialogHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="font-display text-2xl text-foreground">
                Hong Kong Daily
              </DialogTitle>
              <div className="text-sm text-muted-foreground mt-1">
                {edition.date} • {edition.handoverCountdown > 0 
                  ? `${edition.handoverCountdown} weeks to handover` 
                  : 'Handover Day'}
              </div>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="h-[60vh] pr-4">
          {/* Main Headline */}
          <div className="py-4 border-b border-border">
            <h2 className="font-display text-xl text-foreground leading-tight">
              {edition.mainHeadline}
            </h2>
          </div>

          {/* Articles */}
          <div className="space-y-4 py-4">
            {edition.articles.map((article) => (
              <div 
                key={article.id} 
                className={`p-4 rounded-lg ${
                  article.relatedToPlayer 
                    ? 'bg-primary/10 border border-primary/30' 
                    : 'bg-muted/20'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs uppercase font-medium ${getCategoryColor(article.category)}`}>
                    {article.category}
                  </span>
                  {article.relatedToPlayer && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                      About You
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {article.headline}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {article.content}
                </p>
              </div>
            ))}
          </div>

          {/* Weather */}
          <div className="py-4 border-t border-border">
            <div className="text-xs text-muted-foreground">
              Weather: {edition.weatherForecast}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
