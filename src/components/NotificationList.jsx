import { Grid, Typography } from '@mui/material';
import NotificationCard from './NotificationCard';

const NotificationList = ({ notifications, viewedIds, onNotificationClick, scores = {}, emptyMessage = 'No notifications found.' }) => {
  if (!notifications.length) {
    return (
      <Typography variant="body1" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <Grid container spacing={2}>
      {notifications.map((notification) => (
        <Grid item xs={12} sm={6} lg={4} key={notification.id}>
          <NotificationCard
            notification={notification}
            viewed={viewedIds.has(String(notification.id))}
            onClick={onNotificationClick}
            score={scores[notification.id]}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default NotificationList;
