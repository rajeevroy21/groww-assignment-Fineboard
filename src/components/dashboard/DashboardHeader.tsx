import { Activity, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardActions } from './DashboardActions';

interface DashboardHeaderProps {
  widgetCount: number;
  onAddWidget: () => void;
}

export function DashboardHeader({ widgetCount, onAddWidget }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary glow-primary">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">FinBoard</h1>
            <p className="text-xs text-muted-foreground">
              Connect to APIs and build your custom dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {widgetCount > 0 && (
            <div className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
              <span>{widgetCount} active widget{widgetCount !== 1 ? 's' : ''}</span>
              <span className="text-border">•</span>
              <span>Real-time data</span>
            </div>
          )}
          <DashboardActions />
          <Button onClick={onAddWidget} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Widget</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
