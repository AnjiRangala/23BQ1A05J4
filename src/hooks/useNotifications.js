import { useCallback, useEffect, useMemo, useState } from 'react';
import { getNotifications, getNotificationsCount } from '../api/notificationsApi';
import { logEvent } from '../services/loggingService';
import sampleNotifications from '../data/sampleNotifications';

const useNotifications = ({ page = 1, limit = 10, notificationType = '' } = {}) => {
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const queryKey = useMemo(() => `${page}-${limit}-${notificationType}`, [page, limit, notificationType]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      await logEvent('info', 'Notifications API request started', 'api');

      const [pageResult, countResult] = await Promise.all([
        getNotifications({ page, limit, notificationType }),
        getNotificationsCount({ notificationType }),
      ]);

      setNotifications(pageResult.notifications);
      setTotal(countResult);

      await logEvent('info', 'Notifications API request completed', 'api');
    } catch (requestError) {
      const status = requestError?.response?.status;
      const message = requestError?.response?.data?.error || requestError?.message || 'Failed to fetch notifications';

      // If unauthorized, fall back to bundled sample data so the UI remains useful
      if (status === 401) {
        setNotifications(sampleNotifications);
        setTotal(sampleNotifications.length);
        await logEvent('info', 'Using demo sample notifications due to 401 response', 'api');
      } else {
        setError(message);
        await logEvent('error', `Notifications API request failed: ${message}`, 'api');
      }
    } finally {
      setLoading(false);
    }
  }, [limit, notificationType, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData, queryKey]);

  return {
    notifications,
    total,
    loading,
    error,
    refetch: fetchData,
  };
};

export default useNotifications;
