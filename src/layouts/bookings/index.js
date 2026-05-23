import { useEffect, useMemo, useState } from "react";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDInput from "components/MDInput";

import { useSnackbar } from "notistack";
import { useRealtime, resetNewBookings } from "context/realtime";

import DataTable from "examples/Tables/DataTable";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import {
  getBookings,
  confirmBooking,
  rejectBooking,
  cancelBooking,
  createManualBooking,
} from "../../services/bookings";

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const { enqueueSnackbar } = useSnackbar();
  const { state: rtState, dispatch: rtDispatch } = useRealtime();

  const fieldSx = {
    "& .MuiInputBase-root": { height: 44 },
    "& .MuiInputBase-input": {
      height: "44px",
      boxSizing: "border-box",
      paddingTop: "10px",
      paddingBottom: "10px",
    },
  };

  const selectSx = {
    "& .MuiInputBase-root": { height: 44 },
    "& .MuiSelect-select": {
      display: "flex",
      alignItems: "center",
      paddingTop: "10px",
      paddingBottom: "10px",
    },
  };

  // ===== Confirm / Reject / Cancel dialog =====
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // "confirm" | "reject" | "cancel"
  const [selectedBooking, setSelectedBooking] = useState(null);

  // ✅ backend error message in dialog
  const [actionError, setActionError] = useState("");

  const openConfirmDialog = (action, booking) => {
    setLoading(false);
    setActionError("");
    setConfirmAction(action);
    setSelectedBooking(booking);
    setConfirmOpen(true);
  };

  const closeConfirmDialog = () => {
    setConfirmOpen(false);
    setConfirmAction(null);
    setSelectedBooking(null);
    setActionError("");
  };

  // ===== Details dialog =====
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsBooking, setDetailsBooking] = useState(null);

  const openDetailsDialog = (booking) => {
    setDetailsBooking(booking);
    setDetailsOpen(true);
  };

  const closeDetailsDialog = () => {
    setDetailsOpen(false);
    setDetailsBooking(null);
  };

  const executeAction = async () => {
    if (!selectedBooking || !confirmAction) return;

    try {
      setLoading(true);
      setActionError("");

      if (confirmAction === "confirm") {
        console.log("Before confirmBooking", selectedBooking?.id);
        const res = await confirmBooking(selectedBooking.id);
        console.log("After confirmBooking", res);

        enqueueSnackbar("Booking u konfirmua me sukses!", { variant: "success" });
      } else if (confirmAction === "reject") {
        console.log("Before rejectBooking", selectedBooking?.id);
        const res = await rejectBooking(selectedBooking.id);
        console.log("After rejectBooking", res);

        enqueueSnackbar("Booking u refuzua me sukses!", { variant: "success" });
      } else if (confirmAction === "cancel") {
        console.log("Before cancelBooking", selectedBooking?.id);
        const res = await cancelBooking(selectedBooking.id);
        console.log("After cancelBooking", res);

        enqueueSnackbar("Booking u anulua me sukses!", { variant: "success" });
      }

      console.log("Before fetchBookings");
      await fetchBookings();
      console.log("After fetchBookings");

      closeConfirmDialog();
    } catch (err) {
      console.log("EXECUTE ACTION ERROR:", err);
      console.log("ERROR STATUS:", err?.response?.status);
      console.log("ERROR DATA:", err?.response?.data);

      const statusCode = err?.response?.status;
      const msg = err?.userMessage || "Action failed.";

      if (statusCode === 422) {
        setActionError(msg);
        return;
      }

      setActionError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ===== Manual Add Booking dialog =====
  const [addOpen, setAddOpen] = useState(false);
  const [addErrors, setAddErrors] = useState({});
  const [addTouched, setAddTouched] = useState({});
  const [addSubmitAttempted, setAddSubmitAttempted] = useState(false);

  const [addForm, setAddForm] = useState({
    check_in: "",
    check_out: "",
    adults: 2,
    children: 0,
    room_type: "",
    full_name: "",
    email: "",
    phone: "",
    special_requests: "",
    status: "",
  });

  const openAddDialog = () => {
    setAddTouched({});
    setAddSubmitAttempted(false);

    setAddErrors({});
    setAddForm({
      check_in: "",
      check_out: "",
      adults: 1,
      children: 0,
      room_type: "",
      full_name: "",
      email: "",
      phone: "",
      special_requests: "",
      status: "",
    });
    setAddOpen(true);
  };

  const closeAddDialog = () => {
    setAddOpen(false);
    setAddErrors({});
  };

  const getAddErrors = (form) => {
    const e = {};

    if (!form.full_name.trim()) e.full_name = "Full name is required";
    else if (form.full_name.trim().length < 3)
      e.full_name = "Full name must be at least 3 characters";

    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!form.phone.startsWith("+")) e.phone = "Phone number must start with +";
    else if (form.phone.replace(/\D/g, "").length < 8) e.phone = "Phone number is too short";

    if (!form.email.trim()) e.email = "Email is required";
    if (!form.room_type) e.room_type = "Room type is required";
    if (!form.status) e.status = "Status is required";
    if (!form.check_in) e.check_in = "Check-in date is required";
    if (!form.check_out) e.check_out = "Check-out date is required";

    const adults = Number(form.adults || 0);
    const children = Number(form.children || 0);

    if (!Number.isFinite(adults) || adults < 1) e.adults = "Adults must be at least 1";
    if (!Number.isFinite(children) || children < 0) e.children = "Children must be 0 or more";

    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Email format is invalid";

    if (form.check_in && form.check_out) {
      const inD = new Date(form.check_in);
      const outD = new Date(form.check_out);
      if (outD <= inD) e.check_out = "Check-out must be after Check-in";
    }

    if (form.room_type) {
      const maxGuests = form.room_type === "triple" ? 3 : 2;
      if (adults + children > maxGuests) {
        e.form = `Selected room type cannot accommodate ${
          adults + children
        } guests. Max is ${maxGuests}.`;
      }
    }

    return e;
  };

  const setAddField = (key, value) => {
    setAddForm((prev) => {
      const next = { ...prev, [key]: value };

      setAddTouched((t) => ({ ...t, [key]: true }));

      const allErrors = getAddErrors(next);

      const filtered = {};
      Object.keys(allErrors).forEach((k) => {
        if (k === "form") {
          filtered.form = allErrors.form;
          return;
        }
        if (addSubmitAttempted || addTouched?.[k] || k === key) {
          filtered[k] = allErrors[k];
        }
      });

      setAddErrors(filtered);
      return next;
    });
  };

  const validateAdd = () => {
    const e = getAddErrors(addForm);
    setAddErrors(e);
    return Object.keys(e).length === 0;
  };

  const submitAdd = async () => {
    setAddSubmitAttempted(true);
    setAddTouched({
      full_name: true,
      phone: true,
      email: true,
      adults: true,
      children: true,
      room_type: true,
      status: true,
      check_in: true,
      check_out: true,
      special_requests: true,
    });

    if (!validateAdd()) return;

    try {
      setLoading(true);

      await createManualBooking({
        check_in: addForm.check_in,
        check_out: addForm.check_out,
        adults: Number(addForm.adults),
        children: Number(addForm.children),
        room_type: addForm.room_type,
        full_name: addForm.full_name.trim(),
        email: addForm.email.trim() || null,
        phone: addForm.phone.trim() || null,
        special_requests: addForm.special_requests.trim() || null,
        status: addForm.status,
      });

      enqueueSnackbar("Booking u krijua me sukses!", { variant: "success" });

      closeAddDialog();
      setPageMeta((p) => ({ ...p, page: 1 }));
      await fetchBookings();
    } catch (err) {
      const msg = err?.userMessage || "Action failed.";
      setAddErrors((p) => ({ ...p, form: msg }));
    } finally {
      setLoading(false);
    }
  };

  const adultsN = Number(addForm.adults || 0);
  const childrenN = Number(addForm.children || 0);
  const maxGuests = addForm.room_type === "triple" ? 3 : addForm.room_type ? 2 : 0;

  const canSaveAdd =
    addForm.full_name.trim() &&
    addForm.phone.trim() &&
    addForm.email.trim() &&
    addForm.room_type &&
    addForm.status &&
    addForm.check_in &&
    addForm.check_out &&
    adultsN >= 1 &&
    childrenN >= 0 &&
    adultsN + childrenN <= maxGuests;

  // ===== Table data =====
  const [meta, setMeta] = useState(null);
  const [rows, setRows] = useState([]);
  const [pageMeta, setPageMeta] = useState({ page: 1, perPage: 10 });

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await getBookings({
        status: status || undefined,
        search: search || undefined,
        perPage: pageMeta.perPage,
        page: pageMeta.page,
      });

      setRows(res.data || []);
      setMeta({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (e) {
      // interceptor handles errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search, pageMeta.page, pageMeta.perPage]);

  // ✅ Live refresh when a new booking arrives (no page refresh needed)
  useEffect(() => {
    const onNewBooking = () => {
      // keep pagination but refresh data
      fetchBookings();
    };

    window.addEventListener("gb:new-booking", onNewBooking);
    return () => window.removeEventListener("gb:new-booking", onNewBooking);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search, pageMeta.page, pageMeta.perPage]);

  // ✅ Reset realtime badge only once when entering Bookings page
  useEffect(() => {
    resetNewBookings(rtDispatch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Live refresh when realtime detects new bookings
  useEffect(() => {
    if (!rtState?.newBookingsCount) return;

    fetchBookings();

    // opsionale: nëse do ta heqësh badge-in sapo t’i shfaqen
    // resetNewBookings(rtDispatch);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rtState?.newBookingsCount]);

  const statusChip = (s) => {
    const map = {
      pending: { label: "Pending", color: "warning" },
      confirmed: { label: "Confirmed", color: "success" },
      rejected: { label: "Rejected", color: "error" },
      cancelled: { label: "Cancelled", color: "default" },
    };

    const cfg = map[s] || { label: String(s || "—"), color: "default" };

    return (
      <Chip
        label={cfg.label}
        color={cfg.color}
        size="small"
        variant="outlined"
        sx={{ fontWeight: 600 }}
      />
    );
  };

  const columns = useMemo(
    () => [
      { Header: "CODE", accessor: "booking_code", width: "12%" },
      { Header: "NAME", accessor: "full_name", width: "14%" },
      { Header: "EMAIL", accessor: "email", width: "18%" },
      { Header: "TYPE", accessor: "room_type", width: "10%" },
      { Header: "CHECK-IN", accessor: "check_in", width: "10%" },
      { Header: "CHECK-OUT", accessor: "check_out", width: "10%" },
      { Header: "ROOM #", accessor: "room_number", width: "8%" },
      { Header: "STATUS", accessor: "status", width: "10%" },
      { Header: "ACTIONS", accessor: "actions", width: "18%" },
    ],
    []
  );

  const tableRows = rows.map((b) => ({
    booking_code: (
      <MDTypography
        variant="button"
        fontWeight="medium"
        sx={{ cursor: "pointer", textDecoration: "underline" }}
        onClick={() => openDetailsDialog(b)}
      >
        {b.booking_code}
      </MDTypography>
    ),
    full_name: b.full_name,
    email: b.email || "—",
    room_type: b.room_type ? b.room_type.charAt(0).toUpperCase() + b.room_type.slice(1) : "—",
    check_in: String(b.check_in).slice(0, 10),
    check_out: String(b.check_out).slice(0, 10),
    room_number: b?.room?.number || "—",
    status: statusChip(b.status),

    actions:
      b.status === "pending" ? (
        <MDBox display="flex" gap={1} flexWrap="wrap" alignItems="center">
          <IconButton size="small" onClick={() => openDetailsDialog(b)}>
            <Icon fontSize="small">visibility</Icon>
          </IconButton>

          <MDButton
            variant="gradient"
            color="success"
            size="small"
            onClick={(e) => {
              e.currentTarget.blur();
              openConfirmDialog("confirm", b);
            }}
          >
            Confirm
          </MDButton>

          <MDButton
            variant="outlined"
            color="error"
            size="small"
            onClick={(e) => {
              e.currentTarget.blur();
              openConfirmDialog("reject", b);
            }}
          >
            Reject
          </MDButton>
        </MDBox>
      ) : b.status === "confirmed" ? (
        <MDBox display="flex" gap={1} flexWrap="wrap" alignItems="center">
          <IconButton size="small" onClick={() => openDetailsDialog(b)}>
            <Icon fontSize="small">visibility</Icon>
          </IconButton>

          <MDButton
            variant="outlined"
            color="warning"
            size="small"
            onClick={(e) => {
              e.currentTarget.blur();
              openConfirmDialog("cancel", b);
            }}
          >
            Cancel
          </MDButton>
        </MDBox>
      ) : (
        <IconButton size="small" onClick={() => openDetailsDialog(b)}>
          <Icon fontSize="small">visibility</Icon>
        </IconButton>
      ),
  }));

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox pt={3} pb={3}>
        <MDBox mb={2} display="flex" alignItems="center" justifyContent="space-between">
          <MDTypography variant="h4" fontWeight="medium">
            Bookings
          </MDTypography>

          <MDButton
            variant="gradient"
            color="info"
            onClick={openAddDialog}
            startIcon={<Icon>add</Icon>}
          >
            Add Booking
          </MDButton>
        </MDBox>

        <Card>
          <MDBox p={3}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <MDInput
                  fullWidth
                  label="Search (code/name/email)"
                  inputProps={{ name: "bookingSearch", autoComplete: "new-password" }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setPageMeta((p) => ({ ...p, page: 1 }));
                      fetchBookings();
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <MDInput
                  select
                  fullWidth
                  label="Status"
                  value={status}
                  InputLabelProps={{ shrink: true }}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPageMeta((p) => ({ ...p, page: 1 }));
                  }}
                  SelectProps={{
                    displayEmpty: true,
                    MenuProps: { disableScrollLock: true },
                  }}
                  sx={{
                    "& .MuiInputBase-root": { height: 44 },
                    "& .MuiSelect-select": {
                      display: "flex",
                      alignItems: "center",
                      paddingTop: "10px",
                      paddingBottom: "10px",
                    },
                  }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="confirmed">Confirmed</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </MDInput>
              </Grid>

              <Grid item xs={12} md={4} display="flex" justifyContent="flex-end" gap={1}>
                <MDButton
                  variant="outlined"
                  color="dark"
                  onClick={() => {
                    setSearch("");
                    setStatus("");
                    setPageMeta((p) => ({ ...p, page: 1 }));
                  }}
                  disabled={loading}
                >
                  Reset
                </MDButton>

                <MDButton
                  variant="gradient"
                  color="info"
                  onClick={() => {
                    setPageMeta((p) => ({ ...p, page: 1 }));
                    fetchBookings();
                  }}
                  startIcon={<Icon>refresh</Icon>}
                  disabled={loading}
                >
                  Refresh
                </MDButton>
              </Grid>
            </Grid>
          </MDBox>

          <MDBox>
            <DataTable
              table={{ columns, rows: tableRows }}
              isSorted={false}
              entriesPerPage={false}
              showTotalEntries={false}
              noEndBorder
            />
          </MDBox>

          <MDBox
            mt={4}
            mb={3}
            px={3}
            pb={3}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <MDTypography variant="button" color="text">
              Total: {meta?.total ?? 0}
            </MDTypography>

            <MDBox display="flex" gap={1}>
              <MDButton
                variant="outlined"
                color="info"
                disabled={!meta || meta.current_page <= 1 || loading}
                onClick={() =>
                  setPageMeta((p) => ({
                    ...p,
                    page: Math.max(1, (meta?.current_page || p.page) - 1),
                  }))
                }
              >
                Prev
              </MDButton>

              <MDButton
                variant="outlined"
                color="info"
                disabled={!meta || meta.current_page >= meta.last_page || loading}
                onClick={() =>
                  setPageMeta((p) => ({
                    ...p,
                    page: Math.min(
                      meta?.last_page || p.page + 1,
                      (meta?.current_page || p.page) + 1
                    ),
                  }))
                }
              >
                Next
              </MDButton>
            </MDBox>
          </MDBox>
        </Card>
      </MDBox>

      {/* ===== Confirm/Reject/Cancel Dialog ===== */}
      <Dialog open={confirmOpen} onClose={closeConfirmDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          {confirmAction === "cancel"
            ? "Cancel reservation?"
            : confirmAction === "reject"
            ? "Reject reservation?"
            : "Confirm reservation?"}
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 2 }}>
          {actionError && (
            <MDBox mb={2}>
              <MDTypography variant="button" color="error">
                {actionError}
              </MDTypography>
            </MDBox>
          )}

          <MDTypography variant="body2" color="text">
            Are you sure you want to <strong>{confirmAction}</strong> this booking?
          </MDTypography>

          <MDBox mt={2}>
            <MDTypography variant="button" fontWeight="medium">
              {selectedBooking?.booking_code || "—"}
            </MDTypography>

            <MDTypography variant="caption" display="block" sx={{ opacity: 0.8 }}>
              {selectedBooking?.full_name} • {selectedBooking?.email}
            </MDTypography>

            <MDTypography variant="caption" display="block" sx={{ opacity: 0.8 }}>
              {String(selectedBooking?.check_in || "").slice(0, 10)} →{" "}
              {String(selectedBooking?.check_out || "").slice(0, 10)}
            </MDTypography>
          </MDBox>

          {confirmAction === "cancel" && (
            <MDBox mt={2}>
              <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                This will mark the booking as <strong>cancelled</strong> and free the assigned room.
              </MDTypography>
            </MDBox>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <MDButton variant="outlined" color="dark" onClick={closeConfirmDialog} disabled={loading}>
            No
          </MDButton>

          <MDButton
            variant="gradient"
            color={
              confirmAction === "cancel"
                ? "warning"
                : confirmAction === "reject"
                ? "error"
                : "success"
            }
            onClick={executeAction}
            disabled={loading}
          >
            Yes, {confirmAction}
          </MDButton>
        </DialogActions>
      </Dialog>

      {/* ===== Add Booking (Manual) Dialog ===== */}
      <Dialog open={addOpen} onClose={closeAddDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pb: 1 }}>Add Booking (Manual)</DialogTitle>
        <Divider />

        <DialogContent sx={{ pt: 2 }}>
          {addErrors?.form && (
            <MDBox mb={2}>
              <MDTypography variant="button" color="error">
                {addErrors.form}
              </MDTypography>
            </MDBox>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <MDInput
                fullWidth
                label="Full name"
                placeholder="Enter full name"
                value={addForm.full_name}
                onChange={(e) => {
                  let value = e.target.value;
                  value = value.replace(/[^a-zA-Z\s]/g, "");
                  setAddField("full_name", value);
                }}
                error={Boolean(addErrors.full_name)}
                helperText={addErrors.full_name || " "}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MDInput
                fullWidth
                label="Phone"
                placeholder="+38344000000"
                value={addForm.phone}
                onChange={(e) => {
                  let value = e.target.value;
                  value = value.replace(/[^0-9+]/g, "");
                  if (value.indexOf("+") > 0) value = value.replace(/\+/g, "");
                  setAddField("phone", value);
                }}
                error={Boolean(addErrors.phone)}
                helperText={addErrors.phone || " "}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MDInput
                fullWidth
                label="Email"
                placeholder="name@example.com"
                value={addForm.email}
                onChange={(e) => setAddField("email", e.target.value)}
                error={Boolean(addErrors.email)}
                helperText={addErrors.email || " "}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <MDInput
                fullWidth
                label="Adults"
                type="number"
                value={addForm.adults}
                onChange={(e) => setAddField("adults", e.target.value)}
                error={Boolean(addErrors.adults)}
                helperText={addErrors.adults || " "}
                inputProps={{ min: 1, max: 10 }}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <MDInput
                fullWidth
                label="Children"
                type="number"
                value={addForm.children}
                onChange={(e) => setAddField("children", e.target.value)}
                error={Boolean(addErrors.children)}
                helperText={addErrors.children || " "}
                inputProps={{ min: 0, max: 10 }}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MDInput
                select
                fullWidth
                label="Room type"
                value={addForm.room_type}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setAddField("room_type", e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  MenuProps: { disableScrollLock: true },
                  renderValue: (selected) => {
                    if (!selected)
                      return <span style={{ color: "#9e9e9e" }}>Select room type</span>;
                    return selected.charAt(0).toUpperCase() + selected.slice(1);
                  },
                }}
                sx={selectSx}
                error={Boolean(addErrors.room_type)}
                helperText={addErrors.room_type || " "}
              >
                <MenuItem value="" disabled>
                  Select room type
                </MenuItem>
                <MenuItem value="double">Double</MenuItem>
                <MenuItem value="twin">Twin</MenuItem>
                <MenuItem value="triple">Triple</MenuItem>
              </MDInput>
            </Grid>

            <Grid item xs={12} md={4}>
              <MDInput
                fullWidth
                label="Check-in"
                type="date"
                value={addForm.check_in}
                onChange={(e) => setAddField("check_in", e.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(addErrors.check_in)}
                helperText={addErrors.check_in || " "}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MDInput
                fullWidth
                label="Check-out"
                type="date"
                value={addForm.check_out}
                onChange={(e) => setAddField("check_out", e.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(addErrors.check_out)}
                helperText={addErrors.check_out || " "}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MDInput
                select
                fullWidth
                label="Status"
                value={addForm.status}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setAddField("status", e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  MenuProps: { disableScrollLock: true },
                  renderValue: (selected) => {
                    if (!selected) return <span style={{ color: "#9e9e9e" }}>Select status</span>;
                    return selected === "confirmed" ? "Confirmed (assign room)" : "Pending";
                  },
                }}
                sx={selectSx}
                error={Boolean(addErrors.status)}
                helperText={addErrors.status || " "}
              >
                <MenuItem value="" disabled>
                  Select status
                </MenuItem>
                <MenuItem value="confirmed">Confirmed (assign room)</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
              </MDInput>
            </Grid>

            <Grid item xs={12} md={8}>
              <MDInput
                fullWidth
                label="Special requests (optional)"
                value={addForm.special_requests}
                onChange={(e) => setAddField("special_requests", e.target.value)}
                multiline
                rows={2}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <MDButton variant="outlined" color="dark" onClick={closeAddDialog} disabled={loading}>
            Cancel
          </MDButton>

          <MDButton
            variant="gradient"
            color="info"
            onClick={submitAdd}
            disabled={loading || !canSaveAdd}
          >
            Save Booking
          </MDButton>
        </DialogActions>
      </Dialog>

      {/* ===== Booking Details Dialog ===== */}
      <Dialog open={detailsOpen} onClose={closeDetailsDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ pb: 1.5, pt: 2.5 }}>
          <MDTypography variant="h5" fontWeight="bold">
            Booking Details
          </MDTypography>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ p: 3 }}>
          {!detailsBooking ? null : (
            <MDBox>
              {/* Header */}
              <MDBox
                display="flex"
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                flexDirection={{ xs: "column", sm: "row" }}
                gap={1.5}
                mb={3}
              >
                <MDBox>
                  <MDTypography variant="h4" fontWeight="bold">
                    {detailsBooking.booking_code}
                  </MDTypography>
                  <MDTypography variant="body2" color="text" sx={{ opacity: 0.8, mt: 0.5 }}>
                    {detailsBooking.full_name} • {detailsBooking.email || "—"}
                  </MDTypography>
                </MDBox>

                <Chip
                  label={detailsBooking.status || "—"}
                  color={
                    detailsBooking.status === "confirmed"
                      ? "success"
                      : detailsBooking.status === "pending"
                      ? "warning"
                      : detailsBooking.status === "cancelled"
                      ? "error"
                      : detailsBooking.status === "rejected"
                      ? "secondary"
                      : "default"
                  }
                  sx={{
                    fontWeight: 700,
                    textTransform: "capitalize",
                    px: 1,
                  }}
                />
              </MDBox>

              {/* Reservation info */}
              <MDBox
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  p: 2.5,
                  mb: 2.5,
                  backgroundColor: "#fafafa",
                }}
              >
                <MDTypography
                  variant="button"
                  fontWeight="bold"
                  textTransform="uppercase"
                  color="text"
                  sx={{ letterSpacing: 0.4 }}
                >
                  Reservation Info
                </MDTypography>

                <MDBox
                  mt={2}
                  display="grid"
                  gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
                  gap={2.5}
                >
                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Room Type
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      {detailsBooking.room_type || "—"}
                    </MDTypography>
                  </MDBox>

                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Room #
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      {detailsBooking?.room?.number || "—"}
                    </MDTypography>
                  </MDBox>

                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Check-in
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      {String(detailsBooking.check_in || "").slice(0, 10) || "—"}
                    </MDTypography>
                  </MDBox>

                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Check-out
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      {String(detailsBooking.check_out || "").slice(0, 10) || "—"}
                    </MDTypography>
                  </MDBox>

                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Guests
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      Adults: {detailsBooking.adults ?? "—"} • Children:{" "}
                      {detailsBooking.children ?? 0}
                    </MDTypography>
                  </MDBox>

                  <MDBox>
                    <MDTypography variant="caption" color="text" sx={{ opacity: 0.75 }}>
                      Phone
                    </MDTypography>
                    <MDTypography variant="h6" fontWeight="medium" sx={{ mt: 0.4 }}>
                      {detailsBooking.phone || "—"}
                    </MDTypography>
                  </MDBox>
                </MDBox>
              </MDBox>

              {/* Special requests */}
              <MDBox
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  p: 2.5,
                  mb: 2.5,
                  backgroundColor: "#fff",
                }}
              >
                <MDTypography
                  variant="button"
                  fontWeight="bold"
                  textTransform="uppercase"
                  color="text"
                  sx={{ letterSpacing: 0.4 }}
                >
                  Special Requests
                </MDTypography>

                <MDTypography
                  variant="body2"
                  sx={{
                    mt: 1.2,
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.7,
                    color: "#344767",
                  }}
                >
                  {detailsBooking.special_requests?.trim()
                    ? detailsBooking.special_requests
                    : "No special requests"}
                </MDTypography>
              </MDBox>

              {/* Tech info */}
              {(detailsBooking.ip_address || detailsBooking.user_agent) && (
                <MDBox
                  sx={{
                    border: "1px dashed #d6d6d6",
                    borderRadius: "12px",
                    p: 2.5,
                    backgroundColor: "#fcfcfc",
                  }}
                >
                  <MDTypography
                    variant="button"
                    fontWeight="bold"
                    textTransform="uppercase"
                    color="text"
                    sx={{ letterSpacing: 0.4 }}
                  >
                    Technical Info
                  </MDTypography>

                  <MDBox mt={1.2}>
                    <MDTypography variant="body2" sx={{ lineHeight: 1.8 }}>
                      <strong>IP:</strong> {detailsBooking.ip_address || "—"}
                    </MDTypography>

                    <MDTypography
                      variant="body2"
                      sx={{
                        mt: 0.8,
                        lineHeight: 1.8,
                        wordBreak: "break-word",
                      }}
                    >
                      <strong>UA:</strong> {detailsBooking.user_agent || "—"}
                    </MDTypography>
                  </MDBox>
                </MDBox>
              )}
            </MDBox>
          )}
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2.5 }}>
          <MDButton variant="outlined" color="dark" onClick={closeDetailsDialog}>
            Close
          </MDButton>
        </DialogActions>
      </Dialog>

      <Footer />
    </DashboardLayout>
  );
}
