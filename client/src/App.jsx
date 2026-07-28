import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import ReportsPage from "./pages/admin/ReportsPage.jsx";
import UsersPage from "./pages/admin/UsersPage";
import ServicesPage from "./pages/admin/ServicesPage";
import SlotsPage from "./pages/admin/SlotsPage";
import BookingsPage from "./pages/admin/BookingsPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import LoginPage from "./pages/auth/LoginPage";

import AdminLayout from "./components/layout/AdminLayout";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import RoleRoute from "./components/routing/RoleRoute";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <RoleRoute allowedRoles={["ADMIN"]} />
          }
        >
          <Route
            path="/admin"
            element={<AdminLayout />}
          >
            <Route
              index
              element={<AdminDashboard />}
            />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="users"
              element={<UsersPage />}
            />

            <Route
              path="reports"
              element={<ReportsPage />}
            />

            <Route
              path="services"
              element={<ServicesPage />}
            />

            <Route
              path="slots"
              element={<SlotsPage />}
            />

            <Route
              path="bookings"
              element={<BookingsPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route
        path="/unauthorized"
        element={
          <h2>
            You are not authorised to view this page.
          </h2>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;