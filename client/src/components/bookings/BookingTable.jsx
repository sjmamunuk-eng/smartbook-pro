import {
  Chip,
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";

import {
  Visibility,
  Edit,
  Cancel,
} from "@mui/icons-material";

import { DataGrid } from "@mui/x-data-grid";

function BookingTable({
  bookings = [],
  loading = false,
  onView,
  onEdit,
  onCancel,
}) {
  const getStatusChip = (status) => {
    switch (status) {
      case "CONFIRMED":
        return (
          <Chip
            label="Confirmed"
            color="info"
            size="small"
          />
        );

      case "COMPLETED":
        return (
          <Chip
            label="Completed"
            color="success"
            size="small"
          />
        );

      case "CANCELLED":
        return (
          <Chip
            label="Cancelled"
            color="error"
            size="small"
          />
        );

      default:
        return (
          <Chip
            label="Pending"
            color="warning"
            size="small"
          />
        );
    }
  };

  const safeBookings = Array.isArray(bookings)
    ? bookings
    : [];

  const columns = [
    {
      field: "customer",
      headerName: "Customer",
      flex: 1.3,
      minWidth: 180,
      sortable: false,
      renderCell: (params) =>
        params.row.user?.fullName ||
        params.row.customer?.fullName ||
        "-",
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1.5,
      minWidth: 220,
      sortable: false,
      renderCell: (params) =>
        params.row.user?.email ||
        params.row.customer?.email ||
        "-",
    },
    {
      field: "service",
      headerName: "Service",
      flex: 1.2,
      minWidth: 180,
      sortable: false,
      renderCell: (params) =>
        params.row.service?.title ||
        params.row.service?.name ||
        "-",
    },
    {
      field: "date",
      headerName: "Date",
      width: 140,
      sortable: false,
      renderCell: (params) => {
        const date =
          params.row.slot?.date ||
          params.row.date;

        if (!date) return "-";

        return String(date).slice(0, 10);
      },
    },
    {
      field: "time",
      headerName: "Time",
      width: 180,
      sortable: false,
      renderCell: (params) => {
        const startTime =
          params.row.slot?.startTime ||
          params.row.startTime;

        const endTime =
          params.row.slot?.endTime ||
          params.row.endTime;

        if (!startTime && !endTime) {
          return "-";
        }

        if (!endTime) {
          return startTime;
        }

        return `${startTime} - ${endTime}`;
      },
    },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      renderCell: (params) =>
        getStatusChip(params.row.status),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      filterable: false,
      width: 170,
      renderCell: (params) => (
        <Stack
          direction="row"
          spacing={0.5}
        >
          <Tooltip title="View">
            <IconButton
              size="small"
              color="primary"
              onClick={() =>
                onView?.(params.row)
              }
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Update Status">
            <IconButton
              size="small"
              color="info"
              onClick={() =>
                onEdit?.(params.row)
              }
              disabled={
                params.row.status ===
                  "COMPLETED" ||
                params.row.status ===
                  "CANCELLED"
              }
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Cancel Booking">
            <span>
              <IconButton
                size="small"
                color="error"
                onClick={() =>
                  onCancel?.(params.row)
                }
                disabled={
                  params.row.status ===
                    "CANCELLED" ||
                  params.row.status ===
                    "COMPLETED"
                }
              >
                <Cancel fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <DataGrid
      rows={safeBookings}
      columns={columns}
      loading={loading}
      autoHeight
      getRowId={(row) => row.id}
      disableRowSelectionOnClick
      pageSizeOptions={[10, 20, 50]}
      initialState={{
        pagination: {
          paginationModel: {
            page: 0,
            pageSize: 10,
          },
        },
      }}
      sx={{
        borderRadius: 2,
        backgroundColor: "background.paper",

        "& .MuiDataGrid-columnHeaderTitle": {
          fontWeight: 700,
        },
      }}
    />
  );
}

export default BookingTable;