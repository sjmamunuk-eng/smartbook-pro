import {
  Card,
  CardContent,
  Typography,
  Box,
} from "@mui/material";

export default function KPICard({
  title,
  value,
  color = "primary.main",
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Typography
          variant="body2"
          color="text.secondary"
          gutterBottom
        >
          {title}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            minHeight: 48,
          }}
        >
          <Typography
            variant="h4"
            component="div"
            sx={{
              fontWeight: 700,
              color,
            }}
          >
            {value}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}