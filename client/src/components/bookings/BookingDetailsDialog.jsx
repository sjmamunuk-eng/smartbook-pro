import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

function BookingDetailsDialog({
  open,
  booking,
  onClose,
}) {
  if (!booking) {
    return null;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "info";

      case "COMPLETED":
        return "success";

      case "CANCELLED":
        return "error";

      default:
        return "warning";
    }
  };

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    return new Date(value).toLocaleDateString(
      "en-GB"
    );
  };

  const customerName =
    booking.user?.fullName ||
    booking.customer?.fullName ||
    "-";

  const customerEmail =
    booking.user?.email ||
    booking.customer?.email ||
    "-";

  const customerPhone =
    booking.user?.phone ||
    booking.customer?.phone ||
    "-";

  const serviceName =
    booking.service?.title ||
    booking.service?.name ||
    "-";

  const appointmentDate =
    booking.slot?.date ||
    booking.date;

  const startTime =
    booking.slot?.startTime ||
    booking.startTime;

  const endTime =
    booking.slot?.endTime ||
    booking.endTime;

  const appointmentTime =
    startTime && endTime
      ? `${startTime} - ${endTime}`
      : startTime || "-";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>
        Booking Details
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          <div>
            <Typography
              variant="h6"
              gutterBottom
            >
              Customer Information
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Name
                </Typography>

                <Typography>
                  {customerName}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Email
                </Typography>

                <Typography>
                  {customerEmail}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Phone
                </Typography>

                <Typography>
                  {customerPhone}
                </Typography>
              </Grid>
            </Grid>
          </div>

          <div>
            <Typography
              variant="h6"
              gutterBottom
            >
              Appointment Information
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Service
                </Typography>

                <Typography>
                  {serviceName}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Date
                </Typography>

                <Typography>
                  {formatDate(
                    appointmentDate
                  )}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Time
                </Typography>

                <Typography>
                  {appointmentTime}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Status
                </Typography>

                <Chip
                  label={
                    booking.status ||
                    "PENDING"
                  }
                  color={getStatusColor(
                    booking.status
                  )}
                  size="small"
                />
              </Grid>
            </Grid>
          </div>

          <div>
            <Typography
              variant="h6"
              gutterBottom
            >
              Booking Information
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Booking ID
                </Typography>

                <Typography>
                  {booking.id || "-"}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Created
                </Typography>

                <Typography>
                  {formatDate(
                    booking.createdAt
                  )}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                >
                  Notes
                </Typography>

                <Typography>
                  {booking.notes ||
                    "No notes provided."}
                </Typography>
              </Grid>
            </Grid>
          </div>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button
          variant="contained"
          onClick={onClose}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default BookingDetailsDialog;