import { useEffect, useState } from "react";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Grid";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDInput from "components/MDInput";

import DataTable from "examples/Tables/DataTable";

import { getBookings, confirmBooking, rejectBooking } from "services/bookings";

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [rows, setRows] = useState([]);
  const [pageMeta, setPageMeta] = useState({ page: 1, perPage: 10 });

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const token =
        sessionStorage.getItem("token") ||
        sessionStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("access_token");

      if (!token) return;

      const res = await getBookings({
        status: status || undefined,
        search: search || undefined,
        perPage: pageMeta.perPage,
        page: pageMeta.page,
      });

      setRows(res.data || []);
      // res.meta/res.links i ruajmë më vonë kur ta bëjmë pagination UI
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, pageMeta.page, pageMeta.perPage]);

  const onConfirm = async (id) => {
    await confirmBooking(id);
    fetchBookings();
  };

  const onReject = async (id) => {
    await rejectBooking(id);
    fetchBookings();
  };

  const columns = [
    { Header: "Code", accessor: "booking_code", width: "15%" },
    { Header: "Guest", accessor: "full_name", width: "18%" },
    { Header: "Email", accessor: "email", width: "18%" },
    { Header: "Room Type", accessor: "room_type", width: "10%" },
    { Header: "Check-in", accessor: "check_in", width: "12%" },
    { Header: "Check-out", accessor: "check_out", width: "12%" },
    { Header: "Status", accessor: "status", width: "10%" },
    { Header: "Actions", accessor: "actions", width: "15%" },
  ];

  const tableRows = rows.map((b) => ({
    booking_code: b.booking_code,
    full_name: b.full_name,
    email: b.email,
    room_type: b.room_type,
    check_in: String(b.check_in).slice(0, 10),
    check_out: String(b.check_out).slice(0, 10),
    status: b.status,
    actions: (
      <MDBox display="flex" gap={1}>
        <MDButton
          variant="gradient"
          color="success"
          size="small"
          disabled={b.status !== "pending"}
          onClick={() => onConfirm(b.id)}
        >
          Confirm
        </MDButton>
        <MDButton
          variant="outlined"
          color="error"
          size="small"
          disabled={b.status !== "pending"}
          onClick={() => onReject(b.id)}
        >
          Reject
        </MDButton>
      </MDBox>
    ),
  }));

  return (
    <MDBox pt={3} pb={3}>
      <MDBox mb={2}>
        <MDTypography variant="h4" fontWeight="medium">
          Bookings
        </MDTypography>
      </MDBox>

      <Card>
        <MDBox p={3}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <MDInput
                fullWidth
                label="Search (code/name/email)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") fetchBookings();
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <MDInput
                select
                fullWidth
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="confirmed">Confirmed</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </MDInput>
            </Grid>

            <Grid item xs={12} md={4} display="flex" justifyContent="flex-end">
              <MDButton
                variant="gradient"
                color="info"
                onClick={fetchBookings}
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
      </Card>
    </MDBox>
  );
}
