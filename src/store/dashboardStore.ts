import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DisplayMode = 'card' | 'table' | 'chart';

export interface WidgetField {
  path: string;
  label: string;
  type: string;
  value?: unknown;
}

export interface Widget {
  id: string;
  name: string;
  apiUrl: string;
  refreshInterval: number;
  displayMode: DisplayMode;
  selectedFields: WidgetField[];
  lastUpdated?: string;
  data?: unknown;
  error?: string;
  isLoading?: boolean;
  position: number;
}

interface DashboardState {
  widgets: Widget[];
  addWidget: (widget: Omit<Widget, 'id' | 'position'>) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  reorderWidgets: (activeId: string, overId: string) => void;
  setWidgetData: (id: string, data: unknown) => void;
  setWidgetError: (id: string, error: string) => void;
  setWidgetLoading: (id: string, isLoading: boolean) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: [],
      
      addWidget: (widget) => {
        const id = `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const position = get().widgets.length;
        set((state) => ({
          widgets: [...state.widgets, { ...widget, id, position }],
        }));
      },
      
      removeWidget: (id) => {
        set((state) => ({
          widgets: state.widgets
            .filter((w) => w.id !== id)
            .map((w, index) => ({ ...w, position: index })),
        }));
      },
      
      updateWidget: (id, updates) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        }));
      },
      
      reorderWidgets: (activeId, overId) => {
        set((state) => {
          const oldIndex = state.widgets.findIndex((w) => w.id === activeId);
          const newIndex = state.widgets.findIndex((w) => w.id === overId);
          
          if (oldIndex === -1 || newIndex === -1) return state;
          
          const newWidgets = [...state.widgets];
          const [removed] = newWidgets.splice(oldIndex, 1);
          newWidgets.splice(newIndex, 0, removed);
          
          return {
            widgets: newWidgets.map((w, index) => ({ ...w, position: index })),
          };
        });
      },
      
      setWidgetData: (id, data) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id
              ? { ...w, data, lastUpdated: new Date().toLocaleTimeString(), error: undefined }
              : w
          ),
        }));
      },
      
      setWidgetError: (id, error) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, error, isLoading: false } : w
          ),
        }));
      },
      
      setWidgetLoading: (id, isLoading) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, isLoading } : w
          ),
        }));
      },
    }),
    {
      name: 'finboard-dashboard',
      partialize: (state) => ({
        widgets: state.widgets.map(({ data, isLoading, error, ...rest }) => rest),
      }),
    }
  )
);
