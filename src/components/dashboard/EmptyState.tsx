import { BarChart3, Plus, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onAddWidget: () => void;
}

export function EmptyState({ onAddWidget }: EmptyStateProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 animate-fade-in">
      <div className="relative mb-8">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-primary glow-primary">
          <BarChart3 className="h-12 w-12 text-primary-foreground" />
        </div>
        <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border">
          <Zap className="h-4 w-4 text-primary" />
        </div>
      </div>
      
      <h2 className="mb-3 text-2xl font-bold tracking-tight">Build Your Finance Dashboard</h2>
      <p className="mb-8 max-w-md text-center text-muted-foreground">
        Create custom widgets by connecting to any finance API. Track stocks, crypto, 
        market data, and more in real-time.
      </p>
      
      <Button onClick={onAddWidget} size="lg" className="gap-2">
        <Plus className="h-5 w-5" />
        Add Your First Widget
      </Button>

      <div className="mt-12 grid gap-4 text-center md:grid-cols-3">
        <div className="rounded-xl border border-border/50 bg-card/50 p-4">
          <div className="mb-2 text-sm font-medium">Connect Any API</div>
          <div className="text-xs text-muted-foreground">
            Alpha Vantage, Finnhub, Coinbase, and more
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card/50 p-4">
          <div className="mb-2 text-sm font-medium">Real-time Updates</div>
          <div className="text-xs text-muted-foreground">
            Configure refresh intervals per widget
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card/50 p-4">
          <div className="mb-2 text-sm font-medium">Drag & Drop</div>
          <div className="text-xs text-muted-foreground">
            Rearrange widgets to your preference
          </div>
        </div>
      </div>
    </div>
  );
}
