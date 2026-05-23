// src/services/setupInterceptors.js (ose ku e ke file-in)
import { startLoading, endLoading } from "context";

// ✅ Mos ndiz global loader për këto path-a (p.sh. Settings e ka loader-in e vet)
const SKIP_GLOBAL_LOADING_PATHS = ["/settings"];

// ✅ Mos ndiz global loader për GET (sepse GET shpesh janë background/polling)
const SKIP_METHODS = ["get", "options", "head"];

export function setupInterceptors(api, dispatch, enqueueSnackbar) {
  api.interceptors.request.use(
    (config) => {
      const url = config?.url || "";
      const method = (config?.method || "get").toLowerCase();

      const shouldSkipPath = SKIP_GLOBAL_LOADING_PATHS.some((p) => url.includes(p));
      const shouldSkipMethod = SKIP_METHODS.includes(method);

      // Start loader vetëm për requests "action" (POST/PUT/PATCH/DELETE) dhe jo për path-at e skip
      if (!shouldSkipPath && !shouldSkipMethod) {
        startLoading(dispatch);
      }

      return config;
    },
    (error) => {
      endLoading(dispatch);
      return Promise.reject(error);
    }
  );

  api.interceptors.response.use(
    (response) => {
      const url = response?.config?.url || "";
      const method = (response?.config?.method || "get").toLowerCase();

      const shouldSkipPath = SKIP_GLOBAL_LOADING_PATHS.some((p) => url.includes(p));
      const shouldSkipMethod = SKIP_METHODS.includes(method);

      if (!shouldSkipPath && !shouldSkipMethod) {
        endLoading(dispatch);
      }

      return response;
    },
    (error) => {
      const url = error?.config?.url || "";
      const method = (error?.config?.method || "get").toLowerCase();

      const shouldSkipPath = SKIP_GLOBAL_LOADING_PATHS.some((p) => url.includes(p));
      const shouldSkipMethod = SKIP_METHODS.includes(method);

      if (!shouldSkipPath && !shouldSkipMethod) {
        endLoading(dispatch);
      }

      // Debug (opsionale): shih status + url kur ka error
      console.log("API ERROR:", error?.response?.status, error?.config?.url);

      let message = "Ndodhi një gabim. Provo prapë.";

      if (error?.response?.status === 422) {
        const errors = error.response.data?.errors;
        if (errors && typeof errors === "object") {
          const firstKey = Object.keys(errors)[0];
          message = errors[firstKey]?.[0] || message;
        }
      } else if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.message) {
        message = error.message;
      }

      enqueueSnackbar(message, { variant: "error" });
      return Promise.reject(error);
    }
  );
}
