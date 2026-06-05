const VIEWED_KEY = 'afford-medical-viewed-notifications';

const safeRead = (key, fallback) => {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWrite = (key, value) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
};

export const getViewedNotificationIds = () => {
  const ids = safeRead(VIEWED_KEY, []);
  return new Set(Array.isArray(ids) ? ids : []);
};

export const markNotificationAsViewed = (notificationId) => {
  const ids = getViewedNotificationIds();
  ids.add(String(notificationId));
  safeWrite(VIEWED_KEY, Array.from(ids));
};

export const isNotificationViewed = (notificationId) => {
  return getViewedNotificationIds().has(String(notificationId));
};

export default {
  getViewedNotificationIds,
  markNotificationAsViewed,
  isNotificationViewed,
};
