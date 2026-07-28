import { Navigate, Outlet } from "react-router-dom";
import {
  Box,
  CircularProgress,
} from "@mui/material";

import { useAuth } from "../../context/AuthContext";

function ProtectedRoute() {
  const {
    authLoading,
    isAuthenticated,
  } = useAuth();

  if (authLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}

export default ProtectedRoute;