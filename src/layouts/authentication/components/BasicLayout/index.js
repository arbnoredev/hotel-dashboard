/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

// prop-types
import PropTypes from "prop-types";

// @mui
import Grid from "@mui/material/Grid";

// components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// layout
import PageLayout from "examples/LayoutContainers/PageLayout";

// footer
import Footer from "layouts/authentication/components/Footer";

function BasicLayout({ image, children }) {
  return (
    <PageLayout>
      {/* ✅ Custom Navbar */}
      <MDBox
        position="absolute"
        top="0"
        width="100%"
        px={3}
        py={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        zIndex={10}
      >
        {/* Left - Hotel */}
        <MDTypography variant="button" fontWeight="bold" color="white">
          GoldBase Hotel
        </MDTypography>

        {/* Right - Developer */}
        <MDTypography variant="button" color="white" opacity={0.8}>
          Developed by Arbnore Kajdomqaj
        </MDTypography>
      </MDBox>

      {/* Background */}
      <MDBox
        position="absolute"
        width="100%"
        minHeight="100vh"
        sx={{
          backgroundImage: ({ functions: { linearGradient, rgba }, palette: { gradients } }) =>
            image &&
            `${linearGradient(
              rgba(gradients.dark.main, 0.6),
              rgba(gradients.dark.state, 0.6)
            )}, url(${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Content */}
      <MDBox px={1} width="100%" minHeight="100vh" mx="auto" position="relative" zIndex={2}>
        <Grid container spacing={1} justifyContent="center" alignItems="center" minHeight="100vh">
          <Grid item xs={11} sm={9} md={5} lg={4} xl={3}>
            {children}
          </Grid>
        </Grid>
      </MDBox>
    </PageLayout>
  );
}

BasicLayout.propTypes = {
  image: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default BasicLayout;
