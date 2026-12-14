import type { ReactNode } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";

/** A titled content panel used across the summary detail view. */
export default function SectionCard({
  title,
  icon,
  action,
  children,
  sx,
}: {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  sx?: object;
}) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3 }, ...sx }}>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 2 }}>
        {icon && (
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              width: 32,
              height: 32,
              borderRadius: "8px",
              color: "primary.main",
              bgcolor: "action.selected",
            }}
          >
            {icon}
          </Box>
        )}
        <Typography variant="h6" component="h2" sx={{ flex: 1 }}>
          {title}
        </Typography>
        {action}
      </Stack>
      {children}
    </Paper>
  );
}
