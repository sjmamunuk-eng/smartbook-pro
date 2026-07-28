import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  CalendarMonth,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";

import { useAuth } from "../../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const { login, loginLoading } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Email and password are required.");
      return;
    }

    try {
      const loggedInUser = await login(
        form.email.trim(),
        form.password,
      );

      if (loggedInUser.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/customer", { replace: true });
      }
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        background:
          "linear-gradient(135deg, #eef4ff 0%, #f8f5ff 100%)",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Card
          sx={{
            borderRadius: 4,
            boxShadow: "0 20px 50px rgba(15, 23, 42, 0.12)",
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            <Stack spacing={3}>
              <Stack alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                  }}
                >
                  <CalendarMonth sx={{ fontSize: 34 }} />
                </Box>

                <Typography
                  variant="h4"
                  component="h1"
                  fontWeight={700}
                >
                  SmartBook Pro
                </Typography>

                <Typography
                  color="text.secondary"
                  textAlign="center"
                >
                  Sign in to manage appointments and services.
                </Typography>
              </Stack>

              {error && (
                <Alert severity="error">
                  {error}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
              >
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    required
                    type="email"
                    label="Email address"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    autoFocus
                  />

                  <TextField
                    fullWidth
                    required
                    label="Password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              edge="end"
                              aria-label={
                                showPassword
                                  ? "Hide password"
                                  : "Show password"
                              }
                              onClick={() =>
                                setShowPassword((current) => !current)
                              }
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loginLoading}
                    sx={{ minHeight: 48 }}
                  >
                    {loginLoading
                      ? "Signing in..."
                      : "Sign in"}
                  </Button>
                </Stack>
              </Box>

              <Typography
                variant="body2"
                color="text.secondary"
                textAlign="center"
              >
                Appointment Booking & Service Management System
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

export default LoginPage;