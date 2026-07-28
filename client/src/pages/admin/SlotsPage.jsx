import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Button,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

import PageHeader from "../../components/common/PageHeader";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import SlotDialog from "../../components/slots/SlotDialog";
import BulkSlotDialog from "../../components/slots/BulkSlotDialog";
import SlotTable from "../../components/slots/SlotTable";

import {
  getSlots,
  createSlot,
  updateSlot,
  deleteSlot,
  bulkCreateSlots,
} from "../../api/slots";

import { getServices } from "../../api/services";

function SlotsPage() {
  const [slots, setSlots] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedService, setSelectedService] =
    useState("");

  const [selectedDate, setSelectedDate] =
    useState("");

  const [slotDialogOpen, setSlotDialogOpen] =
    useState(false);

  const [bulkDialogOpen, setBulkDialogOpen] =
    useState(false);

  const [editingSlot, setEditingSlot] =
    useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] =
    useState(false);

  const [slotToDelete, setSlotToDelete] =
    useState(null);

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

  const extractArray = (
    response,
    propertyName
  ) => {
    if (Array.isArray(response)) {
      return response;
    }

    if (
      response &&
      Array.isArray(response[propertyName])
    ) {
      return response[propertyName];
    }

    return [];
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const [slotResponse, serviceResponse] =
        await Promise.all([
          getSlots(),
          getServices(),
        ]);

      const slotList = extractArray(
        slotResponse,
        "slots"
      );

      const serviceList = extractArray(
        serviceResponse,
        "services"
      );

      setSlots(slotList);
      setServices(serviceList);
    } catch (error) {
      console.error(
        "Failed to load slots page:",
        error
      );

      setSlots([]);
      setServices([]);

      showToast(
        "error",
        error.response?.data?.message ||
          "Failed to load appointment slots."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSlots = useMemo(() => {
    if (!Array.isArray(slots)) {
      return [];
    }

    return slots.filter((slot) => {
      const serviceId =
        slot.serviceId ??
        slot.service?.id ??
        "";

      const slotDate = slot.date
        ? String(slot.date).slice(0, 10)
        : "";

      const serviceMatch =
        !selectedService ||
        String(serviceId) ===
          String(selectedService);

      const dateMatch =
        !selectedDate ||
        slotDate === selectedDate;

      return serviceMatch && dateMatch;
    });
  }, [
    slots,
    selectedService,
    selectedDate,
  ]);

  const handleCreate = () => {
    setEditingSlot(null);
    setSlotDialogOpen(true);
  };

  const handleEdit = (slot) => {
    setEditingSlot(slot);
    setSlotDialogOpen(true);
  };

  const handleCloseSlotDialog = () => {
    if (saving) {
      return;
    }

    setSlotDialogOpen(false);
    setEditingSlot(null);
  };

  const handleSave = async (payload) => {
    try {
      setSaving(true);

      if (editingSlot) {
        await updateSlot(
          editingSlot.id,
          payload
        );

        showToast(
          "success",
          "Slot updated successfully."
        );
      } else {
        await createSlot(payload);

        showToast(
          "success",
          "Slot created successfully."
        );
      }

      setSlotDialogOpen(false);
      setEditingSlot(null);

      await loadData();
    } catch (error) {
      console.error(
        "Unable to save slot:",
        error
      );

      showToast(
        "error",
        error.response?.data?.message ||
          "Unable to save the slot."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleBulkCreate = async (
    payload
  ) => {
    try {
      setSaving(true);

      await bulkCreateSlots(payload);

      showToast(
        "success",
        "Appointment slots generated successfully."
      );

      setBulkDialogOpen(false);

      await loadData();
    } catch (error) {
      console.error(
        "Unable to create slots:",
        error
      );

      showToast(
        "error",
        error.response?.data?.message ||
          "Unable to generate appointment slots."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (slot) => {
    setSlotToDelete(slot);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    if (saving) {
      return;
    }

    setDeleteDialogOpen(false);
    setSlotToDelete(null);
  };

  const handleDelete = async () => {
    if (!slotToDelete?.id) {
      return;
    }

    try {
      setSaving(true);

      await deleteSlot(slotToDelete.id);

      showToast(
        "success",
        "Slot deleted successfully."
      );

      setDeleteDialogOpen(false);
      setSlotToDelete(null);

      await loadData();
    } catch (error) {
      console.error(
        "Unable to delete slot:",
        error
      );

      showToast(
        "error",
        error.response?.data?.message ||
          "Unable to delete the slot."
      );
    } finally {
      setSaving(false);
    }
  };

  const slotDeleteDate =
    slotToDelete?.date
      ? String(slotToDelete.date).slice(
          0,
          10
        )
      : "";

  return (
    <>
      <PageHeader
        title="Appointment Slots"
        subtitle="Manage appointment availability"
        action={
          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            spacing={1.5}
          >
            <Button
              variant="outlined"
              startIcon={
                <AutoAwesomeIcon />
              }
              onClick={() =>
                setBulkDialogOpen(true)
              }
              disabled={loading || saving}
            >
              Bulk Create
            </Button>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreate}
              disabled={loading || saving}
            >
              Add Slot
            </Button>
          </Stack>
        }
      />

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <TextField
          select
          label="Service"
          value={selectedService}
          onChange={(event) =>
            setSelectedService(
              event.target.value
            )
          }
          sx={{
            minWidth: {
              xs: "100%",
              md: 250,
            },
          }}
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

        <TextField
          label="Date"
          type="date"
          value={selectedDate}
          onChange={(event) =>
            setSelectedDate(
              event.target.value
            )
          }
          slotProps={{
            inputLabel: {
              shrink: true,
            },
          }}
          sx={{
            minWidth: {
              xs: "100%",
              md: 200,
            },
          }}
        />

        {(selectedService ||
          selectedDate) && (
          <Button
            variant="text"
            onClick={() => {
              setSelectedService("");
              setSelectedDate("");
            }}
          >
            Clear Filters
          </Button>
        )}
      </Stack>

      <SlotTable
        slots={filteredSlots}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <SlotDialog
        open={slotDialogOpen}
        onClose={handleCloseSlotDialog}
        slot={editingSlot}
        services={services}
        onSave={handleSave}
        loading={saving}
      />

      <BulkSlotDialog
        open={bulkDialogOpen}
        onClose={() => {
          if (!saving) {
            setBulkDialogOpen(false);
          }
        }}
        services={services}
        onGenerate={handleBulkCreate}
        loading={saving}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Slot"
        message={
          slotToDelete
            ? `Delete the slot on ${slotDeleteDate} at ${slotToDelete.startTime}?`
            : "Delete this appointment slot?"
        }
        loading={saving}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleDelete}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() =>
          setToast((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() =>
            setToast((previous) => ({
              ...previous,
              open: false,
            }))
          }
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default SlotsPage;