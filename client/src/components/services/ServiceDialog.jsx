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
  title: "",
  description: "",
  duration: "",
  price: "",
  category: "",
  isActive: true,
};

function ServiceDialog({
  open,
  onClose,
  service,
  onSave,
  loading = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const isEditing = Boolean(service);

  useEffect(() => {
    if (!open) return;

    setError("");

    if (service) {
      setForm({
        title: service.title || "",
        description: service.description || "",
        duration:
          service.duration !== undefined &&
          service.duration !== null
            ? String(service.duration)
            : "",
        price:
          service.price !== undefined &&
          service.price !== null
            ? String(service.price)
            : "",
        category: service.category || "",
        isActive:
          service.isActive !== undefined
            ? service.isActive
            : true,
      });
    } else {
      setForm(initialForm);
    }
  }, [open, service]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "isActive"
          ? value === "true"
          : value,
    }));

    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      return "Please enter a service title.";
    }

    if (!form.description.trim()) {
      return "Please enter a service description.";
    }

    if (!form.duration) {
      return "Please enter the service duration.";
    }

    if (
      Number.isNaN(Number(form.duration)) ||
      Number(form.duration) <= 0
    ) {
      return "Duration must be greater than zero.";
    }

    if (!form.price) {
      return "Please enter the service price.";
    }

    if (
      Number.isNaN(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      return "Price must be a valid positive amount.";
    }

    if (!form.category.trim()) {
      return "Please select or enter a category.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      duration: Number(form.duration),
      price: Number(form.price),
      category: form.category.trim(),
      isActive: Boolean(form.isActive),
    };

    console.log(
      "Submitting service payload:",
      payload
    );

    await onSave(payload);
  };

  const handleClose = () => {
    if (loading) return;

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
            ? "Edit Service"
            : "Create Service"}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              required
              name="title"
              label="Service Title"
              value={form.title}
              onChange={handleChange}
              disabled={loading}
            />

            <TextField
              fullWidth
              required
              multiline
              minRows={3}
              name="description"
              label="Description"
              value={form.description}
              onChange={handleChange}
              disabled={loading}
            />

            <TextField
              fullWidth
              required
              name="duration"
              label="Duration (minutes)"
              type="number"
              value={form.duration}
              onChange={handleChange}
              disabled={loading}
              inputProps={{
                min: 1,
                step: 1,
              }}
            />

            <TextField
              fullWidth
              required
              name="price"
              label="Price (£)"
              type="number"
              value={form.price}
              onChange={handleChange}
              disabled={loading}
              inputProps={{
                min: 0,
                step: "0.01",
              }}
            />

            <TextField
              select
              fullWidth
              required
              name="category"
              label="Category"
              value={form.category}
              onChange={handleChange}
              disabled={loading}
            >
              <MenuItem value="">
                Select Category
              </MenuItem>

              <MenuItem value="Hair">
                Hair
              </MenuItem>

              <MenuItem value="Skin">
                Skin
              </MenuItem>

              <MenuItem value="Nails">
                Nails
              </MenuItem>

              <MenuItem value="Spa">
                Spa
              </MenuItem>

              <MenuItem value="Other">
                Other
              </MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              name="isActive"
              label="Status"
              value={String(form.isActive)}
              onChange={handleChange}
              disabled={loading}
            >
              <MenuItem value="true">
                Active
              </MenuItem>

              <MenuItem value="false">
                Inactive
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
            onClick={handleClose}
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
                ? "Update Service"
                : "Create Service"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default ServiceDialog;