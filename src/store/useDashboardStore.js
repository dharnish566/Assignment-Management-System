import { create } from 'zustand';
import { analyticsService } from '../services/analyticsService.js';

// Default visitors data matching the user's reference image
export const DEFAULT_VISITORS_DATA = [
  { day: 'Mon', lastWeek: 72, thisWeek: 95, tooltip: null },
  { day: 'Tue', lastWeek: 55, thisWeek: 43, tooltip: null },
  { day: 'Wed', lastWeek: 30, thisWeek: 36, tooltip: null },
  { day: 'Thu', lastWeek: 39, thisWeek: 48, tooltip: { percentage: '24%', count: '992 Visitors' } },
  { day: 'Fri', lastWeek: 20, thisWeek: 29, tooltip: null },
  { day: 'Sat', lastWeek: 80, thisWeek: 64, tooltip: null },
  { day: 'Sun', lastWeek: 53, thisWeek: 72, tooltip: null },
];

// Default device distribution data matching reference image
export const DEFAULT_DEVICE_DATA = [
  { name: 'Mobile', value: 50, percentage: '50%', color: '#4A3B32' },
  { name: 'Web', value: 40, percentage: '40%', color: '#FF8A65' },
  { name: 'Other', value: 10, percentage: '10%', color: '#D9CDC4' },
];

export const useDashboardStore = create((set, get) => ({
  loading: false,
  analyticsLoading: false,
  error: null,
  dashboardData: null,
  analyticsData: null,
  timeRange: 'This Week',
  visitorsData: DEFAULT_VISITORS_DATA,
  deviceData: DEFAULT_DEVICE_DATA,
  activeFilter: 'ALL',

  setTimeRange: (range) => {
    set({ timeRange: range });
  },

  setActiveFilter: (filter) => {
    set({ activeFilter: filter });
  },

  fetchDashboardData: async (role) => {
    set({ loading: true, error: null });
    try {
      const data =
        role === 'ADMIN'
          ? await analyticsService.adminDashboard()
          : await analyticsService.studentDashboard();
      
      set({ dashboardData: data, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Unable to load dashboard data.';
      set({ error: msg, loading: false });
      throw err;
    }
  },

  fetchAnalyticsData: async () => {
    set({ analyticsLoading: true });
    try {
      const data = await analyticsService.analytics();
      set({ analyticsData: data, analyticsLoading: false });
      return data;
    } catch (err) {
      console.warn('Analytics fetch skipped or failed:', err.message);
      set({ analyticsLoading: false });
    }
  },

  loadAll: async (role) => {
    set({ loading: true, error: null });
    const promises = [
      get().fetchDashboardData(role).catch((e) => console.warn(e)),
    ];
    if (role === 'ADMIN') {
      promises.push(get().fetchAnalyticsData().catch((e) => console.warn(e)));
    }
    await Promise.allSettled(promises);
    set({ loading: false });
  },
}));
