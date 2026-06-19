import { create } from 'zustand';
import API from '../lib/api';

export interface ScheduleItem {
  id: number;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  type: 'TASK' | 'BREAK' | 'FIXED_COMMITMENT' | 'BUFFER';
  priority?: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  isCompleted: boolean;
  taskId?: number;
}

export interface Schedule {
  id: number;
  date: string;
  isPublished: boolean;
  items: ScheduleItem[];
}

export interface FixedCommitment {
  id?: number;
  title: string;
  startTime: string;
  endTime: string;
}

interface ScheduleState {
  schedule: Schedule | null;
  commitments: FixedCommitment[];
  loading: boolean;
  error: string | null;
  fetchTodaySchedule: () => Promise<void>;
  fetchScheduleByDate: (date: string) => Promise<boolean>;
  generateSchedule: (date?: string) => Promise<boolean>;
  toggleItemCompletion: (itemId: number) => Promise<void>;
  smartReschedule: (date: string, currentTime: string) => Promise<boolean>;
  fetchCommitments: () => Promise<void>;
  addCommitment: (commitment: FixedCommitment) => Promise<boolean>;
  deleteCommitment: (id: number) => Promise<boolean>;
}

export const useScheduleStore = create<ScheduleState>((set, get) => ({
  schedule: null,
  commitments: [],
  loading: false,
  error: null,

  fetchTodaySchedule: async () => {
    set({ loading: true, error: null });
    try {
      const response = await API.get('/api/schedules/today');
      set({ schedule: response.data, loading: false });
    } catch (err: any) {
      // If today's schedule is not found, set it to null rather than an error
      if (err.response?.status === 404) {
        set({ schedule: null, loading: false });
      } else {
        set({ error: err.response?.data?.error || 'Failed to fetch today\'s schedule.', loading: false });
      }
    }
  },

  fetchScheduleByDate: async (date) => {
    set({ loading: true, error: null });
    try {
      const response = await API.get(`/api/schedules?date=${date}`);
      set({ schedule: response.data, loading: false });
      return true;
    } catch (err: any) {
      if (err.response?.status === 404) {
        set({ schedule: null, loading: false });
      } else {
        set({ error: err.response?.data?.error || 'Failed to fetch schedule.', loading: false });
      }
      return false;
    }
  },

  generateSchedule: async (date) => {
    set({ loading: true, error: null });
    try {
      const url = date ? `/api/schedules/generate?date=${date}` : '/api/schedules/generate';
      const response = await API.post(url);
      set({ schedule: response.data, loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to generate AI schedule.', loading: false });
      return false;
    }
  },

  toggleItemCompletion: async (itemId) => {
    try {
      const response = await API.put(`/api/schedules/items/${itemId}/complete`);
      const updatedItem = response.data;

      // Update schedule items locally
      const currentSchedule = get().schedule;
      if (currentSchedule) {
        const updatedItems = currentSchedule.items.map((item) =>
          item.id === itemId ? { ...item, isCompleted: updatedItem.isCompleted } : item
        );
        set({
          schedule: { ...currentSchedule, items: updatedItems },
        });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to toggle status.' });
    }
  },

  smartReschedule: async (date, currentTime) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post(`/api/schedules/reschedule?date=${date}&currentTime=${currentTime}`);
      set({ schedule: response.data, loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to smart-reschedule tasks.', loading: false });
      return false;
    }
  },

  fetchCommitments: async () => {
    try {
      const response = await API.get('/api/commitments');
      set({ commitments: response.data });
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to fetch commitments.' });
    }
  },

  addCommitment: async (commitment) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/api/commitments', commitment);
      set((state) => ({
        commitments: [...state.commitments, response.data],
        loading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to add commitment.', loading: false });
      return false;
    }
  },

  deleteCommitment: async (id) => {
    set({ loading: true, error: null });
    try {
      await API.delete(`/api/commitments/${id}`);
      set((state) => ({
        commitments: state.commitments.filter((c) => c.id !== id),
        loading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to delete commitment.', loading: false });
      return false;
    }
  },
}));
