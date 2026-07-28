import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import ServicesPage from "./pages/admin/ServicesPage";
import LoginPage from "./pages/auth/LoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./components/layout/AdminLayout";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import RoleRoute from "./components/routing/RoleRoute";

function PlaceholderPage({ title }) {
  return <h2>{title}</h2>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />

            <Route
  path="services"
  element={<ServicesPage />}
/>

            <Route
              path="slots"
              element={<PlaceholderPage title="Appointment Slot Management" />}
            />

            <Route
              path="bookings"
              element={<PlaceholderPage title="Booking Management" />}
            />
          </Route>
        </Route>
      </Route>

      <Route
        path="/unauthorized"
        element={<h2>You are not authorised to view this page.</h2>}
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;