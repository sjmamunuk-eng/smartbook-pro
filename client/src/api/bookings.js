import api from "./axios";

export const getBookings = async (params = {}) => {
  const { data } = await api.get("/bookings", {
    params,
  });

  return {
    bookings: data.bookings || [],
    pagination: data.pagination || null,
    count: data.count || 0,
  };
};

export const getBookingById = async (id) => {
  const { data } = await api.get(
    `/bookings/${id}`
  );

  return data.booking;
};

export const updateBooking = async (
  id,
  payload
) => {
  const { data } = await api.put(
    `/bookings/${id}`,
    payload
  );

  return data.booking;
};

export const cancelBooking = async (id) => {
  const { data } = await api.put(
    `/bookings/cancel/${id}`
  );

  return data.booking;
};

export const getMyBookings = async (
  params = {}
) => {
  const { data } = await api.get(
    "/bookings/my-bookings",
    {
      params,
    }
  );

  return {
    bookings: data.bookings || [],
    pagination: data.pagination || null,
    count: data.count || 0,
  };
};

export const createBooking = async (
  payload
) => {
  const { data } = await api.post(
    "/bookings",
    payload
  );

  return data.booking;
};