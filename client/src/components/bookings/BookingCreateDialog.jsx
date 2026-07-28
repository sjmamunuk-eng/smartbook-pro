import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { createBooking } from "../../api/bookings";
import { getServices } from "../../api/services";
import { getSlots } from "../../api/slots";
import { getUsers } from "../../api/users.js";
const initialForm = {
  userId: "",
  serviceId: "",
  slotId: "",
  notes: "",
};

const extractArray = (
  response,
  propertyName
) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (
    response &&
    Array.isArray(
      response[propertyName]
    )
  ) {
    return response[propertyName];
  }

  if (
    response &&
    Array.isArray(response.data)
  ) {
    return response.data;
  }

  return [];
};

const formatSlot = (slot) => {
  if (
    !slot?.startTime ||
    !slot?.endTime
  ) {
    return "Invalid slot";
  }

  const start =
    new Date(slot.startTime);

  const end =
    new Date(slot.endTime);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return "Invalid date or time";
  }

  const date =
    start.toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );

  const startTime =
    start.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  const endTime =
    end.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  return `${date} | ${startTime} - ${endTime}`;
};

function BookingCreateDialog({
  open,
  onClose,
  onCreated,
}) {
  const [form, setForm] =
    useState(initialForm);

  const [users, setUsers] =
    useState([]);

  const [services, setServices] =
    useState([]);

  const [slots, setSlots] =
    useState([]);

  const [loadingOptions, setLoadingOptions] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    const loadOptions = async () => {
      try {
        setLoadingOptions(true);
        setError("");
        setForm(initialForm);

        const [
          userResponse,
          serviceResponse,
          slotResponse,
        ] = await Promise.all([
          getUsers({
            role: "CUSTOMER",
            isActive: true,
            limit: 100,
          }),

          getServices({
            isActive: true,
            limit: 100,
          }),

          getSlots({
            status: "AVAILABLE",
            limit: 100,
          }),
        ]);

        const userList =
          extractArray(
            userResponse,
            "users"
          );

        const serviceList =
          extractArray(
            serviceResponse,
            "services"
          );

        const slotList =
          extractArray(
            slotResponse,
            "slots"
          );

        setUsers(
          userList.filter(
            (user) =>
              user.role ===
                "CUSTOMER" &&
              user.isActive !== false
          )
        );

        setServices(
          serviceList.filter(
            (service) =>
              service.isActive !== false
          )
        );

        setSlots(
          slotList.filter(
            (slot) =>
              slot.status ===
              "AVAILABLE"
          )
        );
      } catch (requestError) {
        console.error(
          "Unable to load booking options:",
          requestError
        );

        console.error(
          "Backend response:",
          requestError.response?.data
        );

        setUsers([]);
        setServices([]);
        setSlots([]);

        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load customers, services or slots."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, [open]);

  const filteredSlots =
    useMemo(() => {
      if (!form.serviceId) {
        return [];
      }

      return slots.filter(
        (slot) =>
          String(slot.serviceId) ===
            String(
              form.serviceId
            ) &&
          slot.status ===
            "AVAILABLE"
      );
    }, [
      slots,
      form.serviceId,
    ]);

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,

      ...(name ===
      "serviceId"
        ? {
            slotId: "",
          }
        : {}),
    }));

    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    if (!form.userId) {
      return "Please select a customer.";
    }

    if (!form.serviceId) {
      return "Please select a service.";
    }

    if (!form.slotId) {
      return "Please select an available appointment slot.";
    }

    return "";
  };

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      const validationError =
        validateForm();

      if (validationError) {
        setError(validationError);
        return;
      }

      try {
        setSubmitting(true);
        setError("");

        const payload = {
          userId: form.userId,
          serviceId:
            form.serviceId,
          slotId: form.slotId,
          notes:
            form.notes.trim() ||
            undefined,
        };

        console.log(
          "Submitting booking payload:",
          payload
        );

        await createBooking(
          payload
        );

        setForm(initialForm);

        await onCreated?.();
      } catch (requestError) {
        console.error(
          "Unable to create booking:",
          requestError
        );

        console.error(
          "Backend response:",
          requestError.response?.data
        );

        const responseData =
          requestError.response
            ?.data;

        const validationErrors =
          responseData?.errors;

        let message =
          responseData?.message ||
          "Unable to create booking.";

        if (
          Array.isArray(
            validationErrors
          )
        ) {
          message =
            validationErrors
              .map(
                (item) =>
                  item.message ||
                  item.msg ||
                  "Validation error"
              )
              .join(", ");
        }

        setError(message);
      } finally {
        setSubmitting(false);
      }
    };

  const handleClose = () => {
    if (
      submitting ||
      loadingOptions
    ) {
      return;
    }

    setError("");
    setForm(initialForm);

    onClose?.();
  };

  const busy =
    loadingOptions ||
    submitting;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <form
        onSubmit={handleSubmit}
      >
        <DialogTitle>
          Create Booking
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

            {loadingOptions && (
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
              >
                <CircularProgress
                  size={22}
                />

                <Typography
                  color="text.secondary"
                >
                  Loading booking
                  options...
                </Typography>
              </Stack>
            )}

            <TextField
              select
              required
              fullWidth
              name="userId"
              label="Customer"
              value={form.userId}
              onChange={
                handleChange
              }
              disabled={busy}
            >
              <MenuItem value="">
                Select Customer
              </MenuItem>

              {users.map((user) => (
                <MenuItem
                  key={user.id}
                  value={user.id}
                >
                  {user.fullName ||
                    "Unnamed customer"}
                  {user.email
                    ? ` — ${user.email}`
                    : ""}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              required
              fullWidth
              name="serviceId"
              label="Service"
              value={
                form.serviceId
              }
              onChange={
                handleChange
              }
              disabled={busy}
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
              select
              required
              fullWidth
              name="slotId"
              label="Available Slot"
              value={form.slotId}
              onChange={
                handleChange
              }
              disabled={
                busy ||
                !form.serviceId
              }
            >
              <MenuItem value="">
                {!form.serviceId
                  ? "Select a service first"
                  : filteredSlots.length ===
                      0
                    ? "No available slots"
                    : "Select Slot"}
              </MenuItem>

              {filteredSlots.map(
                (slot) => (
                  <MenuItem
                    key={slot.id}
                    value={slot.id}
                  >
                    {formatSlot(
                      slot
                    )}
                  </MenuItem>
                )
              )}
            </TextField>

            {form.serviceId &&
              filteredSlots.length ===
                0 &&
              !loadingOptions && (
                <Alert severity="info">
                  No available slots
                  were found for the
                  selected service.
                </Alert>
              )}

            <TextField
              fullWidth
              multiline
              minRows={3}
              name="notes"
              label="Notes"
              value={form.notes}
              onChange={
                handleChange
              }
              disabled={busy}
              placeholder="Optional booking notes"
            />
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
            disabled={busy}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={busy}
          >
            {submitting
              ? "Creating..."
              : "Create Booking"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default BookingCreateDialog;