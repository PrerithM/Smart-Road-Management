import worker, { getGradeAndQuality } from "./src/index.js";

// Helper for assertions
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`✅ PASS: ${message}`);
}

async function runTests() {
  console.log("🚀 Starting Automated Test Suite for WhatsApp Pothole Detection Bot...\n");

  // --- Test 1: getGradeAndQuality ---
  console.log("--- Testing PSI Grade Mapping ---");
  assert(getGradeAndQuality(0.5).grade === "AAA", "PSI 0.5 is AAA");
  assert(getGradeAndQuality(3).grade === "AA", "PSI 3 is AA");
  assert(getGradeAndQuality(7.5).grade === "A", "PSI 7.5 is A");
  assert(getGradeAndQuality(15).grade === "BBB", "PSI 15 is BBB");
  assert(getGradeAndQuality(25).grade === "BB", "PSI 25 is BB");
  assert(getGradeAndQuality(42).grade === "B", "PSI 42 is B");
  assert(getGradeAndQuality(60).grade === "CCC", "PSI 60 is CCC");
  assert(getGradeAndQuality(85).grade === "CC", "PSI 85 is CC");
  assert(getGradeAndQuality(120).grade === "C", "PSI 120 is C");

  // --- Mock Setup ---
  const store = new Map();
  const mockKv = {
    put: async (key, val) => store.set(key, val),
    get: async (key) => store.get(key) || null,
    delete: async (key) => store.delete(key),
    list: async (options) => {
      const keys = Array.from(store.keys())
        .filter(k => k.startsWith(options.prefix || ""))
        .map(name => ({ name }));
      return { keys };
    }
  };

  const env = {
    WHATSAPP_VERIFY_TOKEN: "test_token_123",
    WHATSAPP_PHONE_NUMBER_ID: "1199526806585552",
    WHATSAPP_ACCESS_TOKEN: "mock_access_token",
    GEMINI_API_KEY: "mock_gemini_key",
    POTHOLE_KV: mockKv
  };

  let sentMessages = [];
  globalThis.fetch = async (url, options) => {
    // Intercept Google Gemini API calls
    if (url.includes("generativelanguage.googleapis.com")) {
      return new Response(JSON.stringify({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                potholes: { low: 2, medium: 1, high: 0 },
                roadLengthMeters: 15,
                description: "Visual inspection reveals minor road distress."
              })
            }]
          }
        }]
      }), { status: 200 });
    }
    // Intercept WhatsApp Graph API calls
    if (url.includes("/messages")) {
      const body = JSON.parse(options.body);
      sentMessages.push(body.text.body);
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }
    // Intercept WhatsApp Image media download metadata & bytes
    if (url.includes("/123456")) {
      return new Response(JSON.stringify({ url: "https://example.com/media/download" }), { status: 200 });
    }
    if (url.includes("/media/download")) {
      return new Response(new ArrayBuffer(1024), { status: 200 });
    }
    return new Response("OK", { status: 200 });
  };

  let activePromises = [];
  const ctx = {
    waitUntil: (promise) => {
      activePromises.push(promise);
    }
  };

  async function simulateUserMessage(payload) {
    activePromises = [];
    sentMessages = []; // Reset list of sent messages for each simulated event
    const req = new Request("https://example.com/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await worker.fetch(req, env, ctx);
    await Promise.all(activePromises);
  }

  // --- Test 2: Webhook GET Verification ---
  console.log("\n--- Testing GET Webhook Verification ---");
  const validUrl = "https://example.com/webhook?hub.mode=subscribe&hub.verify_token=test_token_123&hub.challenge=hello_challenge";
  const validReq = new Request(validUrl, { method: "GET" });
  const validRes = await worker.fetch(validReq, env, {});
  assert(validRes.status === 200, "Valid verification returns 200 OK");
  assert(await validRes.text() === "hello_challenge", "Valid verification returns challenge");

  // --- Test 3: Command Router ---
  console.log("\n--- Testing POST Webhook Text Command Router ---");
  
  // Test hi / hello
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{ from: "1234567890", type: "text", text: { body: "hi" } }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Enhanced WhatsApp Pothole Detection Bot")), "Router 'hi' responds with welcome message");

  // Test help
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{ from: "1234567890", type: "text", text: { body: "help" } }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Pothole Bot Commands & Help")), "Router 'help' responds with help message");

  // Test grades
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{ from: "1234567890", type: "text", text: { body: "grades" } }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Pothole Severity Index (PSI) Grading Scale")), "Router 'grades' responds with grades info");

  // Test unknown command
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{ from: "1234567890", type: "text", text: { body: "invalidcommand" } }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Sorry, I didn't recognize that command")), "Router fallback message works");

  // --- Test 4: Location -> Image Flow ---
  console.log("\n--- Testing Location and Image Flow ---");

  // 4a. Send location
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{
      from: "1234567890",
      type: "location",
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        name: "San Francisco City Hall",
        address: "1 Dr Carlton B Goodlett Pl, San Francisco, CA 94102"
      }
    }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Location received!")), "Location confirmed");
  assert(sentMessages.some(msg => msg.includes("San Francisco City Hall")), "Location name is correct");

  // Check that location is stored in KV
  const pending = await mockKv.get("pending_loc:1234567890");
  assert(pending !== null, "Pending location stored in KV");
  const parsedPending = JSON.parse(pending);
  assert(parsedPending.latitude === 37.7749, "Correct latitude");

  // 4b. Send image
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{
      from: "1234567890",
      type: "image",
      image: { id: "123456", mime_type: "image/jpeg" }
    }] } }] }]
  });

  const combinedReport = sentMessages.join("\n");

  // Verify the report was printed using simplified template
  assert(combinedReport.includes("Road Quality & Assessment Report"), "Report template header matched");
  assert(combinedReport.includes("Location: San Francisco City Hall"), "Location is dynamically set in report");
  assert(combinedReport.includes("🔴 High Severity: 0"), "High severity count is correct");
  assert(combinedReport.includes("🟡 Medium Severity: 1"), "Medium severity count is correct");
  assert(combinedReport.includes("🟢 Low Severity: 2"), "Low severity count is correct");
  assert(combinedReport.includes("Contractor Rating: The company score has been degraded."), "Contractor rating degradation message matched");
  assert(combinedReport.includes("The potholes in the road will be fixed in 5 days."), "Repair notice is correct");

  // Check KV to ensure report was saved and pending location was cleared
  const cleared = await mockKv.get("pending_loc:1234567890");
  assert(cleared === null, "Pending location was cleared after image report processing");

  // --- Test 5: /report Summary command ---
  console.log("\n--- Testing POST Webhook 'report' Summary Command ---");
  await simulateUserMessage({
    entry: [{ changes: [{ value: { messages: [{ from: "1234567890", type: "text", text: { body: "report" } }] } }] }]
  });
  assert(sentMessages.some(msg => msg.includes("Company Infrastructure Performance Report")), "Report summary title matched");
  assert(sentMessages.some(msg => msg.includes("Total Inspections: 1")), "Count is correct");
  assert(sentMessages.some(msg => msg.includes("Low Severity: 2")), "Low count in summary correct");

  // --- Test 6: Web Dashboard Endpoints ---
  console.log("\n--- Testing HTTP Web Dashboard Endpoints ---");
  
  // 6a. GET /dashboard
  const dashReq = new Request("https://example.com/dashboard", { method: "GET" });
  const dashRes = await worker.fetch(dashReq, env, {});
  assert(dashRes.status === 200, "Dashboard returns 200 OK");
  assert(dashRes.headers.get("Content-Type").includes("text/html"), "Dashboard returns HTML content-type");
  const dashHtml = await dashRes.text();
  assert(dashHtml.includes("Road Maintenance"), "Dashboard HTML contains expected titles");

  // 6b. GET /api/reports
  const apiReportsReq = new Request("https://example.com/api/reports", { method: "GET" });
  const apiReportsRes = await worker.fetch(apiReportsReq, env, {});
  assert(apiReportsRes.status === 200, "API reports returns 200 OK");
  assert(apiReportsRes.headers.get("Content-Type").includes("application/json"), "API reports returns JSON content-type");
  const reportsList = await apiReportsRes.json();
  assert(reportsList.length > 0, "API reports returns at least one report");
  const targetReportId = reportsList[0].id;

  // 6c. POST /api/reports/resolve
  const resolveReq = new Request("https://example.com/api/reports/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: targetReportId })
  });
  const resolveRes = await worker.fetch(resolveReq, env, {});
  assert(resolveRes.status === 200, "Resolve API returns 200 OK");
  const resolveResult = await resolveRes.json();
  assert(resolveResult.success === true, "Resolve API response indicates success");
  assert(resolveResult.report.resolvedAt !== undefined, "Resolved report contains resolvedAt timestamp");

  // Re-fetch reports list to ensure it's marked resolved
  const checkRes = await worker.fetch(new Request("https://example.com/api/reports", { method: "GET" }), env, {});
  const checkList = await checkRes.json();
  const checkedReport = checkList.find(r => r.id === targetReportId);
  assert(checkedReport.resolvedAt !== null, "Report is now marked resolved in KV store");

  console.log("\n🎉 ALL TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests().catch(err => {
  console.error("\n❌ TEST SUITE FAILED:");
  console.error(err);
  process.exit(1);
});
