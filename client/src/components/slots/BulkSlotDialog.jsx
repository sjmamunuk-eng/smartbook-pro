import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";

const initialState = {
  serviceId: "",
  date: "",
  startTime: "09:00",
  endTime: "17:00",
  interval: 30,
};

function BulkSlotDialog({
  open,
  onClose,
  onGenerate,
  services,
}) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (open) {
      setForm(initialState);
    }
  }, [open]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGenerate = () => {
    onGenerate({
      ...form,
      interval: Number(form.interval),
    });
  };

  const isValid =
    form.serviceId &&
    form.date &&
    form.startTime &&
    form.endTime &&
    Number(form.interval) > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        Bulk Create Appointment Slots
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            select
            required
            label="Service"
            name="serviceId"
            value={form.serviceId}
            onChange={handleChange}
            fullWidth
          >
            {services.map((service) => (
              <MenuItem
                key={service.id}
                value={service.id}
              >
                {service.title}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            required
            type="date"
            label="Date"
            name="date"
            value={form.date}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            fullWidth
          />

          <TextField
            required
            type="time"
            label="Start Time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            fullWidth
          />

          <TextField
            required
            type="time"
            label="End Time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            fullWidth
          />

          <TextField
            select
            required
            label="Interval"
            name="interval"
            value={form.interval}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value={15}>15 Minutes</MenuItem>
            <MenuItem value={30}>30 Minutes</MenuItem>
            <MenuItem value={45}>45 Minutes</MenuItem>
            <MenuItem value={60}>60 Minutes</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleGenerate}
          disabled={!isValid}
        >
          Generate Slots
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default BulkSlotDialog;