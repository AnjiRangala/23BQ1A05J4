import { Card, CardContent, Grid, Skeleton, Stack } from '@mui/material';

const LoadingSkeleton = ({ count = 6 }) => {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={12} sm={6} lg={4} key={index}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1.5}>
                <Skeleton variant="rounded" width={90} height={24} />
                <Skeleton variant="text" height={28} />
                <Skeleton variant="text" width="70%" />
                <Skeleton variant="text" width="45%" />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default LoadingSkeleton;
