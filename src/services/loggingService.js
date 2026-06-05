import axios from 'axios';

const LOGGING_URL = '/evaluation-service/logs';

const loggerClient = axios.create({
  baseURL: '/evaluation-service',
  timeout: 10000,
});

export const logEvent = async (level, message, packageName = 'component') => {
  try {
    await loggerClient.post('/logs', {
      stack: 'frontend',
      level,
      package: packageName,
      message,
    });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('Logging failed:', LOGGING_URL, error?.message || error);
    }
  }
};

export default {
  logEvent,
};
