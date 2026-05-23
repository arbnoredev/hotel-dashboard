import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// @mui
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";

// icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";

// MD2 components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Layout
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// ✅ same table component as Bookings
import DataTable from "examples/Tables/DataTable";

// services
import { getGuest } from "services/guests";

function fmtDate(d) {
  return d || "-";
}

function statusColor(status) {
  const s = (status || "").toLowerCase();
  if (s === "confirmed") return "success";
  if (s === "pending") return "warning";
  if (s === "cancelled" || s === "canceled") return "default";
  if (s === "rejected") return "error";
  return "secondary";
}

export default function GuestShow() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [guest, setGuest] = useState(null);

  const fetchGuest = async () => {
    try {
      setLoading(true);
      const data = await getGuest(id);
      setGuest(data);
    } catch (e) {
      console.error("Guest details error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fullName = useMemo(() => {
    if (!guest) return "";
    return `${guest.first_name ?? ""} ${guest.last_name ?? ""}`.trim() || "Guest";
  }, [guest]);

  const bookingColumns = useMemo(
    () => [
      { Header: "Code", accessor: "code", align: "left" },
      { Header: "Room", accessor: "room", align: "center" },
      { Header: "Type", accessor: "type", align: "center" },
      { Header: "Check-in", accessor: "checkin", align: "center" },
      { Header: "Check-out", accessor: "checkout", align: "center" },
      { Header: "Status", accessor: "status", align: "center" },
      { Header: "Actions", accessor: "actions", align: "right" },
    ],
    []
  );

  const bookingRows = useMemo(() => {
    const list = guest?.bookings || [];

    return list.map((b) => {
      const roomLabel = b?.room?.number ? `${b.room.number}` : "—";
      const typeLabel = b?.room?.type || b?.room_type || "—";

      return {
        code: (
          <MDTypography variant="button" fontWeight="medium">
            {b.booking_code || "-"}
          </MDTypography>
        ),
        room: (
          <MDTypography variant="button" color="text">
            {roomLabel}
          </MDTypography>
        ),
        type: (
          <MDTypography variant="button" color="text">
            {typeLabel}
          </MDTypography>
        ),
        checkin: (
          <MDTypography variant="button" color="text">
            {fmtDate(b.check_in)}
          </MDTypography>
        ),
        checkout: (
          <MDTypography variant="button" color="text">
            {fmtDate(b.check_out)}
          </MDTypography>
        ),
        status: (
          <Chip
            label={(b.status || "-").toString()}
            size="small"
            variant="outlined"
            color={statusColor(b.status)}
          />
        ),
        actions: (
          <Tooltip title="View booking">
            <IconButton
              size="small"
              onClick={() => {
                // nëse e ke route booking details p.sh /bookings/:id, vendose këtu
                // navigate(`/bookings/${b.id}`);
                navigate(`/bookings/${b.id}`);
              }}
            >
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ),
      };
    });
  }, [guest, navigate]);

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox pt={6} pb={3}>
        {/* Header */}
        <MDBox mb={2} display="flex" alignItems="center" justifyContent="space-between">
          <MDBox display="flex" alignItems="center" gap={1}>
            <Tooltip title="Back to Guests">
              <IconButton onClick={() => navigate("/guests")} size="small">
                <ArrowBackIcon />
              </IconButton>
            </Tooltip>

            <MDTypography variant="h4">Guest Details</MDTypography>
          </MDBox>

          {loading && <CircularProgress size={22} />}
        </MDBox>

        {/* Guest Card */}
        <Card>
          <MDBox p={2}>
            <MDTypography variant="h5">{fullName}</MDTypography>

            <MDBox mt={0.5}>
              <MDTypography variant="button" color="text">
                {guest?.email || "-"}
              </MDTypography>
            </MDBox>

            <MDBox mt={2} display="flex" flexWrap="wrap" gap={1}>
              <Chip label={`Phone: ${guest?.phone || "-"}`} size="small" variant="outlined" />
              <Chip
                label={`Total bookings: ${guest?.total_bookings ?? (guest?.bookings?.length || 0)}`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`Last stay: ${fmtDate(guest?.last_stay)}`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={guest?.active_booking ? "Active booking: Yes" : "Active booking: No"}
                size="small"
                variant="outlined"
                color={guest?.active_booking ? "success" : "default"}
              />
            </MDBox>

            {guest?.notes ? (
              <MDBox mt={2}>
                <MDTypography variant="button" fontWeight="medium">
                  Notes
                </MDTypography>
                <MDTypography variant="body2" color="text">
                  {guest.notes}
                </MDTypography>
              </MDBox>
            ) : null}
          </MDBox>

          <Divider />

          {/* Booking History */}
          <MDBox p={2}>
            <MDTypography variant="h6" mb={1}>
              Booking History
            </MDTypography>

            <DataTable
              table={{ columns: bookingColumns, rows: bookingRows }}
              isSorted={false}
              entriesPerPage={false}
              showTotalEntries={false}
              noEndBorder
            />

            {!loading && (guest?.bookings || []).length === 0 && (
              <MDBox mt={2}>
                <MDTypography variant="body2" color="text">
                  No bookings yet.
                </MDTypography>
              </MDBox>
            )}
          </MDBox>
        </Card>
      </MDBox>

      <Footer />
    </DashboardLayout>
  );
}
