import api from "./api";

const getApiErrorMessage = (err, fallback = "Request failed.") => {
  return (
    err?.response?.data?.errors?.availability?.[0] ||
    err?.response?.data?.errors?.guests?.[0] ||
    err?.response?.data?.errors?.message?.[0] ||
    err?.response?.data?.message ||
    fallback
  );
};

export const getBookings = async (params = {}) => {
  const res = await api.get("/bookings", { params });
  return res.data;
};

export const confirmBooking = async (id) => {
  try {
    const res = await api.patch(`/bookings/${id}/confirm`);
    return res.data;
  } catch (err) {
    err.userMessage = getApiErrorMessage(err, "Failed to confirm booking.");
    throw err;
  }
};

export const rejectBooking = async (id) => {
  try {
    const res = await api.patch(`/bookings/${id}/reject`);
    return res.data;
  } catch (err) {
    err.userMessage = getApiErrorMessage(err, "Failed to reject booking.");
    throw err;
  }
};

export const cancelBooking = async (id) => {
  try {
    const res = await api.patch(`/bookings/${id}/cancel`);
    return res.data;
  } catch (err) {
    err.userMessage = getApiErrorMessage(err, "Failed to cancel booking.");
    throw err;
  }
};

export const createManualBooking = async (payload) => {
  try {
    const { data } = await api.post("/bookings/manual", payload);
    return data;
  } catch (err) {
    err.userMessage = getApiErrorMessage(err, "Failed to add booking.");
    throw err;
  }
};
