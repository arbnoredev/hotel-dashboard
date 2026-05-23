/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

// @mui material components
import Grid from "@mui/material/Grid";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Charts & cards
import ReportsBarChart from "examples/Charts/BarCharts/ReportsBarChart";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

// Dummy chart data (për charts tjera ende)
import reportsLineChartData from "layouts/dashboard/data/reportsLineChartData";

// Dashboard components
import Projects from "layouts/dashboard/components/Projects";
import OrdersOverview from "layouts/dashboard/components/OrdersOverview";

import { useEffect, useState } from "react";
import {
  getDashboardOverview,
  getBookingsWeek,
  getRevenueYear,
  getOccupancyYear,
  getLatestBookings,
  getRoomStatusOverview,
} from "services/dashboard";

function Dashboard() {
  const { sales, tasks } = reportsLineChartData;

  const [cards, setCards] = useState(null);

  const [latestBookings, setLatestBookings] = useState([]);
  const [roomStatus, setRoomStatus] = useState(null);

  const [bookingsWeek, setBookingsWeek] = useState({
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: {
      label: "Bookings",
      data: [0, 0, 0, 0, 0, 0, 0],
    },
  });

  const [revenueYear, setRevenueYear] = useState({
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    datasets: { label: "Revenue", data: Array(12).fill(0) },
  });

  const [occupancyYear, setOccupancyYear] = useState({
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    datasets: { label: "Avg Rooms Occupied", data: Array(12).fill(0) },
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [overviewRes, weekRes, revRes, occRes, latestRes, roomRes] = await Promise.all([
          getDashboardOverview(),
          getBookingsWeek(),
          getRevenueYear(),
          getOccupancyYear(),
          getLatestBookings(),
          getRoomStatusOverview(),
        ]);

        console.log("weekRes:", weekRes);
        console.log("occRes:", occRes);

        setCards(overviewRes.cards);

        setBookingsWeek({
          labels: weekRes.labels,
          datasets: {
            label: "Bookings",
            data: weekRes.data,
          },
        });

        setRevenueYear({
          labels: revRes.labels,
          datasets: {
            label: "Revenue",
            data: revRes.data,
          },
        });

        setOccupancyYear({
          labels: occRes.labels,
          datasets: {
            label: "Avg Rooms Occupied",
            data: occRes.data,
          },
        });
        setLatestBookings(latestRes.data || []);
        setRoomStatus(roomRes);
      } catch (error) {
        console.error("Failed to load dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        {/* ===== STAT CARDS ===== */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="info"
                icon="hotel"
                title="Total Bookings"
                count={cards?.totalBookings ?? 0}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: (cards?.totalBookings ?? 0) > 0 ? "Bookings recorded" : "No bookings yet",
                }}
              />
            </MDBox>
          </Grid>

          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="success"
                icon="person"
                title="Guests Today"
                count={cards?.guestsToday ?? 0}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label:
                    Number(cards?.guestsToday ?? 0) > 0
                      ? "Guests checking in today"
                      : "No check-ins today",
                }}
              />
            </MDBox>
          </Grid>

          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="warning"
                icon="payments"
                title="Revenue Today"
                count={`€${cards?.revenueToday ?? 0}`}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label:
                    Number(cards?.revenueToday ?? 0) > 0
                      ? "Revenue generated today"
                      : "No payments today",
                }}
              />
            </MDBox>
          </Grid>

          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="dark"
                icon="bed"
                title="Available Rooms"
                count={cards?.availableRooms ?? 0}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: `Out of ${cards?.totalRooms ?? 0} rooms`,
                }}
              />
            </MDBox>
          </Grid>
        </Grid>

        {/* ===== CHARTS ===== */}
        <MDBox mt={4.5}>
          <Grid container spacing={3}>
            {/* Bookings This Week */}
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsBarChart
                  color="info"
                  title="Bookings This Week"
                  description="Number of check-ins per day (Mon – Sun)"
                  date="This week"
                  chart={bookingsWeek}
                />
              </MDBox>
            </Grid>

            {/* Revenue This Year (ende dummy) */}
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="success"
                  title="Revenue This Year"
                  description="Monthly revenue (Jan – Dec)"
                  date={`Year ${new Date().getFullYear()}`}
                  chart={revenueYear}
                />
              </MDBox>
            </Grid>

            {/* Occupancy Trend (ende dummy) */}
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="dark"
                  title="Occupancy Trend"
                  description="Average rooms occupied per month"
                  date="This year"
                  chart={occupancyYear}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>

        {/* ===== TABLES ===== */}
        <MDBox>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={8}>
              <Projects latestBookings={latestBookings} />
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <OrdersOverview roomStatus={roomStatus} />
            </Grid>
          </Grid>
        </MDBox>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
