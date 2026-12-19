import crypto from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

// Resolve local environment files independently of the launch directory.
dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });
dotenv.config({ path: fileURLToPath(new URL("../../backend/.env", import.meta.url)) });
dotenv.config();

const COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;
const VERCEL_ANALYTICS_BASE = "https://api.vercel.com/v1/query/web-analytics/visits";

const RANGE_CONFIG = {
  "24h": { durationMs: 24 * 60 * 60 * 1000, unit: "hour", buckets: 24, label: "Last 24 Hours" },
  "7d": { durationMs: 7 * 24 * 60 * 60 * 1000, unit: "day", buckets: 7, label: "Last 7 Days" },
  "30d": { durationMs: 30 * 24 * 60 * 60 * 1000, unit: "day", buckets: 30, label: "Last 30 Days" },
  "90d": { durationMs: 90 * 24 * 60 * 60 * 1000, unit: "day", buckets: 90, label: "Last 90 Days" }
};

const loginAttempts = new Map();

export function resetRateLimiter() {
  loginAttempts.clear();
}

function loadLocalVercelProjectMeta() {
  try {
    const metaPath = fileURLToPath(new URL("../../.vercel/project.json", import.meta.url));
    if (!fs.existsSync(metaPath)) return {};
    const parsed = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    return {
      projectId: typeof parsed.projectId === "string" ? parsed.projectId.trim() : "",
      teamId: typeof parsed.orgId === "string" && parsed.orgId.startsWith("team_") ? parsed.orgId.trim() : "",
      projectName: typeof parsed.projectName === "string" ? parsed.projectName.trim() : ""
    };
  } catch {
    return {};
  }
}

const localProjectMeta = loadLocalVercelProjectMeta();

function setSecurityHeaders(res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
}

function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "local";
}

function isRateLimited(ip, now = Date.now()) {
  const entry = loginAttempts.get(ip);
  if (!entry) return { limited: false, retryAfterSeconds: 0 };
  if (now - entry.firstAttemptAt >= RATE_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { limited: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - entry.firstAttemptAt)) / 1000));
    return { limited: true, retryAfterSeconds };
  }
  return { limited: false, retryAfterSeconds: 0 };
}

function recordFailedAttempt(ip, now = Date.now()) {
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstAttemptAt >= RATE_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
  } else {
    entry.count += 1;
  }
}

function verifyPassword(candidate, expected) {
  if (typeof candidate !== "string" || !candidate || typeof expected !== "string" || !expected) {
    return false;
  }
  const digestA = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function deriveSessionKey(adminPassword) {
  const extraSecret = process.env.ADMIN_SESSION_SECRET?.trim() || "";
  return crypto
    .createHmac("sha256", `portfolio-admin-session-v1:${extraSecret}`)
    .update(adminPassword, "utf8")
    .digest();
}

export function createSessionToken(adminPassword, now = Date.now()) {
  const expiresAt = String(now + SESSION_TTL_MS);
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto.createHmac("sha256", deriveSessionKey(adminPassword)).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token, adminPassword, now = Date.now()) {
  if (typeof token !== "string" || !token || typeof adminPassword !== "string" || !adminPassword) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAtStr, nonce, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || expiresAt <= now || !/^[a-f0-9]{32}$/.test(nonce) || !sig) {
    return false;
  }
  const payload = `${expiresAtStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", deriveSessionKey(adminPassword))
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

function parseCookies(cookieHeader) {
  const out = {};
  if (typeof cookieHeader !== "string" || !cookieHeader) return out;
  for (const segment of cookieHeader.split(";")) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = segment.slice(0, eqIndex).trim();
    const val = segment.slice(eqIndex + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isSecureRequest(req) {
  const proto = req.headers?.["x-forwarded-proto"];
  if (typeof proto === "string") {
    return proto.split(",")[0].trim() === "https";
  }
  return Boolean(req.socket?.encrypted || process.env.VERCEL === "1" || process.env.NODE_ENV === "production");
}

function serializeSessionCookie(value, maxAgeSeconds, secure) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`
  ];
  if (secure) attrs.push("Secure");
  return attrs.join("; ");
}

function isValidSameOrigin(req) {
  const origin = req.headers?.origin;
  const host = req.headers?.host;
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function parseBody(rawBody) {
  if (!rawBody) return {};
  if (typeof rawBody === "object") return rawBody;
  if (typeof rawBody === "string") {
    try {
      return JSON.parse(rawBody);
    } catch {
      return null;
    }
  }
  return null;
}

function getQueryParam(req, name) {
  if (req.query && typeof req.query[name] === "string") {
    return req.query[name];
  }
  if (typeof req.url === "string") {
    try {
      const parsed = new URL(req.url, "http://localhost");
      return parsed.searchParams.get(name) || "";
    } catch {
      return "";
    }
  }
  return "";
}

function extractRows(json) {
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.rows)) return json.rows;
  if (Array.isArray(json)) return json;
  return [];
}

function normalizeDimensionRows(rows, dimensionKey) {
  return rows
    .map((row) => {
      const rawKey = row?.[dimensionKey] ?? row?.key ?? row?.value ?? row?.name ?? "";
      const key = String(rawKey || "").trim() || "(Direct / Unknown)";
      const visitors = Number(row?.visitors ?? row?.uniques ?? 0) || 0;
      const pageviews = Number(row?.pageviews ?? row?.views ?? row?.total ?? 0) || 0;
      return { key, visitors, pageviews };
    })
    .sort((a, b) => b.visitors - a.visitors || b.pageviews - a.pageviews);
}

function alignBucketTimestamp(ms, unit) {
  const d = new Date(ms);
  if (unit === "hour") {
    d.setUTCMinutes(0, 0, 0);
  } else {
    d.setUTCHours(0, 0, 0, 0);
  }
  return d.getTime();
}

function buildContinuousTimeline(rawRows, sinceMs, untilMs, unit) {
  const stepMs = unit === "hour" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const bucketMap = new Map();

  for (const row of rawRows) {
    const rawTime = row?.timestamp ?? row?.day ?? row?.hour ?? row?.date ?? row?.key;
    if (rawTime === undefined || rawTime === null) continue;
    const parsedMs = typeof rawTime === "number" ? rawTime : Date.parse(String(rawTime));
    if (!Number.isFinite(parsedMs)) continue;
    const bucketKey = alignBucketTimestamp(parsedMs, unit);
    const prev = bucketMap.get(bucketKey) || { visitors: 0, pageviews: 0 };
    bucketMap.set(bucketKey, {
      visitors: prev.visitors + (Number(row?.visitors ?? row?.uniques ?? 0) || 0),
      pageviews: prev.pageviews + (Number(row?.pageviews ?? row?.views ?? row?.total ?? 0) || 0)
    });
  }

  const startBucket = alignBucketTimestamp(sinceMs, unit);
  const endBucket = alignBucketTimestamp(untilMs, unit);
  const series = [];
  for (let ts = startBucket; ts <= endBucket; ts += stepMs) {
    const metrics = bucketMap.get(ts) || { visitors: 0, pageviews: 0 };
    series.push({
      timestamp: new Date(ts).toISOString(),
      visitors: metrics.visitors,
      pageviews: metrics.pageviews
    });
  }
  return series;
}

async function queryVercelEndpoint(endpointPath, params, token) {
  const url = new URL(`${VERCEL_ANALYTICS_BASE}/${endpointPath}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      },
      signal: controller.signal
    });

    const text = await response.text();
    let payload = {};
    try {
      payload = text ? JSON.parse(text) : {};
    } catch {
      payload = {};
    }

    if (!response.ok) {
      const apiMsg =
        payload?.error?.message ||
        payload?.message ||
        `Vercel Analytics API returned HTTP ${response.status}`;
      const err = new Error(apiMsg);
      err.status = response.status;
      err.code = payload?.error?.code || "VERCEL_API_ERROR";
      throw err;
    }

    return payload;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  setSecurityHeaders(res);

  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPassword) {
    return res.status(503).json({
      success: false,
      authenticated: false,
      code: "ADMIN_NOT_CONFIGURED",
      msg: "Admin endpoint is locked until ADMIN_PASSWORD is configured in server environment variables."
    });
  }

  if (req.method === "POST") {
    if (!isValidSameOrigin(req)) {
      return res.status(403).json({ success: false, msg: "Cross-origin requests are not permitted." });
    }

    const body = parseBody(req.body);
    if (!body) {
      return res.status(400).json({ success: false, msg: "Invalid JSON request body." });
    }

    const action = typeof body.action === "string" ? body.action.trim().toLowerCase() : "login";
    const secure = isSecureRequest(req);

    if (action === "logout") {
      res.setHeader("Set-Cookie", serializeSessionCookie("", 0, secure));
      return res.status(200).json({ success: true, authenticated: false });
    }

    if (action !== "login") {
      return res.status(400).json({ success: false, msg: "Unsupported action." });
    }

    const ip = getClientIp(req);
    const limitState = isRateLimited(ip);
    if (limitState.limited) {
      res.setHeader("Retry-After", String(limitState.retryAfterSeconds));
      return res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        msg: `Too many failed attempts. Try again in ${Math.ceil(limitState.retryAfterSeconds / 60)} minute(s).`
      });
    }

    const password = typeof body.password === "string" ? body.password : "";
    if (!verifyPassword(password, adminPassword)) {
      recordFailedAttempt(ip);
      return res.status(401).json({
        success: false,
        authenticated: false,
        code: "INVALID_PASSWORD",
        msg: "Incorrect admin password."
      });
    }

    loginAttempts.delete(ip);
    const sessionToken = createSessionToken(adminPassword);
    res.setHeader(
      "Set-Cookie",
      serializeSessionCookie(sessionToken, Math.floor(SESSION_TTL_MS / 1000), secure)
    );
    return res.status(200).json({ success: true, authenticated: true });
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ success: false, msg: "Method not allowed." });
  }

  const cookies = parseCookies(req.headers?.cookie);
  const sessionToken = cookies[COOKIE_NAME];
  if (!verifySessionToken(sessionToken, adminPassword)) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      code: "UNAUTHORIZED",
      msg: "Please sign in with your admin password."
    });
  }

  const vercelToken = process.env.VERCEL_TOKEN?.trim() || "";
  const projectId =
    process.env.VERCEL_PROJECT_ID?.trim() ||
    localProjectMeta.projectId ||
    localProjectMeta.projectName ||
    "";
  const teamId = process.env.VERCEL_TEAM_ID?.trim() || localProjectMeta.teamId || "";
  const teamSlug = process.env.VERCEL_TEAM_SLUG?.trim() || "";
  const dashboardUrl = "https://vercel.com/dashboard";

  const missing = [];
  if (!vercelToken) missing.push("VERCEL_TOKEN");
  if (!projectId) missing.push("VERCEL_PROJECT_ID");

  if (missing.length > 0) {
    return res.status(200).json({
      success: true,
      authenticated: true,
      configured: false,
      missing,
      projectMeta: {
        projectId: projectId || null,
        teamId: teamId || null
      },
      dashboardUrl,
      msg: `Set ${missing.join(" and ")} in your environment variables to stream live Vercel Web Analytics.`
    });
  }

  const requestedRange = getQueryParam(req, "range").trim().toLowerCase();
  const rangeKey = Object.prototype.hasOwnProperty.call(RANGE_CONFIG, requestedRange)
    ? requestedRange
    : "7d";
  const rangeSpec = RANGE_CONFIG[rangeKey];

  const nowMs = Date.now();
  const sinceMs = nowMs - rangeSpec.durationMs;
  const sinceIso = new Date(sinceMs).toISOString();
  const untilIso = new Date(nowMs).toISOString();

  const baseParams = {
    projectId,
    since: sinceIso,
    until: untilIso
  };
  if (teamId) {
    baseParams.teamId = teamId;
  } else if (teamSlug) {
    baseParams.slug = teamSlug;
  }

  try {
    const [
      totalsResult,
      timelineResult,
      pagesResult,
      referrersResult,
      countriesResult,
      devicesResult,
      browsersResult,
      osResult
    ] = await Promise.allSettled([
      queryVercelEndpoint("count", baseParams, vercelToken),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: rangeSpec.unit, limit: 100 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "requestPath", limit: 10 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "referrerHostname", limit: 10 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "country", limit: 10 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "deviceType", limit: 8 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "browserName", limit: 8 },
        vercelToken
      ),
      queryVercelEndpoint(
        "aggregate",
        { ...baseParams, by: "osName", limit: 8 },
        vercelToken
      )
    ]);

    // If the primary count call rejected (e.g., invalid VERCEL_TOKEN or wrong projectId/teamId), report cleanly.
    if (totalsResult.status === "rejected" && timelineResult.status === "rejected") {
      const err = totalsResult.reason;
      const status = err?.status === 401 || err?.status === 403 ? 502 : 502;
      return res.status(status).json({
        success: false,
        authenticated: true,
        configured: true,
        code: "VERCEL_UPSTREAM_ERROR",
        msg:
          err?.status === 401 || err?.status === 403
            ? "Vercel rejected VERCEL_TOKEN or project scope. Verify VERCEL_TOKEN, VERCEL_PROJECT_ID, and VERCEL_TEAM_ID."
            : err?.status === 404
              ? "Vercel project or Web Analytics dataset not found. Ensure Web Analytics is enabled in your Vercel dashboard."
              : "Unable to fetch metrics from Vercel Web Analytics API right now."
      });
    }

    const rawTotals =
      totalsResult.status === "fulfilled"
        ? totalsResult.value?.data ?? totalsResult.value ?? {}
        : {};
    const timelineRows =
      timelineResult.status === "fulfilled" ? extractRows(timelineResult.value) : [];
    const timeline = buildContinuousTimeline(timelineRows, sinceMs, nowMs, rangeSpec.unit);

    const summedTimeline = timeline.reduce(
      (acc, point) => ({
        visitors: acc.visitors + point.visitors,
        pageviews: acc.pageviews + point.pageviews
      }),
      { visitors: 0, pageviews: 0 }
    );

    const totalVisitors =
      Number(rawTotals?.visitors ?? rawTotals?.uniques) || summedTimeline.visitors;
    const totalPageviews =
      Number(rawTotals?.pageviews ?? rawTotals?.views ?? rawTotals?.total) ||
      summedTimeline.pageviews;

    const pages =
      pagesResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(pagesResult.value), "requestPath")
        : [];
    const referrers =
      referrersResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(referrersResult.value), "referrerHostname")
        : [];
    const countries =
      countriesResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(countriesResult.value), "country")
        : [];
    const devices =
      devicesResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(devicesResult.value), "deviceType")
        : [];
    const browsers =
      browsersResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(browsersResult.value), "browserName")
        : [];
    const operatingSystems =
      osResult.status === "fulfilled"
        ? normalizeDimensionRows(extractRows(osResult.value), "osName")
        : [];

    return res.status(200).json({
      success: true,
      authenticated: true,
      configured: true,
      range: rangeKey,
      rangeLabel: rangeSpec.label,
      unit: rangeSpec.unit,
      since: sinceIso,
      until: untilIso,
      fetchedAt: new Date(nowMs).toISOString(),
      projectMeta: {
        projectId,
        teamId: teamId || null
      },
      totals: {
        visitors: totalVisitors,
        pageviews: totalPageviews,
        viewsPerVisitor:
          totalVisitors > 0 ? Number((totalPageviews / totalVisitors).toFixed(2)) : 0
      },
      timeline,
      breakdowns: {
        pages,
        referrers,
        countries,
        devices,
        browsers,
        operatingSystems
      }
    });
  } catch (error) {
    console.error("Admin analytics fetch failed", { code: error?.code || "FETCH_FAILED" });
    return res.status(502).json({
      success: false,
      authenticated: true,
      configured: true,
      code: "VERCEL_FETCH_FAILED",
      msg: "Unable to reach Vercel Web Analytics API. Please try again shortly."
    });
  }
}
