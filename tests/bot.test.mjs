import worker, { computePotholeSeverity, getGradeAndQuality } from "../src/index.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`✅ PASS: ${message}`);
}

/**
 * Minimal in-memory mock for Cloudflare D1 used in automated tests.
 */
function createMockD1() {
  const tables = {
    contractors: [
      {
        id: "ctr-apex",
        name: "Apex Civil Works",
        code: "CTR-01",
        rating: "AA",
        score: 88.5,
        active_segments: 2,
        avg_resolution_days: 2.9,
        contact_email: "dispatch@apexcivil.example.com",
      },
    ],
    road_segments: [
      {
        id: "seg-mgroad",
        name: "MG Road & Central Business District",
        contractor_id: "ctr-apex",
        lat: 12.9756,
        lng: 77.6066,
        radius_km: 2.5,
        rating: "AA",
      },
    ],
    reports: [],
    report_contacts: [],
    report_timeline: [],
    rate_limits: [],
    sessions: [],
  };

  function makeStatement(sql) {
    let params = [];
    const stmt = {
      sql,
      bind(...args) {
        params = args;
        return stmt;
      },
      async first() {
        const { results } = await stmt.all();
        return results[0] || null;
      },
      async run() {
        await stmt.all();
        return { success: true };
      },
      async all() {
        const s = sql.trim().replace(/\s+/g, " ");
        if (s.startsWith("SELECT COUNT(*) as count FROM contractors")) {
          return { results: [{ count: tables.contractors.length }] };
        }
        if (s.startsWith("SELECT * FROM road_segments")) {
          return { results: tables.road_segments };
        }
        if (s.startsWith("SELECT * FROM rate_limits WHERE ip_hash = ?")) {
          return { results: tables.rate_limits.filter((r) => r.ip_hash === params[0]) };
        }
        if (s.startsWith("INSERT OR REPLACE INTO rate_limits")) {
          tables.rate_limits = tables.rate_limits.filter((r) => r.ip_hash !== params[0]);
          tables.rate_limits.push({ ip_hash: params[0], window_start: params[1], count: 1 });
          return { results: [] };
        }
        if (s.startsWith("SELECT id, status, severity, address, lat, lng, upvotes, created_at FROM reports")) {
          return { results: tables.reports.filter((r) => r.status !== "Fixed") };
        }
        if (s.startsWith("INSERT INTO reports")) {
          tables.reports.push({
            id: params[0],
            status: params[1],
            severity: params[2],
            psi: params[3],
            low_count: params[4],
            medium_count: params[5],
            high_count: params[6],
            is_road: params[7],
            lat: params[8],
            lng: params[9],
            address: params[10],
            note: params[11],
            image_key: params[12],
            contractor_id: params[13],
            segment_id: params[14],
            upvotes: params[15],
            ip_hash: params[16],
            created_at: params[17],
          });
          return { results: [] };
        }
        if (s.startsWith("INSERT INTO report_timeline")) {
          tables.report_timeline.push({
            id: tables.report_timeline.length + 1,
            report_id: params[0],
            status: params[1],
            title: params[2],
            detail: params[3],
            actor: params[4],
            created_at: params[5],
          });
          return { results: [] };
        }
        if (s.startsWith("INSERT INTO report_contacts")) {
          tables.report_contacts.push({
            report_id: params[0],
            email: params[1],
            created_at: params[2],
          });
          return { results: [] };
        }
        if (s.startsWith("SELECT r.*, c.name AS contractor_name")) {
          if (s.includes("WHERE r.id = ?")) {
            const r = tables.reports.find((x) => x.id === params[0]);
            return { results: r ? [{ ...r, contractor_name: "Apex Civil Works", contractor_code: "CTR-01", contractor_rating: "AA", segment_name: "MG Road" }] : [] };
          }
          return { results: tables.reports };
        }
        if (s.startsWith("SELECT id, status, title, detail, actor, created_at FROM report_timeline")) {
          return { results: tables.report_timeline.filter((t) => t.report_id === params[0]) };
        }
        if (s.startsWith("SELECT status, grade, psi, created_at, resolved_at FROM reports WHERE contractor_id = ?")) {
          return { results: tables.reports.filter((r) => r.contractor_id === params[0]) };
        }
        if (s.startsWith("INSERT INTO sessions")) {
          tables.sessions.push({ token: params[0], email: params[1], created_at: params[2], expires_at: params[3] });
          return { results: [] };
        }
        if (s.startsWith("SELECT * FROM sessions WHERE token = ?")) {
          return { results: tables.sessions.filter((x) => x.token === params[0]) };
        }
        if (s.startsWith("SELECT * FROM reports WHERE id = ?")) {
          return { results: tables.reports.filter((x) => x.id === params[0]) };
        }
        if (s.startsWith("UPDATE reports SET status = ?")) {
          const r = tables.reports.find((x) => x.id === params[4]);
          if (r) {
            r.status = params[0];
            r.verified_at = params[1];
            r.scheduled_at = params[2];
            r.resolved_at = params[3];
          }
          return { results: [] };
        }
        if (s.startsWith("SELECT email FROM report_contacts WHERE report_id = ?")) {
          return { results: tables.report_contacts.filter((c) => c.report_id === params[0]) };
        }
        return { results: [] };
      },
    };
    return stmt;
  }

  return {
    prepare: (sql) => makeStatement(sql),
    batch: async (stmts) => {
      for (const st of stmts) await st.run();
      return [];
    },
  };
}

async function runTests() {
  console.log("🚀 Starting Pothole Tracker Web API Test Suite...\n");

  // 1. PSI Grade Mapping
  assert(computePotholeSeverity(0, 0, 1) === "High", "High pothole count maps to High severity");
  assert(computePotholeSeverity(1, 2, 0) === "Medium", "Medium pothole count maps to Medium severity");
  assert(computePotholeSeverity(3, 0, 0) === "Low", "Low pothole count maps to Low severity");
  assert(getGradeAndQuality(1.0).grade === "AAA", "PSI 1.0 maps to AAA");
  assert(getGradeAndQuality(3.0).grade === "AA", "PSI 3.0 maps to AA");
  assert(getGradeAndQuality(7.5).grade === "A", "PSI 7.5 maps to A");
  assert(getGradeAndQuality(15.0).grade === "BBB", "PSI 15.0 maps to BBB");
  assert(getGradeAndQuality(60.0).grade === "CCC", "PSI 60.0 maps to CCC");
  assert(getGradeAndQuality(120.0).grade === "C", "PSI 120.0 maps to C");

  const r2Store = new Map();
  const env = {
    GEMINI_API_KEY: "mock_key",
    DASHBOARD_PASSWORD: "secret-password",
    POTHOLE_DB: createMockD1(),
    POTHOLE_R2: {
      put: async (key, buf) => r2Store.set(key, buf),
      get: async (key) => (r2Store.has(key) ? { body: r2Store.get(key), writeHttpMetadata: () => {} } : null),
    },
  };

  globalThis.fetch = async (url) => {
    if (String(url).includes("generativelanguage.googleapis.com")) {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ isRoad: true, potholes: { low: 1, medium: 2, high: 1 } }) }],
              },
            },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response("OK", { status: 200 });
  };

  const ctx = { waitUntil: () => {} };

  // 2. Health check
  const healthRes = await worker.fetch(new Request("https://example.com/health"), env, ctx);
  assert(healthRes.status === 200, "GET /health returns 200");

  // 3. Submit Report
  const form = new FormData();
  form.append("photo", new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" }), "road.jpg");
  form.append("lat", "12.9756");
  form.append("lng", "77.6066");
  form.append("address", "MG Road, Bengaluru");
  form.append("email", "citizen@example.com");

  const postRes = await worker.fetch(
    new Request("https://example.com/api/reports", { method: "POST", body: form }),
    env,
    ctx
  );
  assert(postRes.status === 201, "POST /api/reports returns 201");
  const created = await postRes.json();
  assert(created.report.severity === "High", "AI potholes (1 low, 2 med, 1 high) maps to High severity");
  assert(r2Store.size === 1, "Photo was stored in R2");

  // 4. Duplicate check
  const dupForm = new FormData();
  dupForm.append("photo", new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" }), "road.jpg");
  dupForm.append("lat", "12.9756");
  dupForm.append("lng", "77.6066");
  const dupRes = await worker.fetch(
    new Request("https://example.com/api/reports", { method: "POST", body: dupForm }),
    env,
    ctx
  );
  assert(dupRes.status === 409, "Nearby duplicate report returns 409 conflict");

  // 5. Auth & Status Update
  const loginRes = await worker.fetch(
    new Request("https://example.com/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ops@city.gov", password: "secret-password" }),
    }),
    env,
    ctx
  );
  assert(loginRes.status === 200, "POST /api/auth/login succeeds with valid password");
  const { token } = await loginRes.json();

  const patchRes = await worker.fetch(
    new Request(`https://example.com/api/reports/${created.report.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "Fixed" }),
    }),
    env,
    ctx
  );
  assert(patchRes.status === 200, "PATCH /api/reports/:id succeeds with admin token");
  const patched = await patchRes.json();
  assert(patched.report.status === "Fixed", "Report status updated to Fixed");

  console.log("\n🎉 All Pothole Tracker Web API tests passed!");
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
