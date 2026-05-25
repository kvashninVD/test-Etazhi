import axios from 'axios';
import { AuthResponse, Task, CreateTaskData, UpdateTaskData, User } from '../types';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: async (login: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', { login, password });
    return data;
  },
};

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const { data } = await api.get<User[]>('/users');
    return data;
  },
  getSubordinates: async (): Promise<User[]> => {
    const { data } = await api.get<User[]>('/users/subordinates');
    return data;
  },
  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>('/users/me');
    return data;
  },
};

export const tasksApi = {
  getAll: async (): Promise<Task[]> => {
    const { data } = await api.get<Task[]>('/tasks');
    return data;
  },
  getMy: async (): Promise<Task[]> => {
    const { data } = await api.get<Task[]>('/tasks/my');
    return data;
  },
  getById: async (id: number): Promise<Task> => {
    const { data } = await api.get<Task>(`/tasks/${id}`);
    return data;
  },
  create: async (taskData: CreateTaskData): Promise<Task> => {
    const { data } = await api.post<Task>('/tasks', taskData);
    return data;
  },
  update: async (id: number, taskData: UpdateTaskData): Promise<Task> => {
    const { data } = await api.put<Task>(`/tasks/${id}`, taskData);
    return data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
