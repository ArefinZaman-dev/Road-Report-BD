import axios from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { normalizeStatus } from '../constants/statuses';

const DEFAULT_ANDROID_URL = 'http://10.0.2.2:5000/api';
const DEFAULT_LOCAL_URL = 'http://localhost:5000/api';

export const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android' ? DEFAULT_ANDROID_URL : DEFAULT_LOCAL_URL);

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('userToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // SecureStore may be unavailable in some test environments.
  }
  return config;
});

export const normalizeReport = (report) => ({
  ...report,
  id: report.id || report._id,
  created_at: report.created_at || 'just now',
  upvotes: Number(report.upvotes || 0),
  status: normalizeStatus(report.status),
  photo_url: report.photo_url || report.photoUrl || '',
  latitude: Number(report.latitude),
  longitude: Number(report.longitude),
});

export const loginUser = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const getProfile = () => api.get('/auth/profile');

export const getAllReports = async () => {
  const response = await api.get('/reports');
  response.data.reports = (response.data.reports || []).map(normalizeReport);
  return response;
};

export const getMyReports = async () => {
  const response = await api.get('/reports/my');
  response.data.reports = (response.data.reports || []).map(normalizeReport);
  return response;
};

export const submitReport = (formData) => api.post('/reports', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

export const upvoteReport = (id) => api.post(`/reports/${id}/upvote`);
export const getReportById = (id) => api.get(`/reports/${id}`);
export const getLeaderboard = () => api.get('/users/leaderboard');
export const getNotifications = () => api.get('/notifications');
export const markAllRead = () => api.put('/notifications/read-all');

export default api;
