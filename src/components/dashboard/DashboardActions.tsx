import { Download, Upload, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useDashboardStore } from '@/store/dashboardStore';
import { toast } from 'sonner';

export function DashboardActions() {
  const { widgets } = useDashboardStore();

  const handleExport = () => {
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      widgets: widgets.map(({ data, isLoading, error, ...rest }) => rest),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finboard-dashboard-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Dashboard exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          
          if (!data.widgets || !Array.isArray(data.widgets)) {
            toast.error('Invalid dashboard file format');
            return;
          }

          // Clear existing widgets and import new ones
          const store = useDashboardStore.getState();
          
          // Remove all existing widgets
          store.widgets.forEach((w) => store.removeWidget(w.id));
          
          // Add imported widgets
          data.widgets.forEach((widget: unknown) => {
            const w = widget as {
              name: string;
              apiUrl: string;
              refreshInterval: number;
              displayMode: 'card' | 'table' | 'chart';
              selectedFields: { path: string; label: string; type: string }[];
            };
            store.addWidget({
              name: w.name,
              apiUrl: w.apiUrl,
              refreshInterval: w.refreshInterval,
              displayMode: w.displayMode,
              selectedFields: w.selectedFields,
            });
          });

          toast.success(`Imported ${data.widgets.length} widgets`);
        } catch {
          toast.error('Failed to parse dashboard file');
        }
      };
      reader.readAsText(file);
    };

    input.click();
  };

  const handleClearAll = () => {
    const store = useDashboardStore.getState();
    store.widgets.forEach((w) => store.removeWidget(w.id));
    toast.success('All widgets cleared');
  };

  if (widgets.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          Actions
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleImport}>
          <Upload className="h-4 w-4 mr-2" />
          Import Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All Widgets
            </DropdownMenuItem>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear all widgets?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove all {widgets.length} widgets from your dashboard.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearAll}>
                Clear All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
