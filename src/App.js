/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useState, useEffect, useMemo, useRef } from "react";

// ✅ Notifications (toast)
import { SnackbarProvider, useSnackbar } from "notistack";

// react-router components
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// @mui material components
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";

// Material Dashboard 2 React example components
import Sidenav from "examples/Sidenav";
import Configurator from "examples/Configurator";

// Material Dashboard 2 React themes
import theme from "assets/theme";
import themeRTL from "assets/theme/theme-rtl";

// Material Dashboard 2 React Dark Mode themes
import themeDark from "assets/theme-dark";
import themeDarkRTL from "assets/theme-dark/theme-rtl";

// RTL plugins
import rtlPlugin from "stylis-plugin-rtl";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";

// Material Dashboard 2 React routes
import routes from "routes";

// 🔐 Auth
import ProtectedRoute from "auth/ProtectedRoute";

// Material Dashboard 2 React contexts
import { useMaterialUIController, setMiniSidenav, setOpenConfigurator } from "context";

// ✅ Axios + interceptors setup
import api from "services/api";
import { setupInterceptors } from "services/setupInterceptors";

// ✅ Realtime (LIVE bookings)
import {
  RealtimeProvider,
  useRealtime,
  setLastSeenBookingId,
  incrementNewBookings,
} from "context/realtime";

// Images
import brandWhite from "assets/images/logo-ct.png";
import brandDark from "assets/images/logo-ct-dark.png";

function AppContent() {
  const [controller, dispatch] = useMaterialUIController();
  const {
    miniSidenav,
    direction,
    layout,
    openConfigurator,
    sidenavColor,
    transparentSidenav,
    whiteSidenav,
    darkMode,
  } = controller;

  const [onMouseEnter, setOnMouseEnter] = useState(false);
  const [rtlCache, setRtlCache] = useState(null);

  const { pathname } = useLocation();
  const isAuthPage = pathname.startsWith("/authentication");

  const { enqueueSnackbar } = useSnackbar();

  // ✅ Realtime state
  const { state: rt, dispatch: rtDispatch } = useRealtime();

  // ✅ Setup interceptors ONE TIME (avoid duplicate attach on re-render)
  const interceptorsReadyRef = useRef(false);
  useEffect(() => {
    if (interceptorsReadyRef.current) return;
    setupInterceptors(api, dispatch, enqueueSnackbar);
    interceptorsReadyRef.current = true;
  }, [dispatch, enqueueSnackbar]);

  // Cache for the rtl
  useMemo(() => {
    const cacheRtl = createCache({
      key: "rtl",
      stylisPlugins: [rtlPlugin],
    });
    setRtlCache(cacheRtl);
  }, []);

  // ✅ LIVE polling for new bookings (every 15s)
  useEffect(() => {
    if (isAuthPage) return;

    let timer = null;
    let stopped = false;

    const poll = async () => {
      try {
        const res = await api.get("/bookings", { params: { page: 1, perPage: 10 } });
        const list = res?.data?.data || [];
        if (!list.length) return;

        const latestIds = list.map((b) => b.id);
        const newestId = latestIds[0];

        // first run: set lastSeen only, no toast
        if (!rt.lastSeenBookingId) {
          setLastSeenBookingId(rtDispatch, newestId);
          return;
        }

        // count how many are before lastSeen
        const idx = latestIds.indexOf(rt.lastSeenBookingId);
        const newCount = idx === -1 ? latestIds.length : idx;

        if (newCount > 0) {
          incrementNewBookings(rtDispatch, newCount);
          setLastSeenBookingId(rtDispatch, newestId);

          enqueueSnackbar(
            newCount === 1 ? "New booking received!" : `${newCount} new bookings received!`,
            { variant: "info" }
          );
        }
      } catch (e) {
        // ❌ no toast here - interceptor handles errors
      }
    };

    poll();
    timer = setInterval(() => {
      if (!stopped) poll();
    }, 15000);

    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
    };
  }, [isAuthPage, rt.lastSeenBookingId, rtDispatch, enqueueSnackbar]);

  // Open sidenav when mouse enter on mini sidenav
  const handleOnMouseEnter = () => {
    if (miniSidenav && !onMouseEnter) {
      setMiniSidenav(dispatch, false);
      setOnMouseEnter(true);
    }
  };

  // Close sidenav when mouse leave mini sidenav
  const handleOnMouseLeave = () => {
    if (onMouseEnter) {
      setMiniSidenav(dispatch, true);
      setOnMouseEnter(false);
    }
  };

  // Change the openConfigurator state
  const handleConfiguratorOpen = () => setOpenConfigurator(dispatch, !openConfigurator);

  // Setting the dir attribute for the body element
  useEffect(() => {
    document.body.setAttribute("dir", direction);
  }, [direction]);

  // Setting page scroll to 0 when changing the route
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
  }, [pathname]);

  const getRoutes = (allRoutes) =>
    allRoutes.map((route) => {
      if (route.collapse) return getRoutes(route.collapse);

      if (route.route) {
        const isAuthRoute = route.route.startsWith("/authentication");

        const element = isAuthRoute ? (
          route.component
        ) : (
          <ProtectedRoute>{route.component}</ProtectedRoute>
        );

        return <Route exact path={route.route} element={element} key={route.key} />;
      }

      return null;
    });

  const configsButton = (
    <MDBox
      display="flex"
      justifyContent="center"
      alignItems="center"
      width="3.25rem"
      height="3.25rem"
      bgColor="white"
      shadow="sm"
      borderRadius="50%"
      position="fixed"
      right="2rem"
      bottom="2rem"
      zIndex={99}
      color="dark"
      sx={{ cursor: "pointer" }}
      onClick={handleConfiguratorOpen}
    >
      <Icon fontSize="small" color="inherit">
        settings
      </Icon>
    </MDBox>
  );

  const showDashboardShell = layout === "dashboard" && !isAuthPage;

  return direction === "rtl" ? (
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={darkMode ? themeDarkRTL : themeRTL}>
        <CssBaseline />

        {showDashboardShell && (
          <>
            <Sidenav
              color={sidenavColor}
              brand={(transparentSidenav && !darkMode) || whiteSidenav ? brandDark : brandWhite}
              brandName="Material Dashboard 2"
              routes={routes}
              onMouseEnter={handleOnMouseEnter}
              onMouseLeave={handleOnMouseLeave}
            />
            <Configurator />
            {configsButton}
          </>
        )}

        {layout === "vr" && <Configurator />}

        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          {getRoutes(routes)}
          <Route path="*" element={<Navigate to="/authentication/sign-in" replace />} />
        </Routes>
      </ThemeProvider>
    </CacheProvider>
  ) : (
    <ThemeProvider theme={darkMode ? themeDark : theme}>
      <CssBaseline />

      {showDashboardShell && (
        <>
          <Sidenav
            color={sidenavColor}
            brand={(transparentSidenav && !darkMode) || whiteSidenav ? brandDark : brandWhite}
            brandName="Material Dashboard 2"
            routes={routes}
            onMouseEnter={handleOnMouseEnter}
            onMouseLeave={handleOnMouseLeave}
          />
          <Configurator />
          {configsButton}
        </>
      )}

      {layout === "vr" && <Configurator />}

      <Routes>
        {getRoutes(routes)}
        <Route path="*" element={<Navigate to="/authentication/sign-in" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SnackbarProvider
      maxSnack={3}
      autoHideDuration={3000}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <RealtimeProvider>
        <AppContent />
      </RealtimeProvider>
    </SnackbarProvider>
  );
}
