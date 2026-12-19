// Browser-compatible Vercel Web Analytics loader matching @vercel/analytics v2.0.1.
// Skips /admin routes so private dashboard views are never counted in public traffic.

const SDK_NAME = "@vercel/analytics";
const SDK_VERSION = "2.0.1";

function isLocalhost() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

function isAdminPath(pathname = "") {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/admin.html";
}

export function initVercelAnalytics(options = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (isAdminPath(window.location.pathname)) return;

  if (!window.va) {
    window.va = function (...params) {
      (window.vaq = window.vaq || []).push(params);
    };
  }

  window.va("beforeSend", (event) => {
    try {
      const parsed = new URL(event.url, window.location.origin);
      if (isAdminPath(parsed.pathname)) {
        return null;
      }
    } catch {
      // Keep event if URL parsing fails
    }
    return typeof options.beforeSend === "function" ? options.beforeSend(event) : event;
  });

  const dev = options.mode ? options.mode === "development" : isLocalhost();
  window.vam = dev ? "development" : "production";

  const src = dev
    ? "https://va.vercel-scripts.com/v1/script.debug.js"
    : "/_vercel/insights/script.js";

  if (document.head.querySelector(`script[src="${src}"]`)) return;

  const script = document.createElement("script");
  script.src = src;
  script.defer = true;
  script.dataset.sdkn = SDK_NAME;
  script.dataset.sdkv = SDK_VERSION;
  if (dev && options.debug === false) {
    script.dataset.debug = "false";
  }

  script.onerror = () => {
    if (!dev) {
      console.info(
        "[Vercel Web Analytics] Enable Web Analytics in your Vercel project dashboard and redeploy to activate tracking."
      );
    }
  };

  document.head.appendChild(script);
}

export function trackEvent(name, properties) {
  if (typeof window === "undefined" || typeof window.va !== "function") return;
  if (properties && typeof properties === "object") {
    window.va("event", { name, data: properties });
  } else {
    window.va("event", { name });
  }
}

initVercelAnalytics({ debug: false });
