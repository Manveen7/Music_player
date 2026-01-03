import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth API
export const authAPI = {
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  getCurrentUser: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

// Songs API
export const songsAPI = {
  getSongs: async () => {
    const { data } = await api.get('/songs');
    return data;
  },
  uploadSong: async (formData) => {
    const { data } = await api.post('/songs', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },
  deleteSong: async (id) => {
    const { data } = await api.delete(`/songs/${id}`);
    return data;
  },
  togglePlaylist: async (id) => {
    const { data } = await api.post(`/songs/${id}/playlist`);
    return data;
  },
  getPlaylist: async () => {
    const { data } = await api.get('/songs/playlist/me');
    return data;
  },
};

export default api;





