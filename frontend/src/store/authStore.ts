import { create } from 'zustand';
import API from '../lib/api';

interface User {
  id?: number;
  email: string;
  fullName: string;
  wakeUpTime: string;
  sleepTime: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  theme: 'dark' | 'light';
  login: (credentials: any) => Promise<boolean>;
  register: (details: any) => Promise<boolean>;
  logout: () => void;
  updateProfile: (details: any) => Promise<boolean>;
  toggleTheme: () => void;
  loadUserFromStorage: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  loading: false,
  error: null,
  theme: 'dark',

  loadUserFromStorage: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' || 'dark';

      const html = document.documentElement;
      if (savedTheme === 'dark') {
        html.classList.add('dark');
        html.classList.remove('light');
      } else {
        html.classList.add('light');
        html.classList.remove('dark');
      }

      set({
        token,
        user: userStr ? JSON.parse(userStr) : null,
        theme: savedTheme,
      });
    }
  },

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/api/auth/login', credentials);
      const { token, email, fullName, wakeUpTime, sleepTime } = response.data;
      
      const loggedUser = { email, fullName, wakeUpTime, sleepTime };
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(loggedUser));

      set({ token, user: loggedUser, loading: false });
      return true;
    } catch (err: any) {
      set({ 
        error: err.response?.data?.error || err.response?.data?.message || 'Login failed. Please check credentials.', 
        loading: false 
      });
      return false;
    }
  },

  register: async (details) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/api/auth/register', details);
      const { token, email, fullName, wakeUpTime, sleepTime } = response.data;

      const loggedUser = { email, fullName, wakeUpTime, sleepTime };
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(loggedUser));

      set({ token, user: loggedUser, loading: false });
      return true;
    } catch (err: any) {
      set({ 
        error: err.response?.data?.error || err.response?.data?.message || 'Registration failed.', 
        loading: false 
      });
      return false;
    }
  },

  updateProfile: async (details) => {
    set({ loading: true, error: null });
    try {
      const response = await API.put('/api/auth/profile', details);
      const updatedUser = response.data;

      localStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      return true;
    } catch (err: any) {
      set({ 
        error: err.response?.data?.error || 'Failed to update profile.', 
        loading: false 
      });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null, error: null });
  },

  toggleTheme: () => {
    const currentTheme = get().theme;
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    const html = document.documentElement;
    if (nextTheme === 'dark') {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }

    localStorage.setItem('theme', nextTheme);
    set({ theme: nextTheme });
  },

  clearError: () => set({ error: null })
}));
