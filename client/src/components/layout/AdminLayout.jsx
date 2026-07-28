import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  Analytics,
  CalendarMonth,
  EventAvailable,
  Logout,
  Menu as MenuIcon,
  MiscellaneousServices,
  People,
  Person,
  ReceiptLong,
} from "@mui/icons-material";

import { useAuth } from "../../context/AuthContext";

const drawerWidth = 250;

const menuItems = [
  {
    label: "KPI Dashboard",
    icon: <Analytics />,
    path: "/admin",
  },
  {
    label: "User Management",
    icon: <People />,
    path: "/admin/users",
  },
  {
    label: "Services",
    icon: <MiscellaneousServices />,
    path: "/admin/services",
  },
  {
    label: "Appointment Slots",
    icon: <EventAvailable />,
    path: "/admin/slots",
  },
  {
    label: "Bookings",
    icon: <ReceiptLong />,
    path: "/admin/bookings",
  },
];

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate("/login", { replace: true });
  };

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Toolbar sx={{ gap: 1.5 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            bgcolor: "primary.main",
            color: "white",
          }}
        >
          <CalendarMonth />
        </Box>

        <Box>
          <Typography fontWeight={700}>
            SmartBook Pro
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Admin Portal
          </Typography>
        </Box>
      </Toolbar>

      <Divider />

      <List sx={{ px: 1.5, py: 2 }}>
        {menuItems.map((item) => {
          const selected =
            item.path === "/admin"
              ? location.pathname === "/admin" ||
                location.pathname === "/admin/"
              : location.pathname.startsWith(item.path);

          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              sx={{
                mb: 0.75,
                borderRadius: 2,
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>

              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />

      <Box sx={{ p: 2 }}>
        <Typography variant="body2" fontWeight={600}>
          {user?.fullName || "Administrator"}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {user?.email || ""}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#f5f7fb",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: "white",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{
              display: { md: "none" },
              mr: 1,
            }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ flexGrow: 1 }}
          >
            Administration
          </Typography>

          <Tooltip title="Account">
            <IconButton
              onClick={(event) =>
                setAnchorEl(event.currentTarget)
              }
            >
              <Avatar sx={{ width: 36, height: 36 }}>
                {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
              </Avatar>
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem disabled>
              <ListItemIcon>
                <Person fontSize="small" />
              </ListItemIcon>

              {user?.fullName || "Administrator"}
            </MenuItem>

            <Divider />

            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>

              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{
          width: { md: drawerWidth },
          flexShrink: { md: 0 },
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid",
              borderColor: "divider",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
  component="main"
  sx={{
    flexGrow: 1,
    p: 4,
    mt: 1,
    backgroundColor: "#f8fafc",
    minHeight: "80vh",
  }}
>
  <Toolbar />
  <Outlet />
</Box>
    </Box>
  );
}

export default AdminLayout;