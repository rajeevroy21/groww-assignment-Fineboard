import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDashboardStore } from '@/store/dashboardStore';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { AddWidgetModal } from '@/components/dashboard/AddWidgetModal';
import { WidgetGrid } from '@/components/dashboard/WidgetGrid';
import { SampleApisSection } from '@/components/dashboard/SampleApisSection';

const Index = () => {
  const [isAddWidgetOpen, setIsAddWidgetOpen] = useState(false);
  const widgets = useDashboardStore((state) => state.widgets);

  return (
    <>
      <Helmet>
        <title>FinBoard - Customizable Finance Dashboard</title>
        <meta
          name="description"
          content="Build your own real-time finance monitoring dashboard. Connect to any financial API and display data through customizable widgets."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <DashboardHeader
          widgetCount={widgets.length}
          onAddWidget={() => setIsAddWidgetOpen(true)}
        />

        <main className="container px-4 py-8 md:px-6">
          {widgets.length === 0 ? (
            <>
              <EmptyState onAddWidget={() => setIsAddWidgetOpen(true)} />
              <SampleApisSection />
            </>
          ) : (
            <>
              <WidgetGrid widgets={widgets} />
              <SampleApisSection />
            </>
          )}
        </main>

        <AddWidgetModal
          open={isAddWidgetOpen}
          onOpenChange={setIsAddWidgetOpen}
        />
      </div>
    </>
  );
};

export default Index;
