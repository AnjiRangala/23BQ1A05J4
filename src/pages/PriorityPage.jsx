import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Container, Snackbar, Stack, Typography } from '@mui/material';
import FilterBar from '../components/FilterBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import NotificationList from '../components/NotificationList';
import useNotifications from '../hooks/useNotifications';
import { getViewedNotificationIds, markNotificationAsViewed } from '../utils/localStorage';
import { getPriorityScore, takeTopPriority } from '../services/priorityService';
import { logEvent } from '../services/loggingService';

const PriorityPage = () => {
  const [topCount, setTopCount] = useState(10);
  const [viewedIds, setViewedIds] = useState(() => getViewedNotificationIds());
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const { notifications, loading, error } = useNotifications({
    page: 1,
    limit: 1000,
    notificationType: '',
  });

  const rankedNotifications = useMemo(() => takeTopPriority(notifications, topCount), [notifications, topCount]);

  const scores = useMemo(() => {
    return rankedNotifications.reduce((accumulator, notification) => {
      accumulator[notification.id] = getPriorityScore(notification);
      return accumulator;
    }, {});
  }, [rankedNotifications]);

  useEffect(() => {
    logEvent('info', 'Priority page loaded', 'component');
  }, []);

  useEffect(() => {
    logEvent('info', `Priority top count changed: ${topCount}`, 'component');
  }, [topCount]);

  useEffect(() => {
    if (error) {
      setSnackbarOpen(true);
    }
  }, [error]);

  const handleNotificationClick = async (notification) => {
    markNotificationAsViewed(notification.id);
    setViewedIds(new Set(getViewedNotificationIds()));
    await logEvent('info', `Priority notification clicked: ${notification.id}`, 'component');
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Priority Notifications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Placement notifications outrank Result, which outrank Event. More recent items rank higher.
          </Typography>
        </Box>

        <FilterBar
          topCount={topCount}
          onTopCountChange={setTopCount}
          showTopCount
          showLimit={false}
          showType={false}
        />

        {loading ? (
          <LoadingSkeleton count={topCount} />
        ) : (
          <NotificationList
            notifications={rankedNotifications}
            viewedIds={viewedIds}
            onNotificationClick={handleNotificationClick}
            scores={scores}
            emptyMessage="No notifications available to rank."
          />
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

export default PriorityPage;
