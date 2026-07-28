import { Chip, IconButton, Stack } from "@mui/material";
import {
  Edit,
  Delete,
} from "@mui/icons-material";

import { DataGrid } from "@mui/x-data-grid";

function ServiceTable({
  services,
  loading,
  onEdit,
  onDelete,
}) {
  const columns = [
    {
      field: "title",
      headerName: "Service",
      flex: 1.3,
      minWidth: 180,
    },
    {
      field: "category",
      headerName: "Category",
      flex: 1,
      minWidth: 140,
    },
    {
      field: "duration",
      headerName: "Duration",
      width: 120,
      renderCell: (params) => `${params.value} mins`,
    },
    {
      field: "price",
      headerName: "Price",
      width: 120,
      renderCell: (params) => `£${Number(params.value).toFixed(2)}`,
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Active" : "Inactive"}
          color={params.value ? "success" : "default"}
          size="small"
        />
      ),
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
      rows={services}
      columns={columns}
      loading={loading}
      disableRowSelectionOnClick
      autoHeight
      pageSizeOptions={[5, 10, 20]}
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

export default ServiceTable;