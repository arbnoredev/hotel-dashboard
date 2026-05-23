// src/layouts/profile/index.js

import { useEffect, useState } from "react";

// @mui
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";

// Layout
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// ✅ Use your existing api helper (adjust import if your file name differs)
import api from "services/api"; // nëse e ke ndryshe, ma thuaj emrin

export default function Profile() {
  const [loading, setLoading] = useState(true);

  // Profile fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");

  // UI
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [snack, setSnack] = useState({
    open: false,
    type: "success",
    message: "",
  });

  const showSnack = (message, type = "success") => setSnack({ open: true, message, type });

  const closeSnack = () => setSnack((s) => ({ ...s, open: false }));

  // Fetch current user (you already have /me route)
  useEffect(() => {
    let mounted = true;

    async function fetchMe() {
      try {
        setLoading(true);
        const res = await api.get("/me");
        const u = res.data;
        if (!mounted) return;

        setName(u?.name || "");
        setEmail(u?.email || "");
      } catch (err) {
        console.error(err);
        showSnack("Failed to load profile. Please try again.", "error");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchMe();
    return () => {
      mounted = false;
    };
  }, []);

  async function saveProfile() {
    try {
      setSavingProfile(true);
      const res = await api.put("/profile", { name, email });
      showSnack(res?.data?.message || "Profile updated successfully.", "success");
    } catch (err) {
      console.error(err);

      const msg =
        err?.response?.data?.message ||
        "Could not update profile. Please check inputs and try again.";
      showSnack(msg, "error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword() {
    if (newPassword !== newPasswordConfirm) {
      showSnack("New password and confirmation do not match.", "error");
      return;
    }

    try {
      setSavingPassword(true);

      const res = await api.put("/profile/password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirm,
      });

      showSnack(res?.data?.message || "Password changed successfully.", "success");

      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordConfirm("");
    } catch (err) {
      console.error(err);

      const msg = err?.response?.data?.message || "Could not change password. Please try again.";
      showSnack(msg, "error");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox py={3}>
        <MDTypography variant="h4" fontWeight="bold" mb={2}>
          Profile
        </MDTypography>

        {loading ? (
          <MDBox display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </MDBox>
        ) : (
          <Grid container spacing={3}>
            {/* Profile info */}
            <Grid item xs={12} lg={6}>
              <Card>
                <MDBox p={3}>
                  <MDTypography variant="h6" fontWeight="bold">
                    Account Details
                  </MDTypography>
                  <MDTypography variant="button" color="text" mb={2}>
                    Update your name and email.
                  </MDTypography>

                  <Divider sx={{ my: 2 }} />

                  <MDBox mb={2}>
                    <MDInput
                      fullWidth
                      label="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </MDBox>

                  <MDBox mb={2}>
                    <MDInput
                      fullWidth
                      label="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </MDBox>

                  <MDButton
                    variant="gradient"
                    color="info"
                    fullWidth
                    onClick={saveProfile}
                    disabled={savingProfile}
                  >
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </MDButton>
                </MDBox>
              </Card>
            </Grid>

            {/* Change password */}
            <Grid item xs={12} lg={6}>
              <Card>
                <MDBox p={3}>
                  <MDTypography variant="h6" fontWeight="bold">
                    Change Password
                  </MDTypography>
                  <MDTypography variant="button" color="text" mb={2}>
                    Use a strong password (min 8 characters).
                  </MDTypography>

                  <Divider sx={{ my: 2 }} />

                  <MDBox mb={2}>
                    <MDInput
                      fullWidth
                      type="password"
                      label="Current Password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </MDBox>

                  <MDBox mb={2}>
                    <MDInput
                      fullWidth
                      type="password"
                      label="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </MDBox>

                  <MDBox mb={2}>
                    <MDInput
                      fullWidth
                      type="password"
                      label="Confirm New Password"
                      value={newPasswordConfirm}
                      onChange={(e) => setNewPasswordConfirm(e.target.value)}
                    />
                  </MDBox>

                  <MDButton
                    variant="gradient"
                    color="info"
                    fullWidth
                    onClick={changePassword}
                    disabled={savingPassword}
                  >
                    {savingPassword ? "Updating..." : "Update Password"}
                  </MDButton>
                </MDBox>
              </Card>
            </Grid>
          </Grid>
        )}
      </MDBox>

      <Footer />

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={closeSnack}>
        <Alert onClose={closeSnack} severity={snack.type} sx={{ width: "100%" }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}
