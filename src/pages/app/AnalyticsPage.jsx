import React, { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../../layouts/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { ErrorState, LoadingSkeleton } from '../../components/ui/index.jsx';
import VisitorsChart from '../../components/charts/VisitorsChart.jsx';
import DeviceDonutChart from '../../components/charts/DeviceDonutChart.jsx';
import AnalyticsCharts from '../../components/charts/AnalyticsCharts.jsx';
import { useDashboardStore } from '../../store/useDashboardStore.js';

export default function AnalyticsPage() {
  const {
    analyticsData,
    analyticsLoading,
    fetchAnalyticsData,
    visitorsData,
    deviceData,
  } = useDashboardStore();

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  return (
    <div className="space-y-7 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/70 pb-5">
        <PageHeader
          title="Performance & Engagement Analytics"
          description="Detailed metrics on student confirmations, submission velocity, device distributions, and overdue coursework."
        />
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          loading={analyticsLoading}
          onClick={fetchAnalyticsData}
        >
          Refresh Data
        </Button>
      </div>

      {/* Traffic & Device Reference Charts */}
      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <VisitorsChart data={visitorsData} />
        <DeviceDonutChart data={deviceData} />
      </div>

      {/* Comprehensive Submission Analytics */}
      {analyticsLoading && !analyticsData ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <LoadingSkeleton className="h-80 rounded-3xl" />
          <LoadingSkeleton className="h-80 rounded-3xl" />
        </div>
      ) : (
        <AnalyticsCharts
          analyticsData={analyticsData}
          isLoading={analyticsLoading}
        />
      )}
    </div>
  );
}
