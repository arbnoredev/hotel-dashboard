import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

function Footer() {
  return (
    <MDBox width="100%" display="flex" justifyContent="center" alignItems="center" py={2}>
      <MDTypography variant="button" color="text">
        © {new Date().getFullYear()} GoldBase Hotel. Developed by Arbnore Kajdomqaj.
      </MDTypography>
    </MDBox>
  );
}

export default Footer;
