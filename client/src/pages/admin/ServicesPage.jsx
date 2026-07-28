import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import {
  Add,
  Delete,
  Edit,
} from "@mui/icons-material";

import api from "../../api/axios";

const initialForm = {
  title: "",
  description: "",
  duration: "",
  price: "",
  category: "",
};

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchServices = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/services");

      setServices(
        data.services ||
        data.data ||
        [],
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to load services.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleOpenEdit = (service) => {
    setEditingId(service.id);

    setForm({
      title: service.title || "",
      description: service.description || "",
      duration: service.duration || "",
      price: service.price || "",
      category: service.category || "",
    });

    setDialogOpen(true);
  };

  const handleClose = () => {
    if (!saving) {
      setDialogOpen(false);
      setEditingId(null);
      setForm(initialForm);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      duration: Number(form.duration),
      price: Number(form.price),
      category: form.category.trim(),
    };

    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, payload);
      } else {
        await api.post("/services", payload);
      }

      setDialogOpen(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchServices();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to save service.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?",
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await api.delete(`/services/${serviceId}`);
      await fetchServices();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to delete service.",
      );
    }
  };

  const formIsValid =
    form.title.trim() &&
    form.description.trim() &&
    Number(form.duration) > 0 &&
    Number(form.price) >= 0 &&
    form.category.trim();

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Services
          </Typography>

          <Typography color="text.secondary">
            Create, update and manage bookable services.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
        >
          Add Service
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          {loading ? (
            <Box
              sx={{
                py: 8,
                display: "grid",
                placeItems: "center",
              }}
            >
              <CircularProgress />
            </Box>
          ) : services.length === 0 ? (
            <Typography color="text.secondary">
              No services found.
            </Typography>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id} hover>
                      <TableCell>{service.title}</TableCell>
                      <TableCell>{service.category}</TableCell>
                      <TableCell>
                        {service.duration} minutes
                      </TableCell>
                      <TableCell>
                        £{Number(service.price).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {service.isActive ? "Active" : "Inactive"}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          aria-label="Edit service"
                          onClick={() => handleOpenEdit(service)}
                        >
                          <Edit />
                        </IconButton>

                        <IconButton
                          aria-label="Delete service"
                          onClick={() => handleDelete(service.id)}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId ? "Edit Service" : "Add Service"}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              required
              fullWidth
              label="Service title"
              name="title"
              value={form.title}
              onChange={handleChange}
            />

            <TextField
              required
              fullWidth
              multiline
              minRows={3}
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
            />

            <TextField
              required
              fullWidth
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
            />

            <TextField
              required
              fullWidth
              type="number"
              label="Duration in minutes"
              name="duration"
              value={form.duration}
              onChange={handleChange}
              inputProps={{ min: 1 }}
            />

            <TextField
              required
              fullWidth
              type="number"
              label="Price"
              name="price"
              value={form.price}
              onChange={handleChange}
              inputProps={{
                min: 0,
                step: "0.01",
              }}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!formIsValid || saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update"
                : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ServicesPage;