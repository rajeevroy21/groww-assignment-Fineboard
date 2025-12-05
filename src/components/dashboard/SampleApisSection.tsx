import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { sampleApis, SampleApi } from '@/lib/sampleApis';
import { useDashboardStore } from '@/store/dashboardStore';
import { toast } from 'sonner';

export function SampleApisSection() {
  const { addWidget, widgets } = useDashboardStore();

  const handleAddSampleWidget = (sample: SampleApi) => {
    // Check if widget with same API already exists
    const exists = widgets.some((w) => w.apiUrl === sample.apiUrl);
    if (exists) {
      toast.info('This widget is already on your dashboard');
      return;
    }

    addWidget({
      name: sample.name,
      apiUrl: sample.apiUrl,
      refreshInterval: sample.refreshInterval,
      displayMode: sample.displayMode,
      selectedFields: sample.suggestedFields,
    });

    toast.success(`${sample.name} widget added!`);
  };

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-medium text-muted-foreground">Quick Start Templates</h3>
      </div>
      
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {sampleApis.map((sample) => (
          <Card
            key={sample.apiUrl}
            className="group relative overflow-hidden border-border/50 bg-card/50 p-4 hover:border-primary/30 transition-all cursor-pointer"
            onClick={() => handleAddSampleWidget(sample)}
          >
            <div className="flex flex-col h-full">
              <h4 className="font-medium text-sm mb-1">{sample.name}</h4>
              <p className="text-xs text-muted-foreground mb-3 flex-1">
                {sample.description}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
                  {sample.displayMode}
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
