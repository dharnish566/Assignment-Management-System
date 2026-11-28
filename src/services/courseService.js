import { api } from './api.js';

export const courseService = {
  async list() {
    return (await api.get('/courses')).data;
  },
  async getById(id) {
    return (await api.get(`/courses/${id}`)).data;
  },
  async getRoster(id) {
    return (await api.get(`/courses/${id}/roster`)).data;
  },
  async create(payload) {
    return (await api.post('/courses', payload)).data;
  },
  async enroll(id, payload) {
    return (await api.post(`/courses/${id}/enroll`, payload)).data;
  },
};
