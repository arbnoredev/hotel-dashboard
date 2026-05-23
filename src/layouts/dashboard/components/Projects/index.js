import { useMemo, useState } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import PropTypes from "prop-types";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Material Dashboard 2 React examples
import DataTable from "examples/Tables/DataTable";

function statusChip(status) {
  const map = {
    pending: { label: "Pending", color: "warning" },
    confirmed: { label: "Confirmed", color: "success" },
    rejected: { label: "Rejected", color: "error" },
    cancelled: { label: "Cancelled", color: "default" },
  };

  const cfg = map[status] || { label: String(status || "—"), color: "default" };

  return (
    <Chip
      label={cfg.label}
      color={cfg.color}
      size="small"
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
}

function Projects({ latestBookings = [] }) {
  const hasRows = Array.isArray(latestBookings) && latestBookings.length > 0;

  const [menu, setMenu] = useState(null);
  const openMenu = ({ currentTarget }) => setMenu(currentTarget);
  const closeMenu = () => setMenu(null);

  const columns = useMemo(
    () => [
      { Header: "CODE", accessor: "booking_code", width: "18%" },
      { Header: "NAME", accessor: "full_name", width: "22%" },
      { Header: "CHECK-IN", accessor: "check_in", width: "14%" },
      { Header: "CHECK-OUT", accessor: "check_out", width: "14%" },
      { Header: "ROOM", accessor: "room_number", width: "10%" },
      { Header: "STATUS", accessor: "status", width: "22%" },
    ],
    []
  );

  const rows = useMemo(
    () =>
      (latestBookings || []).map((b) => ({
        booking_code: b.booking_code || "—",
        full_name: b.full_name || "—",
        check_in: String(b.check_in || "").slice(0, 10) || "—",
        check_out: String(b.check_out || "").slice(0, 10) || "—",
        room_number: b.room_number ?? "—",
        status: statusChip(b.status),
      })),
    [latestBookings]
  );

  const renderMenu = useMemo(
    () => (
      <Menu
        id="simple-menu"
        anchorEl={menu}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        open={Boolean(menu)}
        onClose={closeMenu}
      >
        <MenuItem onClick={closeMenu}>View all bookings</MenuItem>
        <MenuItem onClick={closeMenu}>Add booking</MenuItem>
      </Menu>
    ),
    [menu]
  );

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            Latest Bookings
          </MDTypography>

          <MDBox display="flex" alignItems="center" lineHeight={0}>
            <Icon
              sx={{
                fontWeight: "bold",
                color: ({ palette: { info } }) => info.main,
                mt: -0.5,
              }}
            >
              event_available
            </Icon>

            <MDTypography variant="button" fontWeight="regular" color="text">
              &nbsp;
              {hasRows ? (
                <>
                  <strong>{rows.length}</strong> booking{rows.length === 1 ? "" : "s"} listed
                </>
              ) : (
                <>No bookings yet</>
              )}
            </MDTypography>
          </MDBox>
        </MDBox>

        <MDBox color="text" px={2}>
          <Icon sx={{ cursor: "pointer", fontWeight: "bold" }} fontSize="small" onClick={openMenu}>
            more_vert
          </Icon>
        </MDBox>

        {renderMenu}
      </MDBox>

      <MDBox>
        {hasRows ? (
          <DataTable
            table={{ columns, rows }}
            showTotalEntries={false}
            isSorted={false}
            noEndBorder
            entriesPerPage={false}
          />
        ) : (
          <MDBox px={3} pb={3} pt={1}>
            <MDBox
              borderRadius="lg"
              sx={({ borders, palette }) => ({
                border: `${borders.borderWidth[1]} solid ${palette.grey[200]}`,
                background: palette.background.default,
              })}
              p={3}
            >
              <MDTypography variant="button" color="text" fontWeight="regular">
                No bookings found.
              </MDTypography>
              <MDTypography variant="caption" color="text" display="block" sx={{ mt: 0.5 }}>
                When you add bookings, they will appear here.
              </MDTypography>
            </MDBox>
          </MDBox>
        )}
      </MDBox>
    </Card>
  );
}

Projects.propTypes = {
  latestBookings: PropTypes.array,
};

export default Projects;
