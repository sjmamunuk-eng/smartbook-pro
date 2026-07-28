import api from "./axios.js";

export async function getDashboardReport() {
  const response = await api.get("/reports/dashboard");
  return response.data.report;
}