import { create } from 'zustand';
import { courseService } from '../services/courseService.js';

export const useCourseStore = create((set, get) => ({
  courses: [],
  currentCourse: null,
  roster: [],
  loading: false,
  error: null,

  fetchCourses: async () => {
    set({ loading: true, error: null });
    try {
      const data = await courseService.list();
      set({ courses: data.courses || [], loading: false });
      return data.courses;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchCourseById: async (id) => {
    set({ loading: true, error: null });
    try {
      const data = await courseService.getById(id);
      set({ currentCourse: data.course, loading: false });
      return data.course;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, loading: false });
      throw err;
    }
  },

  fetchCourseRoster: async (id) => {
    try {
      const data = await courseService.getRoster(id);
      set({ roster: data.roster || [] });
      return data.roster;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message });
      throw err;
    }
  },

  createCourse: async (payload) => {
    const data = await courseService.create(payload);
    await get().fetchCourses();
    return data.course;
  },

  enrollStudent: async (courseId, payload) => {
    const data = await courseService.enroll(courseId, payload);
    await get().fetchCourseRoster(courseId);
    return data.enrollment;
  },
}));
