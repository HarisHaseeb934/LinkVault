import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URI}/api`,
  withCredentials: true,
});

export const getMe = async () => {
  const response = await api.get("/user/getMe");
  return response?.data;
};

export const signIn = async (data) => {
  const response = await api.post("/auth/sign_in", data);
  return response?.data;
};

export const logout = async () => {
  const response = await api.post("auth/logout");
  return response?.data;
};

export const signUp = async (payload) => {
  const response = await api.post("auth/sign_up", payload);
  return response?.data;
};

export const getStats = async () => {
  const response = await api.get("/links/stats");
  return response?.data;
};

export const getLinks = async (params) => {
  const response = await api.get("/links", { params });
  return response?.data;
};

export const postLink = async (payload) => {
  const response = await api.post("/links", payload);
  return response?.data;
};

export const deleteLink = async (id) => {
  const response = await api.delete(`/links/${id}`);
  return response?.data;
};

export const putLink = async (payload) => {
  const response = await api.put(`/links/${payload._id}`, payload);
  return response?.data;
};

export const changePassword = async (payload) => {
  const response = await api.post(`/user/change_password`, payload);
  return response?.data;
};

export const updateProfile = async (payload) => {
  const response = await api.post(`/user/update_profile`, payload);
  return response?.data;
};

export const forgotPasswordEmail = async (email) => {
  const response = await api.post("/auth/forgot_password", email);
  return response?.data;
};

export const otpVerfiy = async (params) => {
  const response = await api.get("/auth/otp_verify", { params });
  return response?.data;
};

export const forgotChangePassword = async (data) => {
  const response = await api.post("/auth/change_password", data);
  return response?.data;
};
