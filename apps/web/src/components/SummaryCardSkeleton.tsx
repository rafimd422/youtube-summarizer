import { Box, Card, Skeleton, Stack } from "@mui/material";

export default function SummaryCardSkeleton() {
  return (
    <Card sx={{ height: "100%" }}>
      <Skeleton variant="rectangular" sx={{ width: "100%", height: "auto", aspectRatio: "16 / 9" }} />
      <Box sx={{ p: 2 }}>
        <Skeleton width="90%" />
        <Skeleton width="70%" sx={{ mb: 1.5 }} />
        <Skeleton variant="text" />
        <Skeleton variant="text" width="80%" sx={{ mb: 2 }} />
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" width={88} height={24} />
          <Skeleton variant="rounded" width={88} height={24} />
        </Stack>
      </Box>
    </Card>
  );
}
