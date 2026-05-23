/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useEffect, useMemo, useState } from "react";
import api from "services/api";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import MenuItem from "@mui/material/MenuItem";
// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";
import { useSnackbar } from "notistack";

function Tables() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all"); // available/occupied/maintenance
  const [type, setType] = useState("all"); // single/double/suite...
  const { enqueueSnackbar } = useSnackbar();

  // Pagination
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });

  // ===== Price Edit Dialog =====
  const [priceOpen, setPriceOpen] = useState(false);
  const [priceRoom, setPriceRoom] = useState(null);
  const [priceValue, setPriceValue] = useState("");
  const [savingPrice, setSavingPrice] = useState(false);

  const openPriceDialog = (room) => {
    setPriceRoom(room);
    setPriceValue(room?.price_per_night != null ? String(room.price_per_night) : "");
    setPriceOpen(true);
  };

  const closePriceDialog = () => {
    if (savingPrice) return;
    setPriceOpen(false);
    setPriceRoom(null);
    setPriceValue("");
  };

  const saveRoomPrice = async () => {
    if (!priceRoom) return;

    const num = Number(priceValue);

    if (Number.isNaN(num) || num < 0) {
      enqueueSnackbar("Çmimi nuk është valid.", { variant: "warning" });
      return;
    }

    const prevRooms = rooms;

    try {
      setSavingPrice(true);

      // Optimistic UI
      setRooms((prev) =>
        prev.map((r) => (r.id === priceRoom.id ? { ...r, price_per_night: num } : r))
      );

      await api.patch(`/rooms/${priceRoom.id}/price`, { price_per_night: num });

      enqueueSnackbar("Çmimi u ndryshua me sukses!", { variant: "success" });

      closePriceDialog();
      await fetchRooms();
    } catch (err) {
      console.error("Price update failed:", err);
      setRooms(prevRooms);
      await fetchRooms();
      // ❌ mos shfaq toast error këtu – interceptor-i global e bën
    } finally {
      setSavingPrice(false);
    }
  };

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await api.get("/rooms", {
        params: {
          search: search || undefined,
          status: status !== "all" ? status : undefined,
          type: type !== "all" ? type : undefined,
          perPage,
          page,
        },
      });

      setRooms(res.data.data || []);
      setMeta({
        current_page: res.data.current_page ?? 1,
        last_page: res.data.last_page ?? 1,
        total: res.data.total ?? 0,
      });
    } catch (err) {
      // ❌ mos shfaq toast këtu – interceptor-i global e bën
      console.error("Rooms fetch error:", err);
      setRooms([]);
      setMeta({ current_page: 1, last_page: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const updateRoomStatus = async (roomId, newStatus) => {
    // ✅ Siguri: "occupied" nuk ndryshohet manualisht (është computed)
    if (newStatus === "occupied") return;

    const prevRooms = rooms; // backup për rollback (opsionale)

    try {
      // ✅ Optimistic UI
      setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: newStatus } : r)));

      // ✅ token + auth handled by services/api interceptors
      await api.patch(`/rooms/${roomId}/status`, { status: newStatus });

      // ✅ SUCCESS toast
      enqueueSnackbar("Room status u ndryshua me sukses!", { variant: "success" });

      // ✅ Rifresko listën (computed_status korrekt)
      await fetchRooms();
    } catch (err) {
      console.error("Status update failed:", err);

      // ✅ Rollback i shpejtë
      setRooms(prevRooms);

      // (opsionale) rifresko për burimin e së vërtetës
      await fetchRooms();
      // ❌ mos shfaq toast error këtu – interceptor-i global e bën
    }
  };

  // kur ndryshon filter, kthe page=1
  useEffect(() => {
    setPage(1);
  }, [search, status, type]);

  useEffect(() => {
    fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status, type]);

  // DataTable config
  const columns = useMemo(
    () => [
      { Header: "Room #", accessor: "number", align: "left" },
      { Header: "Type", accessor: "type", align: "left" },
      { Header: "Capacity", accessor: "capacity", align: "center" },
      { Header: "Price / Night", accessor: "price", align: "right" },
      { Header: "Status", accessor: "status", align: "center" },
    ],
    []
  );

  const rows = useMemo(
    () =>
      rooms.map((r) => ({
        number: (
          <MDTypography variant="button" fontWeight="medium">
            {r.number}
          </MDTypography>
        ),
        type: (
          <MDTypography variant="button" color="text">
            {r.type}
          </MDTypography>
        ),
        capacity: (
          <MDTypography variant="button" color="text">
            {r.capacity}
          </MDTypography>
        ),
        price: (
          <MDBox display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
            <MDTypography variant="button" fontWeight="medium">
              €{Number(r.price_per_night).toFixed(2)}
            </MDTypography>

            <MDButton
              variant="text"
              color="info"
              size="small"
              onClick={() => openPriceDialog(r)}
              sx={{ minWidth: 0, px: 1 }}
            >
              Edit
            </MDButton>
          </MDBox>
        ),
        status: (() => {
          const computed = r.computed_status || r.status; // occupied / available / maintenance
          const isOccupied = computed === "occupied";

          return (
            <MDInput
              select
              value={isOccupied ? "occupied" : r.status}
              onChange={(e) => updateRoomStatus(r.id, e.target.value)}
              disabled={isOccupied}
              SelectProps={{
                MenuProps: { PaperProps: { sx: { maxHeight: 260 } } },
              }}
              sx={{
                "& .MuiInputBase-root": { height: 36, minWidth: 160 },
                "& .MuiInputBase-input": { py: 0.8, fontSize: 13 },
                ...(isOccupied ? { opacity: 0.9 } : {}),
              }}
            >
              {isOccupied && <MenuItem value="occupied">Occupied (today)</MenuItem>}

              <MenuItem value="available">Available</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
            </MDInput>
          );
        })(),
      })),
    [rooms]
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          {/* Header + Filters */}
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  Rooms
                </MDTypography>
              </MDBox>

              <MDBox p={3} pb={1}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <MDInput
                      fullWidth
                      label="Search (number/type)"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <MDInput
                      select
                      fullWidth
                      label="Status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      SelectProps={{
                        displayEmpty: false,
                        MenuProps: { PaperProps: { sx: { maxHeight: 320 } } },
                      }}
                      sx={{
                        "& .MuiInputBase-root": { height: 44 }, // njëjtë / clean
                        "& .MuiInputBase-input": { py: 1.2 },
                      }}
                    >
                      <MenuItem value="all">All</MenuItem>
                      <MenuItem value="available">Available</MenuItem>
                      <MenuItem value="occupied">Occupied</MenuItem>
                      <MenuItem value="maintenance">Maintenance</MenuItem>
                    </MDInput>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <MDInput
                      select
                      fullWidth
                      label="Type"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      SelectProps={{
                        displayEmpty: false,
                        MenuProps: { PaperProps: { sx: { maxHeight: 320 } } },
                      }}
                      sx={{
                        "& .MuiInputBase-root": { height: 44 },
                        "& .MuiInputBase-input": { py: 1.2 },
                      }}
                    >
                      <MenuItem value="all">All</MenuItem>
                      <MenuItem value="single">Single</MenuItem>
                      <MenuItem value="double">Double</MenuItem>
                      <MenuItem value="suite">Suite</MenuItem>
                      <MenuItem value="triple">Triple</MenuItem>
                      <MenuItem value="family">Family</MenuItem>
                    </MDInput>
                  </Grid>
                </Grid>

                <MDBox mt={2} display="flex" alignItems="center" justifyContent="space-between">
                  <MDTypography variant="button" color="text">
                    {loading ? "Loading..." : `Total: ${meta.total}`}
                  </MDTypography>

                  <MDBox display="flex" gap={1}>
                    <MDButton
                      variant="outlined"
                      color="info"
                      disabled={loading || meta.current_page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </MDButton>
                    <MDButton
                      variant="outlined"
                      color="info"
                      disabled={loading || meta.current_page >= meta.last_page}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </MDButton>
                  </MDBox>
                </MDBox>
              </MDBox>

              {/* Table */}
              <MDBox pt={1}>
                <DataTable
                  table={{ columns, rows }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                />
              </MDBox>

              <MDBox px={3} pb={3}>
                <MDTypography variant="caption" color="text">
                  Page {meta.current_page} / {meta.last_page}
                </MDTypography>
              </MDBox>
              {/* ===== Price Dialog ===== */}
              <Dialog open={priceOpen} onClose={closePriceDialog} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>Update room price</DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 2 }}>
                  <MDTypography variant="button" color="text">
                    Room: <strong>{priceRoom?.number}</strong> ({priceRoom?.type})
                  </MDTypography>

                  <MDBox mt={2}>
                    <MDInput
                      fullWidth
                      label="Price per night (€)"
                      value={priceValue}
                      onChange={(e) => setPriceValue(e.target.value)}
                      type="number"
                      inputProps={{ step: "0.01", min: 0 }}
                    />
                  </MDBox>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                  <MDButton
                    variant="outlined"
                    color="info"
                    onClick={closePriceDialog}
                    disabled={savingPrice}
                  >
                    Cancel
                  </MDButton>
                  <MDButton color="info" onClick={saveRoomPrice} disabled={savingPrice}>
                    {savingPrice ? "Saving..." : "Save"}
                  </MDButton>
                </DialogActions>
              </Dialog>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Tables;
