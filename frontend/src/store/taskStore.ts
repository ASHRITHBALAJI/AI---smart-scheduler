import { create } from 'zustand';
import API from '../lib/api';

export interface Task {
  id?: number;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  deadline?: string | null;
  estimatedDuration: number;
  actualDuration?: number;
}

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (task: Task) => Promise<boolean>;
  updateTask: (id: number, task: Task) => Promise<boolean>;
  deleteTask: (id: number) => Promise<boolean>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const response = await API.get('/api/tasks');
      set({ tasks: response.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to fetch tasks.', loading: false });
    }
  },

  addTask: async (task) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/api/tasks', task);
      set((state) => ({
        tasks: [...state.tasks, response.data],
        loading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to create task.', loading: false });
      return false;
    }
  },

  updateTask: async (id, taskDetails) => {
    set({ loading: true, error: null });
    try {
      const response = await API.put(`/api/tasks/${id}`, taskDetails);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? response.data : t)),
        loading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to update task.', loading: false });
      return false;
    }
  },

  deleteTask: async (id) => {
    set({ loading: true, error: null });
    try {
      await API.delete(`/api/tasks/${id}`);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        loading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to delete task.', loading: false });
      return false;
    }
  },
}));
