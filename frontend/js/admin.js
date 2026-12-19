const API_ENDPOINT = "/api/admin/analytics";

const state = {
  range: "7d",
  loading: false,
  data: null
};

const els = {
  bootScreen: document.getElementById("boot-screen"),
  loginScreen: document.getElementById("login-screen"),
  dashboardScreen: document.getElementById("dashboard-screen"),
  loginForm: document.getElementById("login-form"),
  passwordInput: document.getElementById("admin-password"),
  togglePasswordBtn: document.getElementById("toggle-password-btn"),
  loginSubmitBtn: document.getElementById("login-submit-btn"),
  loginSubmitText: document.getElementById("login-submit-text"),
  loginAlert: document.getElementById("login-alert"),
  dashboardAlert: document.getElementById("dashboard-alert"),
  setupPanel: document.getElementById("setup-panel"),
  setupMsg: document.getElementById("setup-msg"),
  analyticsContent: document.getElementById("analytics-content"),
  statusPill: document.getElementById("status-pill"),
  statusPillText: document.getElementById("status-pill-text"),
  metaSubtitle: document.getElementById("meta-subtitle"),
  refreshBtn: document.getElementById("refresh-btn"),
  refreshIcon: document.getElementById("refresh-icon"),
  logoutBtn: document.getElementById("logout-btn"),
  rangeButtons: Array.from(document.querySelectorAll(".range-btn")),
  kpiVisitors: document.getElementById("kpi-visitors"),
  kpiPageviews: document.getElementById("kpi-pageviews"),
  kpiRatio: document.getElementById("kpi-ratio"),
  kpiPeak: document.getElementById("kpi-peak"),
  kpiPeakTime: document.getElementById("kpi-peak-time"),
  kpiRangeNote: document.getElementById("kpi-range-note"),
  chartSubtitle: document.getElementById("chart-subtitle"),
  chartStage: document.getElementById("chart-stage"),
  trafficSvg: document.getElementById("traffic-svg"),
  chartTooltip: document.getElementById("chart-tooltip"),
  chartEmpty: document.getElementById("chart-empty"),
  listPages: document.getElementById("list-pages"),
  listReferrers: document.getElementById("list-referrers"),
  listCountries: document.getElementById("list-countries"),
  listDevices: document.getElementById("list-devices"),
  listBrowsers: document.getElementById("list-browsers"),
  listOs: document.getElementById("list-os")
};

const numberFormatter = new Intl.NumberFormat("en-US");
const regionNames =
  typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

function formatInt(value) {
  return numberFormatter.format(Number(value) || 0);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function countryCodeToFlag(code) {
  if (typeof code !== "string" || !/^[A-Za-z]{2}$/.test(code)) return "";
  const upper = code.toUpperCase();
  return String.fromCodePoint(
    0x1f1e6 + upper.charCodeAt(0) - 65,
    0x1f1e6 + upper.charCodeAt(1) - 65
  );
}

function formatCountryLabel(raw) {
  if (!raw || raw === "(Direct / Unknown)") return "Unknown";
  const trimmed = String(raw).trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    const upper = trimmed.toUpperCase();
    const flag = countryCodeToFlag(upper);
    let name = upper;
    try {
      name = regionNames?.of(upper) || upper;
    } catch {
      name = upper;
    }
    return `${flag} ${name}`.trim();
  }
  return trimmed;
}

function formatDeviceLabel(raw) {
  if (!raw || raw === "(Direct / Unknown)") return "Unknown";
  const s = String(raw).trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatBucketLabel(isoString, unit, includeTime = false) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  if (unit === "hour" || includeTime) {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function showView(viewName) {
  els.bootScreen.hidden = viewName !== "boot";
  els.loginScreen.hidden = viewName !== "login";
  els.dashboardScreen.hidden = viewName !== "dashboard";
}

function setBanner(el, message) {
  if (!message) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent = message;
  el.hidden = false;
}

function renderBreakdownList(container, items, totalVisitors, labelFormatter = (k) => k) {
  if (!Array.isArray(items) || items.length === 0) {
    container.innerHTML = `<div class="empty-state">No traffic data recorded in this period.</div>`;
    return;
  }

  const maxVisitors = Math.max(1, ...items.map((item) => item.visitors || 0));
  const denominator = Math.max(1, totalVisitors || maxVisitors);

  container.innerHTML = items
    .map((item) => {
      const widthPct = Math.max(4, Math.min(100, Math.round((item.visitors / maxVisitors) * 100)));
      const sharePct = Math.min(100, Math.round((item.visitors / denominator) * 100));
      const label = escapeHtml(labelFormatter(item.key));
      return `
        <div class="breakdown-row" title="${label} — ${formatInt(item.visitors)} visitors, ${formatInt(item.pageviews)} pageviews">
            <div class="breakdown-bar" style="width: ${widthPct}%"></div>
            <span class="breakdown-name">${label}</span>
            <span class="breakdown-metrics">
                <span class="breakdown-count">${formatInt(item.visitors)}</span>
                <span class="breakdown-share">${sharePct}%</span>
            </span>
        </div>
      `;
    })
    .join("");
}

function renderChart(timeline, unit) {
  const svg = els.trafficSvg;
  const tooltip = els.chartTooltip;
  tooltip.hidden = true;

  if (!Array.isArray(timeline) || timeline.length === 0) {
    svg.innerHTML = "";
    els.chartEmpty.hidden = false;
    return;
  }

  const hasAnyTraffic = timeline.some((pt) => pt.visitors > 0 || pt.pageviews > 0);
  els.chartEmpty.hidden = hasAnyTraffic;

  const width = 920;
  const height = 280;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxY = Math.max(
    4,
    ...timeline.map((pt) => Math.max(pt.pageviews || 0, pt.visitors || 0))
  );
  const niceMax = Math.ceil(maxY * 1.15);

  const getX = (index) =>
    timeline.length === 1
      ? padLeft + plotW / 2
      : padLeft + (index / (timeline.length - 1)) * plotW;
  const getY = (val) => padTop + plotH - (Math.min(val, niceMax) / niceMax) * plotH;

  const visitorPoints = timeline.map((pt, i) => ({ x: getX(i), y: getY(pt.visitors) }));
  const pageviewPoints = timeline.map((pt, i) => ({ x: getX(i), y: getY(pt.pageviews) }));

  const toLinePath = (pts) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const toAreaPath = (pts) => {
    if (!pts.length) return "";
    const baseline = (padTop + plotH).toFixed(1);
    return `${toLinePath(pts)} L${pts[pts.length - 1].x.toFixed(1)},${baseline} L${pts[0].x.toFixed(1)},${baseline} Z`;
  };

  // Horizontal Y-axis gridlines
  const gridSteps = 4;
  let gridMarkup = "";
  for (let i = 0; i <= gridSteps; i++) {
    const val = Math.round((niceMax / gridSteps) * i);
    const y = getY(val).toFixed(1);
    gridMarkup += `
      <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="rgba(161, 197, 240, 0.1)" stroke-dasharray="4 4"/>
      <text x="${padLeft - 10}" y="${Number(y) + 4}" text-anchor="end" fill="#64748b" font-size="11">${formatInt(val)}</text>
    `;
  }

  // X-axis tick labels (~6 ticks max)
  const tickCount = Math.min(6, timeline.length);
  let xLabelsMarkup = "";
  for (let t = 0; t < tickCount; t++) {
    const idx =
      tickCount === 1
        ? 0
        : Math.round((t / (tickCount - 1)) * (timeline.length - 1));
    const x = getX(idx).toFixed(1);
    const label = escapeHtml(formatBucketLabel(timeline[idx].timestamp, unit));
    const anchor = t === 0 ? "start" : t === tickCount - 1 ? "end" : "middle";
    xLabelsMarkup += `
      <text x="${x}" y="${height - 8}" text-anchor="${anchor}" fill="#64748b" font-size="11">${label}</text>
    `;
  }

  svg.innerHTML = `
    <defs>
      <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/>
      </linearGradient>
      <linearGradient id="gradPageviews" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#818cf8" stop-opacity="0.0"/>
      </linearGradient>
    </defs>
    ${gridMarkup}
    ${xLabelsMarkup}
    <path d="${toAreaPath(pageviewPoints)}" fill="url(#gradPageviews)"/>
    <path d="${toLinePath(pageviewPoints)}" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${toAreaPath(visitorPoints)}" fill="url(#gradVisitors)"/>
    <path d="${toLinePath(visitorPoints)}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <line id="hover-guide" x1="0" y1="${padTop}" x2="0" y2="${padTop + plotH}" stroke="rgba(186, 230, 253, 0.35)" stroke-width="1" visibility="hidden"/>
    <circle id="hover-dot-pv" r="4.5" fill="#818cf8" stroke="#08090b" stroke-width="2" visibility="hidden"/>
    <circle id="hover-dot-vis" r="5" fill="#38bdf8" stroke="#08090b" stroke-width="2" visibility="hidden"/>
    <rect id="hover-hit" x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor: crosshair;"/>
  `;

  const hitRect = svg.querySelector("#hover-hit");
  const guide = svg.querySelector("#hover-guide");
  const dotVis = svg.querySelector("#hover-dot-vis");
  const dotPv = svg.querySelector("#hover-dot-pv");

  function handlePointer(clientX) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const relX = ((clientX - rect.left) / rect.width) * width;
    const ratio = Math.max(0, Math.min(1, (relX - padLeft) / plotW));
    const idx = Math.round(ratio * (timeline.length - 1));
    const pt = timeline[idx];
    if (!pt) return;

    const vx = visitorPoints[idx].x;
    const vy = visitorPoints[idx].y;
    const py = pageviewPoints[idx].y;

    guide.setAttribute("x1", vx.toFixed(1));
    guide.setAttribute("x2", vx.toFixed(1));
    guide.setAttribute("visibility", "visible");

    dotVis.setAttribute("cx", vx.toFixed(1));
    dotVis.setAttribute("cy", vy.toFixed(1));
    dotVis.setAttribute("visibility", "visible");

    dotPv.setAttribute("cx", vx.toFixed(1));
    dotPv.setAttribute("cy", py.toFixed(1));
    dotPv.setAttribute("visibility", "visible");

    tooltip.innerHTML = `
      <div class="tooltip-date">${escapeHtml(formatBucketLabel(pt.timestamp, unit, unit === "hour"))}</div>
      <div class="tooltip-row"><span>Visitors</span><strong>${formatInt(pt.visitors)}</strong></div>
      <div class="tooltip-row"><span>Pageviews</span><strong>${formatInt(pt.pageviews)}</strong></div>
    `;
    tooltip.hidden = false;

    const stageRect = els.chartStage.getBoundingClientRect();
    const pxX = (vx / width) * stageRect.width;
    const tipWidth = tooltip.offsetWidth || 160;
    const clampedLeft = Math.max(12, Math.min(stageRect.width - tipWidth - 12, pxX - tipWidth / 2));
    tooltip.style.left = `${clampedLeft}px`;
  }

  hitRect.addEventListener("mousemove", (e) => handlePointer(e.clientX));
  hitRect.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches?.[0]) handlePointer(e.touches[0].clientX);
    },
    { passive: true }
  );
  hitRect.addEventListener("mouseleave", () => {
    guide.setAttribute("visibility", "hidden");
    dotVis.setAttribute("visibility", "hidden");
    dotPv.setAttribute("visibility", "hidden");
    tooltip.hidden = true;
  });
}

function renderDashboardPayload(payload) {
  state.data = payload;
  setBanner(els.dashboardAlert, "");

  if (payload.configured === false) {
    els.setupPanel.hidden = false;
    els.analyticsContent.hidden = true;
    els.statusPill.className = "status-pill status-setup";
    els.statusPillText.textContent = "Setup Required";
    els.setupMsg.textContent = payload.msg || "Configure VERCEL_TOKEN to load analytics.";
    els.metaSubtitle.textContent = payload.projectMeta?.projectId
      ? `Project ${payload.projectMeta.projectId} · Waiting for VERCEL_TOKEN`
      : "Waiting for Vercel API credentials";
    return;
  }

  els.setupPanel.hidden = true;
  els.analyticsContent.hidden = false;
  els.statusPill.className = "status-pill status-live";
  els.statusPillText.textContent = "Vercel Live";

  const updatedTime = payload.fetchedAt
    ? new Date(payload.fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "just now";
  els.metaSubtitle.textContent = `Project ${payload.projectMeta?.projectId || "portfolio"} · Updated ${updatedTime}`;

  const totals = payload.totals || { visitors: 0, pageviews: 0, viewsPerVisitor: 0 };
  els.kpiVisitors.textContent = formatInt(totals.visitors);
  els.kpiPageviews.textContent = formatInt(totals.pageviews);
  els.kpiRatio.textContent = totals.viewsPerVisitor ? totals.viewsPerVisitor.toFixed(2) : "0.00";
  els.kpiRangeNote.textContent = payload.rangeLabel || "Selected Window";

  const timeline = Array.isArray(payload.timeline) ? payload.timeline : [];
  const peakPoint = timeline.reduce(
    (best, pt) => (!best || pt.visitors > best.visitors || (pt.visitors === best.visitors && pt.pageviews > best.pageviews) ? pt : best),
    null
  );
  if (peakPoint && (peakPoint.visitors > 0 || peakPoint.pageviews > 0)) {
    els.kpiPeak.textContent = `${formatInt(peakPoint.visitors)} vis`;
    els.kpiPeakTime.textContent = formatBucketLabel(peakPoint.timestamp, payload.unit, payload.unit === "hour");
  } else {
    els.kpiPeak.textContent = "0";
    els.kpiPeakTime.textContent = "No peak recorded";
  }

  els.chartSubtitle.textContent = `${payload.rangeLabel || ""} (${payload.unit === "hour" ? "Hourly" : "Daily"} intervals)`;
  renderChart(timeline, payload.unit);

  const bd = payload.breakdowns || {};
  renderBreakdownList(els.listPages, bd.pages, totals.visitors);
  renderBreakdownList(els.listReferrers, bd.referrers, totals.visitors);
  renderBreakdownList(els.listCountries, bd.countries, totals.visitors, formatCountryLabel);
  renderBreakdownList(els.listDevices, bd.devices, totals.visitors, formatDeviceLabel);
  renderBreakdownList(els.listBrowsers, bd.browsers, totals.visitors);
  renderBreakdownList(els.listOs, bd.operatingSystems, totals.visitors);
}

async function fetchAnalytics({ isInitialBoot = false } = {}) {
  if (state.loading) return;
  state.loading = true;
  els.refreshIcon.classList.add("spinning");

  try {
    const response = await fetch(`${API_ENDPOINT}?range=${encodeURIComponent(state.range)}`, {
      method: "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" }
    });

    const payload = await response.json().catch(() => ({}));

    if (response.status === 401) {
      showView("login");
      if (!isInitialBoot) {
        setBanner(els.loginAlert, "Your admin session expired. Please sign in again.");
      }
      return;
    }

    if (response.status === 503 && payload.code === "ADMIN_NOT_CONFIGURED") {
      showView("login");
      setBanner(els.loginAlert, payload.msg || "ADMIN_PASSWORD is not configured on the server.");
      return;
    }

    showView("dashboard");

    if (!response.ok || payload.success === false) {
      setBanner(
        els.dashboardAlert,
        payload.msg || "Unable to fetch Vercel Web Analytics metrics."
      );
      return;
    }

    renderDashboardPayload(payload);
  } catch {
    if (isInitialBoot) {
      showView("login");
      setBanner(els.loginAlert, "Could not reach the admin analytics endpoint.");
    } else {
      setBanner(els.dashboardAlert, "Network error while refreshing analytics.");
    }
  } finally {
    state.loading = false;
    els.refreshIcon.classList.remove("spinning");
  }
}

els.togglePasswordBtn.addEventListener("click", () => {
  const isHidden = els.passwordInput.type === "password";
  els.passwordInput.type = isHidden ? "text" : "password";
  els.togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = els.passwordInput.value;
  if (!password) {
    setBanner(els.loginAlert, "Please enter your admin password.");
    els.passwordInput.focus();
    return;
  }

  setBanner(els.loginAlert, "");
  els.loginSubmitBtn.disabled = true;
  els.loginSubmitText.textContent = "Verifying…";

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ action: "login", password })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.success) {
      setBanner(els.loginAlert, payload.msg || "Authentication failed.");
      return;
    }

    els.passwordInput.value = "";
    await fetchAnalytics();
  } catch {
    setBanner(els.loginAlert, "Network error while signing in.");
  } finally {
    els.loginSubmitBtn.disabled = false;
    els.loginSubmitText.textContent = "Unlock Dashboard";
  }
});

els.logoutBtn.addEventListener("click", async () => {
  try {
    await fetch(API_ENDPOINT, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" })
    });
  } finally {
    state.data = null;
    setBanner(els.loginAlert, "");
    showView("login");
  }
});

els.refreshBtn.addEventListener("click", () => {
  fetchAnalytics();
});

for (const btn of els.rangeButtons) {
  btn.addEventListener("click", () => {
    const nextRange = btn.dataset.range;
    if (!nextRange || nextRange === state.range) return;
    state.range = nextRange;
    for (const b of els.rangeButtons) {
      b.classList.toggle("active", b.dataset.range === nextRange);
    }
    fetchAnalytics();
  });
}

fetchAnalytics({ isInitialBoot: true });
