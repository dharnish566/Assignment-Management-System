import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import Card from '../ui/Card.jsx';
import { EmptyState } from '../ui/index.jsx';

export default function AnalyticsCharts({ analyticsData, isLoading }) {
  if (!analyticsData && !isLoading) {
    return null;
  }

  const confirmed = Number(analyticsData?.confirmedPending?.confirmed ?? 0);
  const pending = Number(analyticsData?.confirmedPending?.pending ?? 0);
  const assignmentRates = analyticsData?.assignmentRates ?? [];
  const groupRates = analyticsData?.groupRates ?? [];
  const overdue = analyticsData?.overdue ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink dark:text-white">
            Submission & Target Analytics
          </h2>
          <p className="text-xs text-muted dark:text-slate-400">
            Real-time delivery rates, completion ratios, and overdue target breakdowns
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Confirmed vs Pending Targets */}
        <Card
          title="Confirmed vs Pending Targets"
          subtitle="Target completion across individual acknowledgments & group declarations"
          rounded="3xl"
        >
          {!confirmed && !pending ? (
            <EmptyState
              title="No Target Data"
              description="Confirmed and pending targets will display here once students submit."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[{ name: 'Targets', Confirmed: confirmed, Pending: pending }]}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.6)" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Confirmed" fill="#16a34a" radius={[6, 6, 0, 0]} maxBarSize={45} />
                  <Bar dataKey="Pending" fill="#d97706" radius={[6, 6, 0, 0]} maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Assignment Completion Rate */}
        <Card
          title="Assignment Completion Rate"
          subtitle="Completed targets divided by total targeted students/groups"
          rounded="3xl"
        >
          {assignmentRates.length === 0 ? (
            <EmptyState
              title="No Published Assignments"
              description="Assignment completion rates will appear after assignments are published."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={assignmentRates}
                  margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.6)" className="dark:stroke-slate-800" />
                  <XAxis
                    dataKey="title"
                    tick={{ fontSize: 10 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => `${val}%`} />
                  <Bar
                    dataKey="completion_rate"
                    name="Completion rate"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={35}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Group-wise Completion Rate */}
        <Card
          title="Group-wise Completion Rate"
          subtitle="Group submissions compared across active study teams"
          rounded="3xl"
        >
          {groupRates.length === 0 ? (
            <EmptyState
              title="No Group Assignments"
              description="Team completion metrics will show once group assignments are configured."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={groupRates}
                  margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.6)" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => `${val}%`} />
                  <Bar
                    dataKey="completion_rate"
                    name="Completion rate"
                    fill="#8b5cf6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={35}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Overdue Assignment Targets */}
        <Card
          title="Overdue Assignment Targets"
          subtitle="Assigned work remaining unsubmitted past the official deadline"
          rounded="3xl"
        >
          {overdue.length === 0 ? (
            <EmptyState
              title="No Overdue Coursework"
              description="Great news! All submitted work is on track with zero overdue items."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={overdue}
                  margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.6)" className="dark:stroke-slate-800" />
                  <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="overdue_targets"
                    name="Overdue targets"
                    fill="#ef4444"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={35}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
