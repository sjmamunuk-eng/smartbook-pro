import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Snackbar,
  Typography,
} from "@mui/material";

import { getDashboardReport } from "../../api/reportApi.js";
import KPICard from "../../components/reports/KPICard";
import BookingTrendChart from "../../components/reports/BookingTrendChart";
import BookingStatusChart from "../../components/reports/BookingStatusChart";
import ServicePopularityChart from "../../components/reports/ServicePopularityChart";
import RevenueChart from "../../components/reports/RevenueChart";

import PageHeader from "../../components/common/PageHeader";

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: "error",
    message: "",
  });

  useEffect(() => {
    const loadReport = async () => {
      try {
        setLoading(true);

        const data = await getDashboardReport();

        setReport(data);
      } catch (error) {
        console.error("Unable to load reports:", error);
        console.error("Backend response:", error.response?.data);

        setSnackbar({
          open: true,
          severity: "error",
          message:
            error.response?.data?.message ||
            "Unable to load reports.",
        });
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, []);

  const handleCloseSnackbar = () => {
    setSnackbar((previous) => ({
      ...previous,
      open: false,
    }));
  };

  if (loading) {
    return (
      <>
        <PageHeader
          title="Reports & Analytics"
          subtitle="Business insights and performance metrics"
        />

        <Box
          sx={{
            minHeight: 300,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <CircularProgress />

          <Typography color="text.secondary">
            Loading reports...
          </Typography>
        </Box>
      </>
    );
  }

  if (!report) {
    return (
      <>
        <PageHeader
          title="Reports & Analytics"
          subtitle="Business insights and performance metrics"
        />

        <Alert severity="warning">
          Report data could not be loaded.
        </Alert>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
          }}
          onClose={handleCloseSnackbar}
        >
          <Alert
            severity={snackbar.severity}
            variant="filled"
            onClose={handleCloseSnackbar}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </>
    );
  }

  const summary = report.summary || {};

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Business insights and performance metrics"
      />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Bookings"
            value={summary.totalBookings ?? 0}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Customers"
            value={summary.totalCustomers ?? 0}
            color="success.main"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Services"
            value={summary.totalServices ?? 0}
            color="warning.main"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Revenue"
            value={`£${summary.totalRevenue ?? 0}`}
            color="secondary.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <BookingTrendChart
            data={report.bookingTrend || []}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <ServicePopularityChart
            data={report.popularServices || []}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <BookingStatusChart
            data={report.bookingStatus || []}
          />
        </Grid>

        <Grid item xs={12}>
          <RevenueChart
            data={report.revenueTrend || []}
          />
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        onClose={handleCloseSnackbar}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={handleCloseSnackbar}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}