import api from "./api"; // i njëjti api që përdor për bookings

export const getDashboardOverview = async () => {
  const res = await api.get("/dashboard/overview");
  return res.data;
};

export const getBookingsWeek = async () => {
  const res = await api.get("/dashboard/bookings-week");
  return res.data;
};
export const getRevenueYear = async () => {
  const res = await api.get("/dashboard/revenue-year");
  return res.data;
};
export const getOccupancyYear = async () => {
  const res = await api.get("/dashboard/occupancy-year");
  return res.data;
};
export const getLatestBookings = async () => {
  const res = await api.get("/dashboard/latest-bookings");
  return res.data;
};

export const getRoomStatusOverview = async () => {
  const res = await api.get("/dashboard/room-status");
  return res.data;
};
