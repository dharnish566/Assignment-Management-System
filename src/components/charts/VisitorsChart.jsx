import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const COLOR_ASSIGNED = '#236e5a'; // Deep emerald/forest for Assigned
const COLOR_COMPLETED = '#10b981'; // Bright fresh mint/emerald for Completed

// Custom Tooltip component matching the reference balloon design
function CustomActivityTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const assignedVal = payload.find((p) => p.dataKey === 'assigned' || p.dataKey === 'lastWeek')?.value || 0;
    const completedVal = payload.find((p) => p.dataKey === 'completed' || p.dataKey === 'thisWeek')?.value || 0;
    const rate = assignedVal > 0 ? Math.round((completedVal / assignedVal) * 100) : 100;

    return (
      <div className="relative -top-2 flex flex-col items-center pointer-events-none z-30">
        <div className="rounded-2xl bg-[#0f2922] px-4 py-2.5 text-center text-white shadow-2xl ring-1 ring-emerald-500/20 min-w-[120px]">
          <div className="text-sm font-extrabold tracking-tight text-emerald-400">
            {rate}% Complete
          </div>
          <div className="text-[11px] font-medium text-slate-300 mt-0.5">
            {completedVal} of {assignedVal} Targets
          </div>
        </div>
        {/* Downward pointing triangle arrow */}
        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#0f2922]" />
      </div>
    );
  }
  return null;
}

function CustomTick({ x, y, payload }) {
  const isToday = payload.value === 'Wed';
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={16}
        textAnchor="middle"
        className={`text-xs select-none transition-colors ${
          isToday
            ? 'fill-[#164e3f] dark:fill-emerald-400 font-bold'
            : 'fill-[#52796f] dark:fill-[#83a598] font-medium'
        }`}
      >
        {payload.value}
      </text>
    </g>
  );
}

export default function VisitorsChart({ data = [], totals, className = '' }) {
  // Map data to assigned and completed based on real totals if available
  const chartData = data.map((item) => ({
    day: item.day,
    assigned: item.assigned ?? item.lastWeek ?? 10,
    completed: item.completed ?? item.thisWeek ?? 8,
  }));

  return (
    <div
      className={`w-full rounded-[24px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12211d] p-6 sm:p-7 shadow-sm ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0f2922] dark:text-white">
            Coursework Activity
          </h2>
          <p className="text-xs text-[#52796f] dark:text-[#83a598] mt-0.5">
            Daily distribution of assigned coursework vs completed submissions
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLOR_COMPLETED }}
            />
            <span className="text-[#52796f] dark:text-[#83a598]">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLOR_ASSIGNED }}
            />
            <span className="text-[#52796f] dark:text-[#83a598]">Assigned</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 25, right: 10, left: -20, bottom: 5 }}
            barGap={8}
          >
            <CartesianGrid
              strokeDasharray="0"
              vertical={false}
              stroke="rgba(228, 235, 231, 0.7)"
              className="dark:stroke-[#1a332c]"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={<CustomTick />}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#52796f' }}
            />
            <Tooltip
              content={<CustomActivityTooltip />}
              cursor={{ fill: 'rgba(240, 253, 249, 0.5)' }}
            />
            {/* Assigned Bar */}
            <Bar
              dataKey="assigned"
              name="Assigned"
              fill={COLOR_ASSIGNED}
              radius={[6, 6, 0, 0]}
              maxBarSize={16}
            />
            {/* Completed Bar */}
            <Bar
              dataKey="completed"
              name="Completed"
              fill={COLOR_COMPLETED}
              radius={[6, 6, 0, 0]}
              maxBarSize={16}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
