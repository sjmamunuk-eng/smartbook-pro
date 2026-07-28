import api from "./axios";

/*
|--------------------------------------------------------------------------
| Get All Users
|--------------------------------------------------------------------------
*/

export const getUsers = async (params = {}) => {
  const { data } = await api.get("/users", {
    params,
  });

  return {
    users: data.users || [],
    pagination: data.pagination || null,
    count: data.count || 0,
  };
};

/*
|--------------------------------------------------------------------------
| Get Single User
|--------------------------------------------------------------------------
*/

export const getUserById = async (id) => {
  const { data } = await api.get(`/users/${id}`);

  return data.user;
};

/*
|--------------------------------------------------------------------------
| Activate / Deactivate User
|--------------------------------------------------------------------------
*/

export const updateUserStatus = async (id, isActive) => {
  const { data } = await api.put(`/users/${id}/status`, {
    isActive,
  });

  return data.user;
};
export const createUser = async (userData) => {
  const response = await api.post(
    "/users",
    userData
  );

  return response.data;
};