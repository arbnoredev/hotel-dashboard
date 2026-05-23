import { useEffect, useMemo, useState } from "react";

// @mui
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";

// icons
import VisibilityIcon from "@mui/icons-material/Visibility";

// MD2 components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";

// MD2 layout
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// ✅ same table component style as Bookings
import DataTable from "examples/Tables/DataTable";

// services
import { getGuests } from "services/guests";
import { useNavigate } from "react-router-dom";

function formatDate(dateStr) {
  return dateStr || "-";
}

export default function Guests() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [rowsRaw, setRowsRaw] = useState([]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0); // MUI 0-based
  const [perPage, setPerPage] = useState(15);
  const [total, setTotal] = useState(0);

  const [lastPage, setLastPage] = useState(1);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(0);

  const fetchGuests = async () => {
    try {
      setLoading(true);

      const data = await getGuests({ q: search, page: page + 1, perPage });

      setRowsRaw(data?.data || []);
      setTotal(data?.total || 0);

      // ✅ SHTO KËTO (për pagination custom si Bookings)
      setLastPage(data?.last_page || 1);
      setFrom(data?.from || 0);
      setTo(data?.to || 0);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, perPage]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(0);
      fetchGuests();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // ✅ columns like Bookings DataTable
  const columns = useMemo(
    () => [
      { Header: "Guest", accessor: "guest", align: "left" },
      { Header: "Email", accessor: "email", align: "left" },
      { Header: "Phone", accessor: "phone", align: "left" },
      { Header: "Total bookings", accessor: "total", align: "center" },
      { Header: "Last stay", accessor: "lastStay", align: "center" },
      { Header: "Active", accessor: "active", align: "center" },
      { Header: "Actions", accessor: "actions", align: "right" },
    ],
    []
  );

  // ✅ rows mapping
  const rows = useMemo(
    () =>
      rowsRaw.map((g) => {
        const fullName = `${g.first_name ?? ""} ${g.last_name ?? ""}`.trim() || "-";

        return {
          guest: (
            <MDTypography variant="button" fontWeight="medium">
              {fullName}
            </MDTypography>
          ),

          email: (
            <MDTypography
              variant="button"
              color="text"
              sx={{
                maxWidth: 320,
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={g.email || ""}
            >
              {g.email || "-"}
            </MDTypography>
          ),

          phone: (
            <MDTypography variant="button" color="text">
              {g.phone || "-"}
            </MDTypography>
          ),

          total: (
            <MDTypography variant="button" color="text">
              {g.total_bookings ?? 0}
            </MDTypography>
          ),

          lastStay: (
            <MDTypography variant="button" color="text">
              {formatDate(g.last_stay)}
            </MDTypography>
          ),

          active: (
            <Chip
              label={g.active_booking ? "Active" : "No"}
              size="small"
              variant="outlined"
              color={g.active_booking ? "success" : "default"}
            />
          ),

          actions: (
            <Tooltip title="View guest">
              <IconButton onClick={() => navigate(`/guests/${g.id}`)} size="small">
                <VisibilityIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ),
        };
      }),
    [rowsRaw, navigate]
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox pt={6} pb={3}>
        <MDBox
          mb={2}
          display="flex"
          justifyContent="space-between"
          alignItems={{ xs: "stretch", md: "center" }}
          flexDirection={{ xs: "column", md: "row" }}
          gap={2}
        >
          <MDTypography variant="h4">Guests</MDTypography>

          <MDBox width={{ xs: "100%", md: 360 }}>
            <MDInput
              fullWidth
              label="Search (name/email/phone)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </MDBox>
        </MDBox>

        <Card>
          <MDBox p={2} display="flex" alignItems="center" justifyContent="space-between">
            <MDTypography variant="h6">Guests List</MDTypography>
          </MDBox>

          {/* ✅ Same look/spacing as Bookings */}
          <DataTable
            table={{ columns, rows }}
            isSorted={false}
            entriesPerPage={false}
            showTotalEntries={false}
            noEndBorder
          />

          <MDBox
            px={2}
            pb={2}
            pt={1}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
          >
            <MDTypography variant="button" color="text">
              Total: {total}
            </MDTypography>

            <MDBox display="flex" gap={1.5}>
              {/* PREV */}
              <MDBox
                component="button"
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || loading}
                sx={({ palette, borders }) => ({
                  border: `1px solid ${palette.info.main}`, // 🔵 outline blue
                  borderRadius: borders.borderRadius.md,
                  padding: "10px 22px",
                  backgroundColor: "#fff",
                  color: palette.info.main,
                  fontWeight: 600,
                  cursor: page === 0 || loading ? "not-allowed" : "pointer",
                  opacity: page === 0 || loading ? 0.4 : 1,
                })}
              >
                PREV
              </MDBox>

              {/* NEXT */}
              <MDBox
                component="button"
                type="button"
                onClick={() => setPage((p) => Math.min(lastPage - 1, p + 1))}
                disabled={page + 1 >= lastPage || loading}
                sx={({ palette, borders }) => ({
                  border: `1px solid ${palette.info.main}`, // 🔵 outline blue
                  borderRadius: borders.borderRadius.md,
                  padding: "10px 22px",
                  backgroundColor: "#fff",
                  color: palette.info.main,
                  fontWeight: 600,
                  cursor: page + 1 >= lastPage || loading ? "not-allowed" : "pointer",
                  opacity: page + 1 >= lastPage || loading ? 0.4 : 1,
                })}
              >
                NEXT
              </MDBox>
            </MDBox>
          </MDBox>
        </Card>
      </MDBox>

      <Footer />
    </DashboardLayout>
  );
}
