// src/layouts/settings/index.js

import { useEffect, useRef, useState } from "react";
import { useSnackbar } from "notistack";

// @mui
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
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

// ✅ Services (uses api.js)
import { fetchSettings, updateSettings } from "services/settingsService";

export default function Settings() {
  const didFetch = useRef(false);
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    hotel_name: "",
    hotel_email: "",
    hotel_phone: "",
    hotel_address: "",
    check_in_time: "14:00",
    check_out_time: "11:00",
    currency: "EUR",
    tax_percent: "0.00",
  });

  const onChange = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  // ✅ Remove later if you don't need it
  // useEffect(() => {
  //   console.log("Settings mounted", Date.now());
  // }, []);

  useEffect(() => {
    // ✅ Prevent double-fetch in React 18 StrictMode (dev)
    if (didFetch.current) return;
    didFetch.current = true;

    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        const data = await fetchSettings();
        if (!mounted) return;

        setForm({
          hotel_name: data.hotel_name ?? "",
          hotel_email: data.hotel_email ?? "",
          hotel_phone: data.hotel_phone ?? "",
          hotel_address: data.hotel_address ?? "",
          check_in_time: data.check_in_time ?? "14:00",
          check_out_time: data.check_out_time ?? "11:00",
          currency: data.currency ?? "EUR",
          tax_percent: data.tax_percent ?? "0.00",
        });
      } catch (err) {
        enqueueSnackbar("Failed to load settings.", { variant: "error" });
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [enqueueSnackbar]);

  const handleSave = async () => {
    try {
      setSaving(true);

      const payload = {
        hotel_name: form.hotel_name,
        hotel_email: form.hotel_email || null,
        hotel_phone: form.hotel_phone || null,
        hotel_address: form.hotel_address || null,
        check_in_time: form.check_in_time,
        check_out_time: form.check_out_time,
        currency: form.currency,
        tax_percent: form.tax_percent === "" ? 0 : Number(form.tax_percent),
      };

      const updated = await updateSettings(payload);

      setForm((prev) => ({
        ...prev,
        ...updated,
        tax_percent: updated.tax_percent ?? prev.tax_percent,
      }));

      enqueueSnackbar("Settings saved.", { variant: "success" });
    } catch (err) {
      const data = err?.response?.data;

      let msg = "Failed to save settings.";
      if (typeof data?.message === "string") msg = data.message;

      if (data?.errors && typeof data.errors === "object") {
        const firstKey = Object.keys(data.errors)[0];
        if (firstKey && Array.isArray(data.errors[firstKey]) && data.errors[firstKey][0]) {
          msg = data.errors[firstKey][0];
        }
      }

      enqueueSnackbar(msg, { variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const shrink = { shrink: true };

  return (
    <DashboardLayout>
      <DashboardNavbar />

      <MDBox pt={3} pb={3}>
        <MDBox mb={2}>
          <MDTypography variant="h4" fontWeight="medium">
            Settings
          </MDTypography>
          <MDTypography variant="button" color="text">
            Configure hotel info and booking rules.
          </MDTypography>
        </MDBox>

        <Card>
          <MDBox p={3}>
            <MDTypography variant="h6" fontWeight="medium">
              General
            </MDTypography>
            <Divider sx={{ my: 2 }} />

            {loading ? (
              <MDBox display="flex" justifyContent="center" py={6}>
                <CircularProgress color="info" />
              </MDBox>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <MDInput
                    label="Hotel name"
                    fullWidth
                    value={form.hotel_name}
                    onChange={onChange("hotel_name")}
                    placeholder="GoldBase Hotel"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <MDInput
                    label="Hotel email"
                    fullWidth
                    value={form.hotel_email}
                    onChange={onChange("hotel_email")}
                    placeholder="info@goldbasehotel.com"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <MDInput
                    label="Hotel phone"
                    fullWidth
                    value={form.hotel_phone}
                    onChange={onChange("hotel_phone")}
                    placeholder="+383 00 000 000"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <MDInput
                    label="Hotel address"
                    fullWidth
                    value={form.hotel_address}
                    onChange={onChange("hotel_address")}
                    placeholder="Prishtina, Kosovo"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <MDInput
                    label="Check-in time (HH:MM)"
                    fullWidth
                    value={form.check_in_time}
                    onChange={onChange("check_in_time")}
                    placeholder="14:00"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <MDInput
                    label="Check-out time (HH:MM)"
                    fullWidth
                    value={form.check_out_time}
                    onChange={onChange("check_out_time")}
                    placeholder="11:00"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <MDInput
                    label="Currency"
                    fullWidth
                    value={form.currency}
                    onChange={onChange("currency")}
                    placeholder="EUR"
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <MDInput
                    label="Tax %"
                    type="number"
                    fullWidth
                    value={form.tax_percent}
                    onChange={onChange("tax_percent")}
                    inputProps={{ min: 0, max: 100, step: 0.01 }}
                    InputLabelProps={shrink}
                  />
                </Grid>

                <Grid item xs={12}>
                  <MDBox display="flex" justifyContent="flex-end" mt={2}>
                    <MDButton
                      variant="gradient"
                      color="info"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "SAVE SETTINGS"}
                    </MDButton>
                  </MDBox>
                </Grid>
              </Grid>
            )}
          </MDBox>
        </Card>
      </MDBox>

      <Footer />
    </DashboardLayout>
  );
}
