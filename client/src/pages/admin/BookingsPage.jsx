import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import {
  getBookings,
  updateBooking,
  cancelBooking,
} from "../../api/bookings";

import { getServices } from "../../api/services";

import BookingTable from "../../components/bookings/BookingTable";
import BookingCreateDialog from "../../components/bookings/BookingCreateDialog";
import BookingDetailsDialog from "../../components/bookings/BookingDetailsDialog";
import BookingStatusDialog from "../../components/bookings/BookingStatusDialog";

import ConfirmDialog from "../../components/common/ConfirmDialog";
import SearchField from "../../components/common/SearchField";

function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedBooking, setSelectedBooking] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [detailsOpen, setDetailsOpen] =
    useState(false);

  const [statusOpen, setStatusOpen] =
    useState(false);

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [serviceFilter, setServiceFilter] =
    useState("");

  const [snackbar, setSnackbar] =
    useState({
      open: false,
      severity: "success",
      message: "",
    });

  const showMessage = (
    severity,
    message
  ) => {
    setSnackbar({
      open: true,
      severity,
      message,
    });
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const [
        bookingResponse,
        serviceResponse,
      ] = await Promise.all([
        getBookings({
          status:
            statusFilter || undefined,

          serviceId:
            serviceFilter || undefined,
        }),

        getServices(),
      ]);

      const bookingList =
        Array.isArray(bookingResponse)
          ? bookingResponse
          : bookingResponse?.bookings ||
            bookingResponse?.data ||
            [];

      const serviceList =
        Array.isArray(serviceResponse)
          ? serviceResponse
          : serviceResponse?.services ||
            serviceResponse?.data ||
            [];

      setBookings(bookingList);
      setServices(serviceList);
    } catch (error) {
      console.error(
        "Failed to load bookings:",
        error
      );

      setBookings([]);
      setServices([]);

      showMessage(
        "error",
        error.response?.data?.message ||
          "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, serviceFilter]);

  const filteredBookings = useMemo(() => {
    const safeBookings =
      Array.isArray(bookings)
        ? bookings
        : [];

    if (!search.trim()) {
      return safeBookings;
    }

    const value =
      search.trim().toLowerCase();

    return safeBookings.filter(
      (booking) => {
        const customerName =
          booking.user?.fullName ||
          booking.customer?.fullName ||
          "";

        const customerEmail =
          booking.user?.email ||
          booking.customer?.email ||
          "";

        const serviceName =
          booking.service?.title ||
          booking.service?.name ||
          "";

        return (
          customerName
            .toLowerCase()
            .includes(value) ||
          customerEmail
            .toLowerCase()
            .includes(value) ||
          serviceName
            .toLowerCase()
            .includes(value)
        );
      }
    );
  }, [bookings, search]);

  const handleBookingCreated = async () => {
    setCreateOpen(false);

    showMessage(
      "success",
      "Booking created successfully."
    );

    await loadData();
  };

  const handleStatusSave = async (
    payload
  ) => {
    if (!selectedBooking?.id) {
      return;
    }

    try {
      setSaving(true);

      await updateBooking(
        selectedBooking.id,
        payload
      );

      showMessage(
        "success",
        "Booking updated successfully."
      );

      setStatusOpen(false);
      setSelectedBooking(null);

      await loadData();
    } catch (error) {
      console.error(
        "Failed to update booking:",
        error
      );

      showMessage(
        "error",
        error.response?.data?.message ||
          "Failed to update booking."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking =
    async () => {
      if (!selectedBooking?.id) {
        return;
      }

      try {
        setSaving(true);

        await cancelBooking(
          selectedBooking.id
        );

        showMessage(
          "success",
          "Booking cancelled successfully."
        );

        setConfirmOpen(false);
        setSelectedBooking(null);

        await loadData();
      } catch (error) {
        console.error(
          "Unable to cancel booking:",
          error
        );

        showMessage(
          "error",
          error.response?.data?.message ||
            "Unable to cancel booking."
        );
      } finally {
        setSaving(false);
      }
    };

  return (
    <>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Bookings
          </Typography>

          <Typography color="text.secondary">
            Manage customer appointments
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateOpen(true)}
          sx={{
            minWidth: 160,
            height: 42,
          }}
        >
          Add Booking
        </Button>
      </Box>

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <SearchField
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value
            )
          }
          placeholder="Search customer..."
        />

        <TextField
          select
          label="Status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value
            )
          }
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">
            All Statuses
          </MenuItem>

          <MenuItem value="PENDING">
            Pending
          </MenuItem>

          <MenuItem value="CONFIRMED">
            Confirmed
          </MenuItem>

          <MenuItem value="COMPLETED">
            Completed
          </MenuItem>

          <MenuItem value="CANCELLED">
            Cancelled
          </MenuItem>
        </TextField>

        <TextField
          select
          label="Service"
          value={serviceFilter}
          onChange={(event) =>
            setServiceFilter(
              event.target.value
            )
          }
          sx={{ minWidth: 220 }}
        >
          <MenuItem value="">
            All Services
          </MenuItem>

          {services.map((service) => (
            <MenuItem
              key={service.id}
              value={service.id}
            >
              {service.title ||
                service.name ||
                "Untitled service"}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <BookingTable
        bookings={filteredBookings}
        loading={loading}
        onView={(booking) => {
          setSelectedBooking(booking);
          setDetailsOpen(true);
        }}
        onEdit={(booking) => {
          setSelectedBooking(booking);
          setStatusOpen(true);
        }}
        onCancel={(booking) => {
          setSelectedBooking(booking);
          setConfirmOpen(true);
        }}
      />

      <BookingCreateDialog
        open={createOpen}
        onClose={() =>
          setCreateOpen(false)
        }
        onCreated={
          handleBookingCreated
        }
      />

      <BookingDetailsDialog
        open={detailsOpen}
        booking={selectedBooking}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedBooking(null);
        }}
      />

      <BookingStatusDialog
        open={statusOpen}
        booking={selectedBooking}
        loading={saving}
        onClose={() => {
          if (!saving) {
            setStatusOpen(false);
            setSelectedBooking(null);
          }
        }}
        onSave={handleStatusSave}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking?"
        confirmText="Cancel Booking"
        confirmColor="error"
        loading={saving}
        onClose={() => {
          if (!saving) {
            setConfirmOpen(false);
            setSelectedBooking(null);
          }
        }}
        onConfirm={
          handleCancelBooking
        }
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
      >
        <Alert
          severity={
            snackbar.severity
          }
          variant="filled"
          onClose={() =>
            setSnackbar(
              (previous) => ({
                ...previous,
                open: false,
              })
            )
          }
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default BookingsPage;