import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLOR_INDIVIDUAL = '#164e3f'; // Forest Green 50%
const COLOR_GROUP = '#10b981';      // Mint Green 40%
const COLOR_OTHER = '#bbf7d0';      // Soft Mint/Cream 10%

export default function DeviceDonutChart({ data, className = '' }) {
  const chartData = data || [
    { name: 'Individual', value: 50, percentage: '50%', color: COLOR_INDIVIDUAL },
    { name: 'Group', value: 40, percentage: '40%', color: COLOR_GROUP },
    { name: 'Pending', value: 10, percentage: '10%', color: COLOR_OTHER },
  ];

  const totalCount = chartData.reduce((acc, curr) => acc + (curr.value || 0), 0);

  return (
    <div
      className={`w-full rounded-[24px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12211d] p-6 sm:p-7 shadow-sm flex flex-col justify-between ${className}`}
    >
      {/* Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0f2922] dark:text-white">
          Submission Types
        </h2>
        <p className="text-xs text-[#52796f] dark:text-[#83a598] mt-0.5">
          Breakdown of individual acknowledgments and group declarations
        </p>
      </div>

      {/* Donut Chart Ring with center count */}
      <div className="relative my-auto flex items-center justify-center h-48 sm:h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{
                backgroundColor: '#0f2922',
                borderRadius: '14px',
                border: 'none',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '600',
              }}
              itemStyle={{ color: '#fff' }}
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
              cornerRadius={5}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black text-[#0f2922] dark:text-white">
            100%
          </span>
          <span className="text-[10px] font-bold text-[#52796f] uppercase tracking-wider">
            Coverage
          </span>
        </div>
      </div>

      {/* Legend below the donut chart (Stravix format) */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#eef3f0] dark:border-[#162a24] text-center">
        {chartData.map((item) => (
          <div key={item.name} className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 text-xs text-[#52796f] dark:text-[#83a598]">
              <span
                className="h-2 w-2 rounded-full inline-block"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium truncate max-w-[70px]">{item.name}</span>
            </div>
            <span className="mt-1 text-sm sm:text-base font-extrabold text-[#0f2922] dark:text-white">
              {item.percentage}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
