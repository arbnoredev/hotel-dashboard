import API from "./api";

export const getGuests = async ({ q = "", page = 1, perPage = 15 } = {}) => {
  const res = await API.get("/guests", {
    params: { q, page, per_page: perPage },
  });
  return res.data; // laravel paginator object
};

export const getGuest = async (id) => {
  const res = await API.get(`/guests/${id}`);
  return res.data;
};
