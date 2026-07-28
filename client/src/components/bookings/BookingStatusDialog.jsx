import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";

import { useEffect, useState } from "react";

function BookingStatusDialog({
  open,
  booking,
  loading,
  onClose,
  onSave,
}) {
  const [status, setStatus] = useState("PENDING");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (booking) {
      setStatus(booking.status || "PENDING");
      setNotes(booking.notes || "");
    }
  }, [booking]);

  const handleSave = () => {
    onSave({
      status,
      notes,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        Update Booking
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>

            <Select
              label="Status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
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
            </Select>
          </FormControl>

          <TextField
            label="Notes"
            multiline
            rows={4}
            value={notes}
            onChange={(e) =>
              setNotes(e.target.value)
            }
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default BookingStatusDialog;