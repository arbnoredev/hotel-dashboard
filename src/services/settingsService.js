// src/services/settingsService.js
import api from "services/api";

/**
 * Fetch hotel settings (singleton).
 * Note: we add a small cache-bust param to avoid 304/cached responses in dev.
 */
export async function fetchSettings() {
  const res = await api.get("/settings", {
    params: { _ts: Date.now() },
    headers: { "Cache-Control": "no-cache" },
  });
  return res.data;
}

/**
 * Update hotel settings.
 */
export async function updateSettings(payload) {
  const res = await api.put("/settings", payload);
  return res.data;
}
