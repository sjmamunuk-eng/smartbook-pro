import { useEffect, useMemo, useState } from "react";
import { Button, Snackbar, Alert } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import PageHeader from "../../components/common/PageHeader";
import SearchField from "../../components/common/SearchField";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ServiceDialog from "../../components/services/ServiceDialog";
import ServiceTable from "../../components/services/ServiceTable";

import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../../api/services";

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  const [toast, setToast] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  const showToast = (severity, message) => {
    setToast({
      open: true,
      severity,
      message,
    });
  };

  const loadServices = async () => {
    try {
      setLoading(true);

      const data = await getServices();

      setServices(data);
    } catch (error) {
      console.error(error);

      showToast("error", "Failed to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const keyword = search.toLowerCase();

      return (
        service.title.toLowerCase().includes(keyword) ||
        service.category.toLowerCase().includes(keyword)
      );
    });
  }, [services, search]);

  const handleAdd = () => {
    setSelectedService(null);
    setDialogOpen(true);
  };

  const handleEdit = (service) => {
    setSelectedService(service);
    setDialogOpen(true);
  };

  const handleSave = async (serviceData) => {
    try {
      if (selectedService) {
        await updateService(selectedService.id, serviceData);

        showToast(
          "success",
          "Service updated successfully."
        );
      } else {
        await createService(serviceData);

        showToast(
          "success",
          "Service created successfully."
        );
      }

      setDialogOpen(false);

      loadServices();
    } catch (error) {
      console.error(error);

      showToast(
        "error",
        error.response?.data?.message ||
          "Unable to save service."
      );
    }
  };

  const handleDeleteClick = (service) => {
    setServiceToDelete(service);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteService(serviceToDelete.id);

      showToast(
        "success",
        "Service deleted successfully."
      );

      setDeleteOpen(false);

      loadServices();
    } catch (error) {
      console.error(error);

      showToast(
        "error",
        error.response?.data?.message ||
          "Unable to delete service."
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Manage appointment services"
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Service
          </Button>
        }
      />

      <SearchField
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        placeholder="Search services..."
      />

      <ServiceTable
        services={filteredServices}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <ServiceDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        service={selectedService}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Service"
        message={`Are you sure you want to delete "${serviceToDelete?.title}"?`}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() =>
          setToast((t) => ({
            ...t,
            open: false,
          }))
        }
      >
        <Alert
          severity={toast.severity}
          variant="filled"
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default ServicesPage;