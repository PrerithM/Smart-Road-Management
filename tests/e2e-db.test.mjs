import { readFileSync } from "node:fs";
import { unstable_dev } from "wrangler";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`✅ PASS: ${message}`);
}

async function runE2ETests() {
  console.log("🚀 Starting Real-Database (D1 + R2) End-to-End Integration Tests...\n");

  const worker = await unstable_dev("src/index.js", {
    experimental: { disableExperimentalWarning: true },
    persist: true,
  });
  const baseUrl = `http://${worker.address}:${worker.port}`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert(healthRes.status === 200, "GET /health returns 200");
    const health = await healthRes.json();
    assert(health.database === "d1", "Worker reports D1 database");

    // 2. Verify migrated KV reports exist in real D1
    const listRes = await fetch(`${baseUrl}/api/reports?public=true&limit=50`);
    assert(listRes.status === 200, "GET /api/reports returns 200");
    const listData = await listRes.json();
    assert(listData.total >= 14, `D1 contains migrated KV reports (found ${listData.total})`);

    // 3. Stats & Contractors from real D1
    const sumRes = await fetch(`${baseUrl}/api/stats/summary`);
    assert(sumRes.status === 200, "GET /api/stats/summary returns 200");
    const sumData = await sumRes.json();
    assert(sumData.totalReports >= 14, `Stats summary reflects D1 reports (${sumData.totalReports})`);
    assert(sumData.segmentsCovered >= 6, `Stats summary reflects seeded road segments (${sumData.segmentsCovered})`);

    const ctrRes = await fetch(`${baseUrl}/api/contractors`);
    assert(ctrRes.status === 200, "GET /api/contractors returns 200");
    const ctrData = await ctrRes.json();
    assert(ctrData.contractors.length === 4, "D1 returns 4 seeded contractors");

    const ctrDetailRes = await fetch(`${baseUrl}/api/contractors/ctr-apex`);
    assert(ctrDetailRes.status === 200, "GET /api/contractors/ctr-apex returns 200");
    const ctrDetail = await ctrDetailRes.json();
    assert(ctrDetail.contractor.segments.length >= 2, "Contractor detail returns assigned road segments");

    // 4. Full Citizen Report Flow (POST /api/reports -> D1 + R2 -> GET /api/reports/:id -> GET /api/images/:key)
    const testLat = 12.96123;
    const testLng = 77.58123;
    const sampleRoadBytes = readFileSync("web/public/assets/figma/sample-road.png");
    const form = new FormData();
    form.append("photo", new Blob([sampleRoadBytes], { type: "image/png" }), "sample-road.png");
    form.append("lat", String(testLat));
    form.append("lng", String(testLng));
    form.append("address", "E2E Test Road, Bengaluru");
    form.append("note", "Automated E2E verification");
    form.append("email", "e2e@example.com");
    form.append("force", "true");

    const createRes = await fetch(`${baseUrl}/api/reports`, { method: "POST", body: form });
    assert(createRes.status === 201, "POST /api/reports creates report in D1 + R2 (201)");
    const created = await createRes.json();
    const reportId = created.report.id;
    assert(reportId.startsWith("PT-"), `Created report has valid ID (${reportId})`);
    assert(Boolean(created.report.imageUrl), "Created report has R2 imageUrl");

    // Verify R2 image retrieval
    const imgRes = await fetch(`${baseUrl}${created.report.imageUrl}`);
    assert(imgRes.status === 200, "GET /api/images/:key retrieves photo from real R2");

    // Verify D1 report retrieval + timeline
    const getRes = await fetch(`${baseUrl}/api/reports/${encodeURIComponent(reportId)}`);
    assert(getRes.status === 200, "GET /api/reports/:id retrieves report from real D1");
    const fetched = await getRes.json();
    assert(fetched.report.timeline.length >= 1, "Report has initial timeline entry in D1");

    // 5. Duplicate detection + Upvote (+1)
    const dupForm = new FormData();
    dupForm.append("photo", new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], { type: "image/jpeg" }), "dup.jpg");
    dupForm.append("lat", String(testLat));
    dupForm.append("lng", String(testLng));
    const dupRes = await fetch(`${baseUrl}/api/reports`, { method: "POST", body: dupForm });
    assert(dupRes.status === 409, "Nearby duplicate report triggers 409 from real D1");

    const upvoteRes = await fetch(`${baseUrl}/api/reports/${encodeURIComponent(reportId)}/upvote`, { method: "POST" });
    assert(upvoteRes.status === 200, "POST /api/reports/:id/upvote increments count in D1");
    const upvoted = await upvoteRes.json();
    assert(upvoted.report.upvotes === 2, "Report upvotes incremented to 2 in D1");

    // 6. Dashboard Auth + Status Update Flow
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ops@city.gov", password: process.env.DASHBOARD_PASSWORD || "pothole-admin-2026" }),
    });
    assert(loginRes.status === 200, "POST /api/auth/login creates real session in D1");
    const { token } = await loginRes.json();

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(meRes.status === 200, "GET /api/auth/me validates D1 session token");

    const patchRes = await fetch(`${baseUrl}/api/reports/${encodeURIComponent(reportId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: "Fixed", note: "E2E verified" }),
    });
    assert(patchRes.status === 200, "PATCH /api/reports/:id updates status in D1");
    const patched = await patchRes.json();
    assert(patched.report.status === "Fixed", "Report status is Fixed in D1");
    assert(patched.report.timeline.some((t) => t.status === "Fixed"), "Fixed timeline event persisted in D1");

    console.log("\n🎉 All Real-Database (D1 + R2) E2E Tests Passed!");
  } finally {
    await worker.stop();
  }
}

runE2ETests().catch((err) => {
  console.error("❌ E2E Test failed:", err);
  process.exit(1);
});
