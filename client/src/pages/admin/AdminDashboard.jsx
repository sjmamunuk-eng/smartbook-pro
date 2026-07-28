import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import {
  CalendarMonth,
  CheckCircle,
  EventAvailable,
  People,
  PendingActions,
  RoomService,
} from "@mui/icons-material";

import { useAuth } from "../../context/AuthContext";
import { getDashboardStats } from "../../api/dashboard";

const dashboardCards = [
  {
    key: "services",
    title: "Active Services",
    icon: <RoomService fontSize="large" />,
  },
  {
    key: "customers",
    title: "Customers",
    icon: <People fontSize="large" />,
  },
  {
    key: "availableSlots",
    title: "Available Slots",
    icon: <EventAvailable fontSize="large" />,
  },
  {
    key: "totalBookings",
    title: "Total Bookings",
    icon: <CalendarMonth fontSize="large" />,
  },
  {
    key: "pendingBookings",
    title: "Pending Bookings",
    icon: <PendingActions fontSize="large" />,
  },
  {
    key: "completedBookings",
    title: "Completed Bookings",
    icon: <CheckCircle fontSize="large" />,
  },
];

function AdminDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardStats = async () => {
    setLoading(true);
    setError("");

    try {
      const dashboardStats = await getDashboardStats();
      setStats(dashboardStats);
    } catch (requestError) {
      console.error("Failed to load dashboard statistics:", requestError);

      setError(
        requestError.response?.data?.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  return (
    <Box>
      <Stack spacing={1} mb={4}>
        <Typography
          variant="h4"
          component="h1"
          fontWeight={700}
        >
          Admin Dashboard
        </Typography>

        <Typography color="text.secondary">
          Welcome back, {user?.fullName || "Administrator"}. Here is an
          overview of SmartBook Pro.
        </Typography>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Typography
              component="button"
              onClick={loadDashboardStats}
              sx={{
                border: 0,
                background: "none",
                cursor: "pointer",
                fontWeight: 700,
                color: "inherit",
              }}
            >
              Retry
            </Typography>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            minHeight: 300,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Stack alignItems="center" spacing={2}>
            <CircularProgress />

            <Typography color="text.secondary">
              Loading dashboard statistics...
            </Typography>
          </Stack>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {dashboardCards.map((card) => (
              <Grid
                key={card.key}
                size={{
                  xs: 12,
                  sm: 6,
                  lg: 4,
                }}
              >
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    boxShadow: 2,
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 5,
                    },
                  }}
                >
                  <CardContent>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={2}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          mb={1}
                        >
                          {card.title}
                        </Typography>

                        <Typography
                          variant="h3"
                          component="p"
                          fontWeight={700}
                        >
                          {stats?.[card.key] ?? 0}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          width: 58,
                          height: 58,
                          borderRadius: 3,
                          display: "grid",
                          placeItems: "center",
                          backgroundColor: "action.hover",
                          color: "primary.main",
                        }}
                      >
                        {card.icon}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={3} mt={0}>
            <Grid
              size={{
                xs: 12,
                md: 6,
              }}
            >
              <Card
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  boxShadow: 2,
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight={700} mb={2}>
                    Booking Summary
                  </Typography>

                  <Stack spacing={2}>
                    <SummaryRow
                      label="Pending"
                      value={stats?.pendingBookings}
                    />

                    <SummaryRow
                      label="Confirmed"
                      value={stats?.confirmedBookings}
                    />

                    <SummaryRow
                      label="Completed"
                      value={stats?.completedBookings}
                    />

                    <SummaryRow
                      label="Cancelled"
                      value={stats?.cancelledBookings}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid
              size={{
                xs: 12,
                md: 6,
              }}
            >
              <Card
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  boxShadow: 2,
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight={700} mb={2}>
                    System Overview
                  </Typography>

                  <Typography color="text.secondary" mb={3}>
                    SmartBook Pro is connected to the backend and displaying
                    live information from the PostgreSQL database.
                  </Typography>

                  <Stack spacing={2}>
                    <SummaryRow
                      label="Active Services"
                      value={stats?.services}
                    />

                    <SummaryRow
                      label="Registered Customers"
                      value={stats?.customers}
                    />

                    <SummaryRow
                      label="Available Appointment Slots"
                      value={stats?.availableSlots}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}

function SummaryRow({ label, value }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        px: 2,
        py: 1.5,
        borderRadius: 2,
        bgcolor: "grey.100",
      }}
    >
      <Typography color="text.secondary">
        {label}
      </Typography>

      <Typography
        variant="h6"
        fontWeight={700}
      >
        {value ?? 0}
      </Typography>
    </Box>
  );
}
export default AdminDashboard;