import api from "./axios";

export const getServices = async () => {
  const { data } = await api.get("/services");
  return data.services || data.data || [];
};

export const createService = async (serviceData) => {
  const { data } = await api.post("/services", serviceData);
  return data;
};

export const updateService = async (id, serviceData) => {
  const { data } = await api.put(`/services/${id}`, serviceData);
  return data;
};

export const deleteService = async (id) => {
  const { data } = await api.delete(`/services/${id}`);
  return data;
};