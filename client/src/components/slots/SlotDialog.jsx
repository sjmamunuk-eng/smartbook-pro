import { useEffect, useState } from "react";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";

const initialForm = {
  serviceId: "",
  date: "",
  startTime: "",
  endTime: "",
  status: "AVAILABLE",
};

const formatDateForInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTimeForInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const hours = String(
    date.getHours()
  ).padStart(2, "0");

  const minutes = String(
    date.getMinutes()
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
};

function SlotDialog({
  open,
  onClose,
  slot,
  services = [],
  onSave,
  loading = false,
}) {
  const [form, setForm] =
    useState(initialForm);

  const [error, setError] =
    useState("");

  const isEditing = Boolean(slot);

  useEffect(() => {
    if (!open) {
      return;
    }

    setError("");

    if (slot) {
      setForm({
        serviceId:
          slot.serviceId ||
          slot.service?.id ||
          "",

        date: formatDateForInput(
          slot.startTime
        ),

        startTime:
          formatTimeForInput(
            slot.startTime
          ),

        endTime:
          formatTimeForInput(
            slot.endTime
          ),

        status:
          slot.status ||
          "AVAILABLE",
      });
    } else {
      setForm(initialForm);
    }
  }, [open, slot]);

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    if (!form.serviceId) {
      return "Please select a service.";
    }

    if (!form.date) {
      return "Please select a date.";
    }

    if (!form.startTime) {
      return "Please select a start time.";
    }

    if (!form.endTime) {
      return "Please select an end time.";
    }

    const startDateTime =
      new Date(
        `${form.date}T${form.startTime}:00`
      );

    const endDateTime =
      new Date(
        `${form.date}T${form.endTime}:00`
      );

    if (
      Number.isNaN(
        startDateTime.getTime()
      ) ||
      Number.isNaN(
        endDateTime.getTime()
      )
    ) {
      return "Invalid date or time.";
    }

    if (
      endDateTime <=
      startDateTime
    ) {
      return "End time must be later than start time.";
    }

    return "";
  };

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      const validationError =
        validateForm();

      if (validationError) {
        setError(
          validationError
        );
        return;
      }

      const startDateTime =
        new Date(
          `${form.date}T${form.startTime}:00`
        );

      const endDateTime =
        new Date(
          `${form.date}T${form.endTime}:00`
        );

      const payload = {
        serviceId:
          form.serviceId,

        startTime:
          startDateTime.toISOString(),

        endTime:
          endDateTime.toISOString(),

        status:
          form.status,
      };

      console.log(
        "Submitting slot payload:",
        payload
      );

      await onSave(payload);
    };

  const handleClose = () => {
    if (loading) {
      return;
    }

    setError("");
    setForm(initialForm);

    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {isEditing
            ? "Edit Slot"
            : "Create Slot"}
        </DialogTitle>

        <DialogContent>
          <Stack
            spacing={3}
            sx={{ mt: 1 }}
          >
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              select
              fullWidth
              required
              name="serviceId"
              label="Service"
              value={
                form.serviceId
              }
              onChange={
                handleChange
              }
              disabled={loading}
            >
              <MenuItem value="">
                Select Service
              </MenuItem>

              {services.map(
                (service) => (
                  <MenuItem
                    key={
                      service.id
                    }
                    value={
                      service.id
                    }
                  >
                    {service.title ||
                      service.name ||
                      "Untitled service"}
                  </MenuItem>
                )
              )}
            </TextField>

            <TextField
              fullWidth
              required
              name="date"
              label="Date"
              type="date"
              value={form.date}
              onChange={
                handleChange
              }
              disabled={loading}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
            />

            <TextField
              fullWidth
              required
              name="startTime"
              label="Start Time"
              type="time"
              value={
                form.startTime
              }
              onChange={
                handleChange
              }
              disabled={loading}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
            />

            <TextField
              fullWidth
              required
              name="endTime"
              label="End Time"
              type="time"
              value={form.endTime}
              onChange={
                handleChange
              }
              disabled={loading}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
            />

            <TextField
              select
              fullWidth
              required
              name="status"
              label="Status"
              value={form.status}
              onChange={
                handleChange
              }
              disabled={loading}
            >
              <MenuItem value="AVAILABLE">
                Available
              </MenuItem>

              <MenuItem value="BOOKED">
                Booked
              </MenuItem>

              <MenuItem value="UNAVAILABLE">
                Unavailable
              </MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            pb: 3,
          }}
        >
          <Button
            type="button"
            onClick={
              handleClose
            }
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : isEditing
                ? "Update Slot"
                : "Create Slot"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default SlotDialog;