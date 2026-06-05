import { Box, FormControl, InputLabel, MenuItem, Paper, Select, Stack, Typography } from '@mui/material';

const typeOptions = [
  { label: 'All', value: '' },
  { label: 'Event', value: 'Event' },
  { label: 'Result', value: 'Result' },
  { label: 'Placement', value: 'Placement' },
];

const limitOptions = [5, 10, 15, 20];
const topOptions = [5, 10, 15, 20];

const FilterBar = ({
  notificationType,
  onNotificationTypeChange,
  limit,
  onLimitChange,
  topCount,
  onTopCountChange,
  showLimit = true,
  showType = true,
  showTopCount = false,
}) => {
  return (
    <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            Filters
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Refine the notifications shown below.
          </Typography>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          {showType && (
            <FormControl fullWidth size="small">
              <InputLabel id="notification-type-label">Notification Type</InputLabel>
              <Select
                labelId="notification-type-label"
                value={notificationType}
                label="Notification Type"
                onChange={(event) => onNotificationTypeChange?.(event.target.value)}
              >
                {typeOptions.map((option) => (
                  <MenuItem key={option.value || 'all'} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {showLimit && (
            <FormControl fullWidth size="small">
              <InputLabel id="limit-label">Limit</InputLabel>
              <Select
                labelId="limit-label"
                value={limit}
                label="Limit"
                onChange={(event) => onLimitChange?.(Number(event.target.value))}
              >
                {limitOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {showTopCount && (
            <FormControl fullWidth size="small">
              <InputLabel id="top-count-label">Top N</InputLabel>
              <Select
                labelId="top-count-label"
                value={topCount}
                label="Top N"
                onChange={(event) => onTopCountChange?.(Number(event.target.value))}
              >
                {topOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    Top {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default FilterBar;
