import api from "./axios";

export const getSlots = async (params = {}) => {
  const { data } = await api.get("/slots", {
    params,
  });

  return {
    slots: Array.isArray(data)
      ? data
      : data.slots || data.data || [],

    pagination:
      data.pagination || null,

    count:
      data.count ||
      data.pagination?.total ||
      0,
  };
};

export const createSlot = async (payload) => {
  const { data } = await api.post(
    "/slots",
    payload
  );

  return data.slot || data.data || data;
};

export const updateSlot = async (
  id,
  payload
) => {
  const { data } = await api.put(
    `/slots/${id}`,
    payload
  );

  return data.slot || data.data || data;
};

export const deleteSlot = async (id) => {
  const { data } = await api.delete(
    `/slots/${id}`
  );

  return data;
};

export const bulkCreateSlots = async (
  payload
) => {
  const { data } = await api.post(
    "/slots/bulk",
    payload
  );

  return {
    slots:
      data.slots ||
      data.createdSlots ||
      data.data ||
      [],

    count:
      data.count ||
      data.slots?.length ||
      data.createdSlots?.length ||
      0,

    message:
      data.message ||
      "Slots created successfully.",
  };
};