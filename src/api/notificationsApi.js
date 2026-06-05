import axios from 'axios';

const API_BASE_URL = '/evaluation-service';
const TOKEN_KEY = 'afford-medical-auth-token';
const DEFAULT_TOKEN = '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

const getAuthToken = () => {
  if (typeof window === 'undefined') {
    return DEFAULT_TOKEN;
  }

  return window.localStorage.getItem(TOKEN_KEY) || import.meta.env.VITE_API_TOKEN || DEFAULT_TOKEN;
};

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  config.headers = config.headers || {};
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

const firstDefined = (object, keys) => {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) {
      return object[key];
    }
  }
  return undefined;
};

export const normalizeNotification = (item) => {
  if (!item) {
    return null;
  }

  return {
    id: String(firstDefined(item, ['id', 'ID']) ?? ''),
    type: String(firstDefined(item, ['type', 'Type']) ?? ''),
    message: String(firstDefined(item, ['message', 'Message']) ?? ''),
    timestamp: String(firstDefined(item, ['timestamp', 'Timestamp']) ?? ''),
    unread: firstDefined(item, ['unread', 'Unread']) !== false,
  };
};

const normalizeResponse = (payload) => {
  const rawNotifications = Array.isArray(payload?.notifications) ? payload.notifications : [];
  return rawNotifications.map(normalizeNotification).filter(Boolean);
};

export const getNotifications = async ({ page = 1, limit = 10, notificationType = '' } = {}) => {
  const params = {
    page,
    limit,
  };

  if (notificationType) {
    params.notification_type = notificationType;
  }

  const response = await apiClient.get('/notifications', { params });
  const payload = response.data || {};
  const notifications = normalizeResponse(payload);
  const total = Number(payload.total ?? payload.count ?? payload.total_count ?? notifications.length);

  return {
    notifications,
    total: Number.isFinite(total) && total > 0 ? total : notifications.length,
  };
};

export const getNotificationsCount = async ({ notificationType = '' } = {}) => {
  const { total } = await getNotifications({ page: 1, limit: 1000, notificationType });
  return total;
};

export const saveAuthToken = (token) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getStoredAuthToken = () => {
  if (typeof window === 'undefined') {
    return DEFAULT_TOKEN;
  }

  return window.localStorage.getItem(TOKEN_KEY) || DEFAULT_TOKEN;
};

export default {
  getNotifications,
  getNotificationsCount,
  saveAuthToken,
  getStoredAuthToken,
};
