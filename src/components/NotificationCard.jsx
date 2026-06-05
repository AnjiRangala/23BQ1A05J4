import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';

const typeColor = {
  Placement: 'success',
  Result: 'warning',
  Event: 'info',
};

const NotificationCard = ({ notification, viewed = false, onClick, score }) => {
  const chipColor = typeColor[notification.type] || 'default';

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: viewed ? 'divider' : 'primary.main',
        bgcolor: viewed ? 'grey.100' : 'background.paper',
        opacity: viewed ? 0.72 : 1,
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3,
        },
      }}
    >
      <CardActionArea onClick={() => onClick?.(notification)} sx={{ alignItems: 'stretch' }}>
        <CardContent>
          <Stack spacing={1.25}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
              <Chip label={notification.type} color={chipColor} size="small" />
              {!viewed && (
                <Stack direction="row" spacing={0.5} alignItems="center" color="primary.main">
                  <CircleIcon sx={{ fontSize: 10 }} />
                  <Typography variant="caption" fontWeight={700}>
                    New
                  </Typography>
                </Stack>
              )}
            </Stack>

            <Typography variant="subtitle1" fontWeight={700} color={viewed ? 'text.secondary' : 'text.primary'}>
              {notification.message}
            </Typography>

            <Box>
              <Typography variant="body2" color="text.secondary">
                {notification.timestamp}
              </Typography>
              {score !== undefined && (
                <Typography variant="caption" color="text.secondary">
                  Priority score: {score}
                </Typography>
              )}
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default NotificationCard;
