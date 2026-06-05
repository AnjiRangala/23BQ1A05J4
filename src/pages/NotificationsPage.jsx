import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Container, Pagination, Snackbar, Stack, Typography } from '@mui/material';
import FilterBar from '../components/FilterBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import NotificationList from '../components/NotificationList';
import useNotifications from '../hooks/useNotifications';
import { getViewedNotificationIds, markNotificationAsViewed } from '../utils/localStorage';
import { logEvent } from '../services/loggingService';

const NotificationsPage = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [notificationType, setNotificationType] = useState('');
  const [viewedIds, setViewedIds] = useState(() => getViewedNotificationIds());
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const { notifications, total, loading, error } = useNotifications({
    page,
    limit,
    notificationType,
  });

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil((total || 0) / limit));
  }, [limit, total]);

  useEffect(() => {
    logEvent('info', 'Notifications page loaded', 'component');
  }, []);

  useEffect(() => {
    logEvent('info', `Notification filter updated: ${notificationType || 'All'}`, 'component');
    setPage(1);
  }, [notificationType]);

  useEffect(() => {
    logEvent('info', `Notification limit changed: ${limit}`, 'component');
    setPage(1);
  }, [limit]);

  useEffect(() => {
    logEvent('info', `Notifications page changed: ${page}`, 'component');
  }, [page]);

  useEffect(() => {
    if (error) {
      setSnackbarOpen(true);
    }
  }, [error]);

  const handleNotificationClick = async (notification) => {
    markNotificationAsViewed(notification.id);
    setViewedIds(new Set(getViewedNotificationIds()));
    await logEvent('info', `Notification clicked: ${notification.id}`, 'component');
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            All Notifications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Browse all notifications with filter and pagination support.
          </Typography>
        </Box>

        <FilterBar
          notificationType={notificationType}
          onNotificationTypeChange={setNotificationType}
          limit={limit}
          onLimitChange={setLimit}
          showTopCount={false}
          showLimit
          showType
        />

        {loading ? (
          <LoadingSkeleton count={limit} />
        ) : (
          <NotificationList
            notifications={notifications}
            viewedIds={viewedIds}
            onNotificationClick={handleNotificationClick}
            emptyMessage="No notifications found for the selected filter."
          />
        )}

        {!loading && notifications.length > 0 && (
          <Stack alignItems="center">
            <Pagination
              color="primary"
              count={totalPages}
              page={page}
              onChange={(_, value) => setPage(value)}
              shape="rounded"
            />
          </Stack>
        )}
      </Stack>

      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={handleSnackbarClose} sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default NotificationsPage;
