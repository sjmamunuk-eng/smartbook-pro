import {
  Chip,
  IconButton,
  Stack,
} from "@mui/material";
import {
  Edit,
  Delete,
} from "@mui/icons-material";

import { DataGrid } from "@mui/x-data-grid";

function SlotTable({
  slots,
  loading,
  onEdit,
  onDelete,
}) {
  const getStatusChip = (status) => {
    switch (status) {
      case "BOOKED":
        return (
          <Chip
            label="Booked"
            color="info"
            size="small"
          />
        );

      case "UNAVAILABLE":
        return (
          <Chip
            label="Unavailable"
            color="error"
            size="small"
          />
        );

      default:
        return (
          <Chip
            label="Available"
            color="success"
            size="small"
          />
        );
    }
  };

  const columns = [
    {
      field: "service",
      headerName: "Service",
      flex: 1.5,
      minWidth: 180,
      valueGetter: (_, row) => row.service?.title || "-",
    },
    {
      field: "date",
      headerName: "Date",
      width: 130,
    },
    {
      field: "startTime",
      headerName: "Start",
      width: 120,
    },
    {
      field: "endTime",
      headerName: "End",
      width: 120,
    },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      renderCell: (params) =>
        getStatusChip(params.value),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      filterable: false,
      width: 130,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <IconButton
            color="primary"
            onClick={() => onEdit(params.row)}
          >
            <Edit />
          </IconButton>

          <IconButton
            color="error"
            onClick={() => onDelete(params.row)}
          >
            <Delete />
          </IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <DataGrid
      rows={slots}
      columns={columns}
      loading={loading}
      autoHeight
      disableRowSelectionOnClick
      pageSizeOptions={[10, 20, 50]}
      initialState={{
        pagination: {
          paginationModel: {
            pageSize: 10,
          },
        },
      }}
      sx={{
        borderRadius: 2,
        "& .MuiDataGrid-columnHeaders": {
          fontWeight: "bold",
        },
      }}
    />
  );
}

export default SlotTable;