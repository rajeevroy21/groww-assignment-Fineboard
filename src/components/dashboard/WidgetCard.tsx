import { useEffect, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, RefreshCw, Settings, Trash2, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Widget, useDashboardStore } from '@/store/dashboardStore';
import { fetchApiData, getValueByPath, formatValue } from '@/lib/apiUtils';
import { cn } from '@/lib/utils';
import { WidgetTable } from './WidgetTable';
import { WidgetChart } from './WidgetChart';

interface WidgetCardProps {
  widget: Widget;
}

export function WidgetCard({ widget }: WidgetCardProps) {
  const { setWidgetData, setWidgetError, setWidgetLoading, removeWidget } = useDashboardStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const fetchData = async () => {
    setWidgetLoading(widget.id, true);
    const result = await fetchApiData(widget.apiUrl);
    
    if (result.success) {
      setWidgetData(widget.id, result.data);
    } else {
      setWidgetError(widget.id, result.error || 'Failed to fetch data');
    }
    setWidgetLoading(widget.id, false);
  };

  useEffect(() => {
    fetchData();
    
    intervalRef.current = setInterval(fetchData, widget.refreshInterval * 1000);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [widget.apiUrl, widget.refreshInterval]);

  const renderCardContent = () => {
    if (widget.error) {
      return (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <AlertCircle className="h-8 w-8 text-destructive mb-2" />
          <p className="text-sm text-destructive">{widget.error}</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchData}
            className="mt-3"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      );
    }

    if (widget.isLoading && !widget.data) {
      return (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      );
    }

    if (!widget.data) {
      return (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          No data available
        </div>
      );
    }

    switch (widget.displayMode) {
      case 'table':
        return <WidgetTable widget={widget} />;
      case 'chart':
        return <WidgetChart widget={widget} />;
      case 'card':
      default:
        return (
          <div className="grid gap-3">
            {widget.selectedFields.map((field) => {
              const value = getValueByPath(widget.data, field.path);
              return (
                <div
                  key={field.path}
                  className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3"
                >
                  <span className="text-sm text-muted-foreground">{field.label}</span>
                  <span className="font-mono font-medium">{formatValue(value)}</span>
                </div>
              );
            })}
          </div>
        );
    }
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        className={cn(
          'glass-card-hover animate-fade-in',
          isDragging && 'opacity-50 scale-105 ring-2 ring-primary'
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center gap-3">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab touch-none rounded p-1 hover:bg-muted active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            <div>
              <h3 className="font-semibold">{widget.name}</h3>
              {widget.lastUpdated && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <Clock className="h-3 w-3" />
                  Last updated: {widget.lastUpdated}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {widget.isLoading && (
              <RefreshCw className="h-4 w-4 animate-spin text-primary" />
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchData}
              className="h-8 w-8"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => removeWidget(widget.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove Widget
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent>{renderCardContent()}</CardContent>
      </Card>
    </div>
  );
}
