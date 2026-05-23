/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================
*/

// Material Dashboard 2 React layouts
import Dashboard from "layouts/dashboard";

// @mui icons
import Icon from "@mui/material/Icon";

import SignIn from "layouts/authentication/sign-in";
import SignUp from "layouts/authentication/sign-up";
import Tables from "layouts/tables";
import Bookings from "layouts/bookings";
import Guests from "layouts/guests";
import GuestShow from "layouts/guests/show";
import Settings from "layouts/settings";
import Profile from "layouts/profile";
// ✅ Temporary placeholders (until you create real pages)
// Later you'll replace these with:
// import Bookings from "layouts/bookings";
// import Rooms from "layouts/rooms";
// import Guests from "layouts/guests";
// import Payments from "layouts/payments";
// import Settings from "layouts/settings";
// import Logout from "layouts/authentication/sign-out" (or your own)
const Rooms = Tables;
const Payments = Dashboard;
const Logout = Dashboard;

const routes = [
  {
    type: "route",
    name: "Sign In",
    key: "sign-in",
    route: "/authentication/sign-in",
    component: <SignIn />,
  },
  {
    type: "route",
    name: "Sign In Basic",
    key: "sign-in-basic",
    route: "/authentication/sign-in/basic",
    component: <SignIn />,
  },
  {
    type: "route",
    name: "Sign Up",
    key: "sign-up",
    route: "/authentication/sign-up",
    component: <SignUp />,
  },
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: <Dashboard />,
  },
  {
    type: "collapse",
    name: "Bookings",
    key: "bookings",
    icon: <Icon fontSize="small">event</Icon>,
    route: "/bookings",
    component: <Bookings />,
  },
  {
    type: "collapse",
    name: "Guests",
    key: "guests",
    icon: <Icon fontSize="small">people</Icon>,
    route: "/guests",
    component: <Guests />,
  },
  {
    type: "route",
    name: "Guest Details",
    key: "guest-details",
    route: "/guests/:id",
    component: <GuestShow />,
  },
  {
    type: "collapse",
    name: "Rooms",
    key: "rooms",
    icon: <Icon fontSize="small">hotel</Icon>,
    route: "/rooms",
    component: <Rooms />,
  },
  /*{
    type: "collapse",
    name: "Payments",
    key: "payments",
    icon: <Icon fontSize="small">payments</Icon>,
    route: "/payments",
    component: <Payments />,
  },*/
  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <Icon fontSize="small">settings</Icon>,
    route: "/settings",
    component: <Settings />,
  },
  {
    type: "collapse",
    name: "Profile",
    key: "profile",
    icon: <Icon fontSize="small">person</Icon>,
    route: "/profile",
    component: <Profile />,
  },
  /*{
    type: "collapse",
    name: "Logout",
    key: "logout",
    icon: <Icon fontSize="small">logout</Icon>,
    route: "/logout",
    component: <Logout />,
  },*/
];

export default routes;
