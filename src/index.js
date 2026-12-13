import { analyzeRoadImage } from "./api.js";
import {
  computePotholeSeverity,
  getGradeAndQuality,
  findDuplicateReport,
  createReport,
  getReportById,
  upvoteReport,
  listReports,
  updateReportStatus,
  bulkUpdateReports,
  getStatsSummary,
  getStatsTimeseries,
  getStatsBreakdown,
  listContractors,
  getContractorById,
  checkRateLimit,
  createSession,
  verifySession,
  deleteSession,
} from "./db.js";
import { sendReportConfirmationEmail, sendStatusUpdateEmail } from "./email.js";

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

function jsonResponse(request, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

async function hashIp(ip) {
  const data = new TextEncoder().encode(ip || "unknown");
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function extractSessionToken(request) {
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/pt_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function requireAdmin(request, env) {
  const token = extractSessionToken(request);
  if (!token) return null;
  return await verifySession(env.POTHOLE_DB, token);
}

async function verifyTurnstile(secret, token, ip) {
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token, remoteip: ip || "" }),
  });
  const data = await res.json();
  return Boolean(data.success);
}

export { getGradeAndQuality, computePotholeSeverity };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    try {
      if (request.method === "GET" && path === "/health") {
        return jsonResponse(request, { ok: true, service: "pothole-tracker-web", database: "d1" });
      }

      if (request.method === "POST" && path === "/api/auth/login") {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || "ops@city.gov").trim();
        const password = String(body.password || "");
        const expected = env.DASHBOARD_PASSWORD || "pothole-admin-2026";

        if (!password || password !== expected) {
          return jsonResponse(request, { error: "Incorrect email or password." }, 401);
        }

        const session = await createSession(env.POTHOLE_DB, email);
        return jsonResponse(
          request,
          { ok: true, token: session.token, email: session.email, expiresAt: session.expiresAt },
          200,
          {
            "Set-Cookie": `pt_session=${encodeURIComponent(session.token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
          }
        );
      }

      if (request.method === "POST" && path === "/api/auth/logout") {
        const token = extractSessionToken(request);
        if (token) await deleteSession(env.POTHOLE_DB, token);
        return jsonResponse(request, { ok: true }, 200, {
          "Set-Cookie": "pt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
        });
      }

      if (request.method === "GET" && path === "/api/auth/me") {
        const session = await requireAdmin(request, env);
        if (!session) return jsonResponse(request, { authenticated: false }, 401);
        return jsonResponse(request, { authenticated: true, email: session.email });
      }

      if (request.method === "GET" && path.startsWith("/api/images/")) {
        const key = decodeURIComponent(path.replace("/api/images/", ""));
        if (!env.POTHOLE_R2) return jsonResponse(request, { error: "Image storage is not configured." }, 404);
        const obj = await env.POTHOLE_R2.get(key);
        if (!obj) return jsonResponse(request, { error: "Image not found." }, 404);
        const headers = new Headers(corsHeaders(request));
        obj.writeHttpMetadata(headers);
        headers.set("Cache-Control", "public, max-age=86400");
        return new Response(obj.body, { headers });
      }

      if (request.method === "GET" && path === "/api/stats/summary") {
        const summary = await getStatsSummary(env.POTHOLE_DB, {
          from: url.searchParams.get("from"),
          to: url.searchParams.get("to"),
        });
        return jsonResponse(request, summary, 200, { "Cache-Control": "public, max-age=30" });
      }

      if (request.method === "GET" && path === "/api/stats/timeseries") {
        const days = Number(url.searchParams.get("days") || 14);
        const series = await getStatsTimeseries(env.POTHOLE_DB, days);
        return jsonResponse(request, { series });
      }

      if (request.method === "GET" && (path === "/api/stats/breakdown" || path === "/api/stats/by-severity")) {
        const breakdown = await getStatsBreakdown(env.POTHOLE_DB);
        return jsonResponse(request, breakdown);
      }

      if (request.method === "GET" && path === "/api/contractors") {
        const contractors = await listContractors(env.POTHOLE_DB);
        return jsonResponse(request, { contractors });
      }

      if (request.method === "GET" && path.startsWith("/api/contractors/")) {
        const id = decodeURIComponent(path.replace("/api/contractors/", ""));
        const contractor = await getContractorById(env.POTHOLE_DB, id);
        if (!contractor) return jsonResponse(request, { error: "Contractor not found." }, 404);
        return jsonResponse(request, { contractor });
      }

      if (request.method === "GET" && path === "/api/reports") {
        const result = await listReports(env.POTHOLE_DB, {
          status: url.searchParams.get("status"),
          severity: url.searchParams.get("severity"),
          contractorId: url.searchParams.get("contractorId"),
          search: url.searchParams.get("search"),
          from: url.searchParams.get("from"),
          to: url.searchParams.get("to"),
          page: url.searchParams.get("page"),
          limit: url.searchParams.get("limit"),
          publicOnly: url.searchParams.get("public") === "true",
        });
        return jsonResponse(request, result);
      }

      if (request.method === "POST" && path === "/api/reports") {
        const ip = request.headers.get("CF-Connecting-IP") || "127.0.0.1";
        const ipHash = await hashIp(ip);
        const allowed = await checkRateLimit(env.POTHOLE_DB, ipHash, 15);
        if (!allowed) {
          return jsonResponse(request, { error: "Too many reports from this network. Please wait a bit and try again." }, 429);
        }

        let formData;
        try {
          formData = await request.formData();
        } catch {
          return jsonResponse(request, { error: "Invalid form submission. Please upload a photo and try again." }, 400);
        }

        const photo = formData.get("photo");
        const lat = Number(formData.get("lat"));
        const lng = Number(formData.get("lng"));
        const address = String(formData.get("address") || "").trim() || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        const note = String(formData.get("note") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const force = formData.get("force") === "true";
        const turnstileToken = String(formData.get("turnstileToken") || "");

        if (!photo || typeof photo === "string") {
          return jsonResponse(request, { error: "Please attach a road photo." }, 400);
        }
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return jsonResponse(request, { error: "Please select a valid location on the map." }, 400);
        }

        const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, ip);
        if (!turnstileOk) {
          return jsonResponse(request, { error: "Verification check failed. Please try again." }, 400);
        }

        if (!force) {
          const duplicate = await findDuplicateReport(env.POTHOLE_DB, lat, lng, 35);
          if (duplicate) {
            return jsonResponse(
              request,
              {
                error: "duplicate_nearby",
                message: "This pothole was already reported nearby.",
                duplicate,
              },
              409
            );
          }
        }

        const imageBuffer = await photo.arrayBuffer();
        const mimeType = photo.type || "image/jpeg";
        const aiResult = await analyzeRoadImage(env.GEMINI_API_KEY, imageBuffer, mimeType, env.AI);

        if (aiResult.parsed.isRoad === false) {
          return jsonResponse(
            request,
            {
              error: "not_a_road",
              message: "No road surface detected in this photo. Please take a clearer photo of the road.",
            },
            422
          );
        }

        const { low, medium, high } = aiResult.parsed.potholes;
        const total = low + medium + high;
        const psi = total === 0 ? 1.5 : low * 3 + medium * 14 + high * 32;
        const severity = computePotholeSeverity(low, medium, high);

        const reportId = `PT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        const report = await createReport(
          env.POTHOLE_DB,
          env.POTHOLE_R2,
          {
            id: reportId,
            severity,
            psi,
            lowCount: low,
            mediumCount: medium,
            highCount: high,
            isRoad: true,
            lat,
            lng,
            address,
            note,
            email: email || null,
            ipHash,
          },
          imageBuffer,
          mimeType
        );

        const baseAppUrl = env.PUBLIC_APP_URL || url.origin;
        const trackingUrl = `${baseAppUrl}/track?id=${encodeURIComponent(reportId)}`;

        if (email && ctx?.waitUntil) {
          ctx.waitUntil(
            sendReportConfirmationEmail(env, {
              to: email,
              reportId,
              severity,
              address,
              trackingUrl,
            })
          );
        }

        return jsonResponse(request, { report, trackingUrl }, 201);
      }

      if (request.method === "POST" && path.match(/^\/api\/reports\/[^/]+\/upvote$/)) {
        const id = decodeURIComponent(path.split("/")[3]);
        const updated = await upvoteReport(env.POTHOLE_DB, id);
        if (!updated) return jsonResponse(request, { error: "Report not found." }, 404);
        return jsonResponse(request, { report: updated });
      }

      if (request.method === "POST" && path === "/api/reports/bulk") {
        const session = await requireAdmin(request, env);
        if (!session) return jsonResponse(request, { error: "Sign in required." }, 401);

        const body = await request.json().catch(() => ({}));
        const ids = Array.isArray(body.ids) ? body.ids : [];
        if (ids.length === 0) return jsonResponse(request, { error: "Select at least one report." }, 400);

        const results = await bulkUpdateReports(env.POTHOLE_DB, ids, {
          status: body.status,
          contractorId: body.contractorId,
          actor: session.email,
        });

        const baseAppUrl = env.PUBLIC_APP_URL || url.origin;
        for (const item of results) {
          if (item.contactEmail && body.status && ctx?.waitUntil) {
            ctx.waitUntil(
              sendStatusUpdateEmail(env, {
                to: item.contactEmail,
                reportId: item.report.id,
                status: item.report.status,
                severity: item.report.severity,
                address: item.report.address,
                trackingUrl: `${baseAppUrl}/track?id=${encodeURIComponent(item.report.id)}`,
              })
            );
          }
        }

        return jsonResponse(request, { updated: results.map((r) => r.report) });
      }

      if (request.method === "GET" && path.startsWith("/api/reports/")) {
        const id = decodeURIComponent(path.replace("/api/reports/", ""));
        const report = await getReportById(env.POTHOLE_DB, id);
        if (!report) return jsonResponse(request, { error: "Report not found." }, 404);
        return jsonResponse(request, { report });
      }

      if (request.method === "PATCH" && path.startsWith("/api/reports/")) {
        const session = await requireAdmin(request, env);
        if (!session) return jsonResponse(request, { error: "Sign in required." }, 401);

        const id = decodeURIComponent(path.replace("/api/reports/", ""));
        const body = await request.json().catch(() => ({}));
        if (!body.status) return jsonResponse(request, { error: "Status is required." }, 400);

        const result = await updateReportStatus(env.POTHOLE_DB, id, body.status, session.email, body.note || "");
        if (!result) return jsonResponse(request, { error: "Report not found." }, 404);

        const baseAppUrl = env.PUBLIC_APP_URL || url.origin;
        if (result.contactEmail && ctx?.waitUntil) {
          ctx.waitUntil(
            sendStatusUpdateEmail(env, {
              to: result.contactEmail,
              reportId: result.report.id,
              status: result.report.status,
              severity: result.report.severity,
              address: result.report.address,
              trackingUrl: `${baseAppUrl}/track?id=${encodeURIComponent(result.report.id)}`,
            })
          );
        }

        return jsonResponse(request, { report: result.report });
      }

      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return jsonResponse(request, { error: "Not found." }, 404);
    } catch (err) {
      console.error("Worker error:", err);
      return jsonResponse(request, { error: "Something went wrong on the server. Please try again." }, 500);
    }
  },
};
