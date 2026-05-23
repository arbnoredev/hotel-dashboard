/* eslint-disable react/prop-types */
/* eslint-disable react/function-component-definition */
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

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

const StatusBadge = ({ status = "Pending" }) => {
  const normalized = String(status).toLowerCase();

  const map = {
    confirmed: { color: "success", label: "Confirmed" },
    pending: { color: "warning", label: "Pending" },
    cancelled: { color: "error", label: "Cancelled" },
    "checked-in": { color: "info", label: "Checked-in" },
    "checked-out": { color: "dark", label: "Checked-out" },
  };

  const { color, label } = map[normalized] || { color: "secondary", label: status };

  return (
    <MDTypography variant="caption" color={color} fontWeight="medium">
      {label}
    </MDTypography>
  );
};

export default function data() {
  return {
    columns: [
      { Header: "guest", accessor: "guest", align: "left" },
      { Header: "room", accessor: "room", align: "center" },
      { Header: "check-in", accessor: "checkIn", align: "center" },
      { Header: "check-out", accessor: "checkOut", align: "center" },
      { Header: "status", accessor: "status", align: "center" },
    ],

    // ✅ For now: no data (frontend-only). Later we fill this from backend.
    rows: [],
  };
}
