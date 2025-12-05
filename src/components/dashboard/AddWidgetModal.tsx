import { useState } from 'react';
import { Check, Loader2, Plus, Search, X, AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { useDashboardStore, DisplayMode, WidgetField } from '@/store/dashboardStore';
import { testApiConnection, ApiField } from '@/lib/apiUtils';
import { cn } from '@/lib/utils';

interface AddWidgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddWidgetModal({ open, onOpenChange }: AddWidgetModalProps) {
  const [step, setStep] = useState<'config' | 'fields'>('config');
  const [name, setName] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('card');
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<{
    success: boolean;
    fields?: ApiField[];
    error?: string;
  } | null>(null);
  const [selectedFields, setSelectedFields] = useState<WidgetField[]>([]);
  const [fieldSearch, setFieldSearch] = useState('');
  const [showArraysOnly, setShowArraysOnly] = useState(false);

  const addWidget = useDashboardStore((state) => state.addWidget);

  const handleTestApi = async () => {
    if (!apiUrl) return;
    
    setIsTestingApi(true);
    setApiTestResult(null);
    
    const result = await testApiConnection(apiUrl);
    setApiTestResult(result);
    setIsTestingApi(false);
    
    if (result.success) {
      setStep('fields');
    }
  };

  const handleFieldToggle = (field: ApiField) => {
    const exists = selectedFields.find((f) => f.path === field.path);
    if (exists) {
      setSelectedFields(selectedFields.filter((f) => f.path !== field.path));
    } else {
      setSelectedFields([
        ...selectedFields,
        {
          path: field.path,
          label: field.label,
          type: field.type,
        },
      ]);
    }
  };

  const handleAddWidget = () => {
    if (!name || !apiUrl || selectedFields.length === 0) return;

    addWidget({
      name,
      apiUrl,
      refreshInterval,
      displayMode,
      selectedFields,
    });

    handleClose();
  };

  const handleClose = () => {
    setStep('config');
    setName('');
    setApiUrl('');
    setRefreshInterval(30);
    setDisplayMode('card');
    setApiTestResult(null);
    setSelectedFields([]);
    setFieldSearch('');
    setShowArraysOnly(false);
    onOpenChange(false);
  };

  const filteredFields = apiTestResult?.fields?.filter((field) => {
    const matchesSearch = field.path.toLowerCase().includes(fieldSearch.toLowerCase()) ||
      field.label.toLowerCase().includes(fieldSearch.toLowerCase());
    const matchesArrayFilter = !showArraysOnly || field.isArray;
    return matchesSearch && matchesArrayFilter;
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      {/* ⬇️ UPDATED DialogContent */}
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden border-border/50 bg-card">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Widget</DialogTitle>
        </DialogHeader>

        {/* ⬇️ Scrollable content wrapper */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-2 custom-scrollbar">

          {/* Widget Name */}
          <div className="space-y-2">
            <Label htmlFor="widget-name">Widget Name</Label>
            <Input
              id="widget-name"
              placeholder="e.g., Bitcoin Price Tracker"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background/50"
            />
          </div>

          {/* API URL */}
          <div className="space-y-2">
            <Label htmlFor="api-url">API URL</Label>
            <div className="flex gap-2">
              <Input
                id="api-url"
                placeholder="e.g., https://api.coinbase.com/v2/exchange-rates?currency=BTC"
                value={apiUrl}
                onChange={(e) => {
                  setApiUrl(e.target.value);
                  setApiTestResult(null);
                  setStep('config');
                }}
                className="flex-1 bg-background/50"
              />
              <Button
                onClick={handleTestApi}
                disabled={!apiUrl || isTestingApi}
                variant="secondary"
                className="gap-2"
              >
                {isTestingApi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  '↻'
                )}
                Test
              </Button>
            </div>
            
            {apiTestResult && (
              <div
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                  apiTestResult.success
                    ? 'bg-primary/10 text-primary'
                    : 'bg-destructive/10 text-destructive'
                )}
              >
                {apiTestResult.success ? (
                  <>
                    <Check className="h-4 w-4" />
                    API connection successful! {apiTestResult.fields?.length} fields found.
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    {apiTestResult.error}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Refresh Interval */}
          <div className="space-y-2">
            <Label htmlFor="refresh-interval">Refresh Interval (seconds)</Label>
            <Input
              id="refresh-interval"
              type="number"
              min={5}
              max={3600}
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="bg-background/50"
            />
          </div>

          {/* Field Selection */}
          {step === 'fields' && apiTestResult?.success && (
            <div className="space-y-3">

              {/* Display Mode */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Display Mode</Label>
                <div className="flex gap-2">
                  {(['card', 'table', 'chart'] as DisplayMode[]).map((mode) => (
                    <Button
                      key={mode}
                      size="sm"
                      variant={displayMode === mode ? 'default' : 'secondary'}
                      onClick={() => setDisplayMode(mode)}
                      className="capitalize"
                    >
                      {mode}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Search Fields */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Search Fields</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search for fields..."
                    value={fieldSearch}
                    onChange={(e) => setFieldSearch(e.target.value)}
                    className="bg-background/50 pl-9"
                  />
                </div>
              </div>

              {/* Array Filter */}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="arrays-only"
                  checked={showArraysOnly}
                  onCheckedChange={(checked) => setShowArraysOnly(checked === true)}
                />
                <Label htmlFor="arrays-only" className="text-sm cursor-pointer">
                  Show arrays only (for table view)
                </Label>
              </div>

              {/* Available Fields */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Available Fields</Label>
                <ScrollArea className="h-40 rounded-lg border border-border bg-background/50">
                  <div className="p-2 space-y-1">
                    {filteredFields?.map((field) => (
                      <button
                        key={field.path}
                        onClick={() => handleFieldToggle(field)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors',
                          selectedFields.find((f) => f.path === field.path)
                            ? 'bg-primary/20 text-primary'
                            : 'hover:bg-muted'
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-xs truncate">{field.path}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {field.type}
                            </span>
                            {!field.isArray && (
                              <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                                {String(field.value)}
                              </span>
                            )}
                            {field.isArray && (
                              <span className="text-xs text-muted-foreground">
                                [{field.arrayLength} items]
                              </span>
                            )}
                          </div>
                        </div>
                        <Plus className="h-4 w-4 flex-shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Selected Fields */}
              {selectedFields.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Selected Fields</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedFields.map((field) => (
                      <span
                        key={field.path}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1 text-xs text-primary"
                      >
                        {field.label}
                        <button
                          onClick={() =>
                            setSelectedFields(selectedFields.filter((f) => f.path !== field.path))
                          }
                          className="hover:text-primary-foreground"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ⬇️ Action Buttons stay fixed at bottom */}
        <div className="flex justify-end gap-3 pt-2 border-t mt-3">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleAddWidget}
            disabled={!name || !apiUrl || selectedFields.length === 0}
          >
            Add Widget
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
