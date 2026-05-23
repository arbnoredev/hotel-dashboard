import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import PropTypes from "prop-types";

import TimelineItem from "examples/Timeline/TimelineItem";

function OrdersOverview({ roomStatus }) {
  const rs = roomStatus || {
    totalRooms: 0,
    available: 0,
    occupied: 0,
    cleaning: 0,
    maintenance: 0,
  };

  const hasAnyRooms = Number(rs.totalRooms || 0) > 0;

  return (
    <Card sx={{ height: "100%" }}>
      <MDBox pt={3} px={3}>
        <MDTypography variant="h6" fontWeight="medium">
          Room Status Overview
        </MDTypography>

        <MDBox mt={0} mb={2}>
          <MDTypography variant="button" color="text" fontWeight="regular">
            <MDTypography display="inline" variant="body2" verticalAlign="middle">
              <Icon sx={{ color: ({ palette: { info } }) => info.main }}>hotel</Icon>
            </MDTypography>
            &nbsp;
            <MDTypography variant="button" color="text" fontWeight="medium">
              {rs.totalRooms}
            </MDTypography>{" "}
            total rooms
            {!hasAnyRooms ? " • No room data yet" : ""}
          </MDTypography>
        </MDBox>
      </MDBox>

      <MDBox p={2}>
        <TimelineItem
          color="success"
          icon="check_circle"
          title={`${rs.available} Available`}
          dateTime="Ready for booking"
        />
        <TimelineItem
          color="error"
          icon="meeting_room"
          title={`${rs.occupied} Occupied`}
          dateTime="Currently in use"
        />
        <TimelineItem
          color="warning"
          icon="cleaning_services"
          title={`${rs.cleaning} Cleaning`}
          dateTime="Needs housekeeping"
        />
        <TimelineItem
          color="dark"
          icon="build"
          title={`${rs.maintenance} Maintenance`}
          dateTime="Out of service"
          lastItem
        />
      </MDBox>
    </Card>
  );
}

OrdersOverview.propTypes = {
  roomStatus: PropTypes.shape({
    totalRooms: PropTypes.number,
    available: PropTypes.number,
    occupied: PropTypes.number,
    cleaning: PropTypes.number,
    maintenance: PropTypes.number,
  }),
};

export default OrdersOverview;
