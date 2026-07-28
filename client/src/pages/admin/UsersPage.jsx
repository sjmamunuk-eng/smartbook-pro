import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import {
  createUser,
  getUsers,
} from "../../api/users.js";

import PageHeader from "../../components/common/PageHeader.jsx";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  role: "CUSTOMER",
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [createDialogOpen, setCreateDialogOpen] =
    useState(false);

  const [form, setForm] = useState(initialForm);

  const [formErrors, setFormErrors] = useState({});

  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: "error",
    message: "",
  });

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getUsers();

      const userList = Array.isArray(response)
        ? response
        : response?.users ||
          response?.data?.users ||
          response?.data ||
          [];

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (error) {
      console.error("Unable to load users:", error);

      setSnackbar({
        open: true,
        severity: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Unable to load users.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const searchValue = searchTerm
      .trim()
      .toLowerCase();

    return users.filter((user) => {
      const fullName =
        user.fullName ||
        user.name ||
        `${user.firstName || ""} ${
          user.lastName || ""
        }`.trim();

      const email = user.email || "";
      const role = user.role || "CUSTOMER";

      const isActive =
        user.isActive !== undefined
          ? user.isActive
          : user.active !== undefined
            ? user.active
            : true;

      const matchesSearch =
        !searchValue ||
        fullName
          .toLowerCase()
          .includes(searchValue) ||
        email.toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "ALL" ||
        role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          isActive) ||
        (statusFilter === "INACTIVE" &&
          !isActive);

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    searchTerm,
    roleFilter,
    statusFilter,
  ]);

  const handleOpenCreateDialog = () => {
    setForm(initialForm);
    setFormErrors({});
    setCreateDialogOpen(true);
  };

  const handleCloseCreateDialog = () => {
    if (creating) return;

    setCreateDialogOpen(false);
    setForm(initialForm);
    setFormErrors({});
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!form.fullName.trim()) {
      errors.fullName = "Full name is required.";
    }

    if (!form.email.trim()) {
      errors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email
      )
    ) {
      errors.email =
        "Enter a valid email address.";
    }

    if (!form.password) {
      errors.password = "Password is required.";
    } else if (form.password.length < 6) {
      errors.password =
        "Password must be at least 6 characters.";
    }

    if (!form.role) {
      errors.role = "Role is required.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setCreating(true);

      await createUser({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        password: form.password,
        role: form.role,
      });

      setSnackbar({
        open: true,
        severity: "success",
        message: "User created successfully.",
      });

      setCreateDialogOpen(false);
      setForm(initialForm);
      setFormErrors({});

      await loadUsers();
    } catch (error) {
      console.error("Unable to create user:", error);

      setSnackbar({
        open: true,
        severity: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Unable to create user.",
      });
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "—";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  const handleCloseSnackbar = () => {
    setSnackbar((previous) => ({
      ...previous,
      open: false,
    }));
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <PageHeader
          title="User Management"
          subtitle="View and manage SmartBook Pro users"
        />

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreateDialog}
        >
          Create User
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          border: 1,
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <TextField
            label="Search users"
            placeholder="Search by name or email"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            size="small"
            sx={{
              flex: "1 1 280px",
            }}
          />

          <FormControl
            size="small"
            sx={{ minWidth: 160 }}
          >
            <InputLabel id="user-role-filter-label">
              Role
            </InputLabel>

            <Select
              labelId="user-role-filter-label"
              value={roleFilter}
              label="Role"
              onChange={(event) =>
                setRoleFilter(event.target.value)
              }
            >
              <MenuItem value="ALL">
                All roles
              </MenuItem>
              <MenuItem value="ADMIN">
                Admin
              </MenuItem>
              <MenuItem value="CUSTOMER">
                Customer
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl
            size="small"
            sx={{ minWidth: 160 }}
          >
            <InputLabel id="user-status-filter-label">
              Status
            </InputLabel>

            <Select
              labelId="user-status-filter-label"
              value={statusFilter}
              label="Status"
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <MenuItem value="ALL">
                All statuses
              </MenuItem>
              <MenuItem value="ACTIVE">
                Active
              </MenuItem>
              <MenuItem value="INACTIVE">
                Inactive
              </MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
        }}
      >
        {loading ? (
          <Box
            sx={{
              minHeight: 300,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 2,
            }}
          >
            <CircularProgress />
            <Typography color="text.secondary">
              Loading users...
            </Typography>
          </Box>
        ) : filteredUsers.length === 0 ? (
          <Box
            sx={{
              minHeight: 250,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              p: 3,
            }}
          >
            <Typography color="text.secondary">
              No users matched the selected filters.
            </Typography>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Registered</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredUsers.map((user) => {
                const fullName =
                  user.fullName ||
                  user.name ||
                  `${user.firstName || ""} ${
                    user.lastName || ""
                  }`.trim() ||
                  "Unnamed user";

                const role =
                  user.role || "CUSTOMER";

                const isActive =
                  user.isActive !== undefined
                    ? user.isActive
                    : user.active !== undefined
                      ? user.active
                      : true;

                return (
                  <TableRow
                    key={user.id || user.email}
                    hover
                  >
                    <TableCell>
                      <Typography fontWeight={600}>
                        {fullName}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {user.email || "—"}
                    </TableCell>

                    <TableCell>
                      {user.phone || "—"}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={role}
                        size="small"
                        color={
                          role === "ADMIN"
                            ? "primary"
                            : "default"
                        }
                        variant={
                          role === "ADMIN"
                            ? "filled"
                            : "outlined"
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={
                          isActive
                            ? "Active"
                            : "Inactive"
                        }
                        size="small"
                        color={
                          isActive
                            ? "success"
                            : "default"
                        }
                      />
                    </TableCell>

                    <TableCell>
                      {formatDate(user.createdAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      <Dialog
        open={createDialogOpen}
        onClose={handleCloseCreateDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create User</DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              pt: 1,
            }}
          >
            <TextField
              label="Full name"
              name="fullName"
              value={form.fullName}
              onChange={handleFormChange}
              error={Boolean(formErrors.fullName)}
              helperText={formErrors.fullName}
              fullWidth
              autoFocus
            />

            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleFormChange}
              error={Boolean(formErrors.email)}
              helperText={formErrors.email}
              fullWidth
            />

            <TextField
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleFormChange}
              fullWidth
            />

            <TextField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleFormChange}
              error={Boolean(formErrors.password)}
              helperText={formErrors.password}
              fullWidth
            />

            <FormControl
              fullWidth
              error={Boolean(formErrors.role)}
            >
              <InputLabel id="create-user-role-label">
                Role
              </InputLabel>

              <Select
                labelId="create-user-role-label"
                name="role"
                value={form.role}
                label="Role"
                onChange={handleFormChange}
              >
                <MenuItem value="CUSTOMER">
                  Customer
                </MenuItem>
                <MenuItem value="ADMIN">
                  Admin
                </MenuItem>
              </Select>

              {formErrors.role && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.75 }}
                >
                  {formErrors.role}
                </Typography>
              )}
            </FormControl>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleCloseCreateDialog}
            disabled={creating}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={creating}
          >
            {creating
              ? "Creating..."
              : "Create User"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        onClose={handleCloseSnackbar}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={handleCloseSnackbar}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}