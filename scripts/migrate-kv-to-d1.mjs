import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const KV_NAMESPACE_ID = "a28669e7368d456a9fdaf7d1b2a631b5";

const SEGMENTS = [
  { id: "seg-indiranagar", contractorId: "ctr-apex", lat: 12.9784, lng: 77.6408 },
  { id: "seg-mgroad", contractorId: "ctr-apex", lat: 12.9756, lng: 77.6066 },
  { id: "seg-koramangala", contractorId: "ctr-metro", lat: 12.9352, lng: 77.6245 },
  { id: "seg-kengeri", contractorId: "ctr-metro", lat: 12.8634, lng: 77.4386 },
  { id: "seg-whitefield", contractorId: "ctr-kaveri", lat: 12.9698, lng: 77.7500 },
  { id: "seg-bellandur", contractorId: "ctr-deccan", lat: 12.9279, lng: 77.6762 },
];

function extractCoordinates(r, index) {
  if (Number.isFinite(Number(r.lat)) && Number.isFinite(Number(r.lon ?? r.lng))) {
    return { lat: Number(r.lat), lng: Number(r.lon ?? r.lng) };
  }
  const addr = String(r.locationString || r.address || r.location || "");
  const coordMatch = addr.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (coordMatch) {
    return { lat: Number(coordMatch[1]), lng: Number(coordMatch[2]) };
  }
  // Small deterministic offset so distinct reports at the same landmark don't stack on 1 pixel
  const jitterLat = ((index % 5) - 2) * 0.0008;
  const jitterLng = ((Math.floor(index / 3) % 5) - 2) * 0.0008;

  if (/kengeri|christ university|kolimane|body mechanics|560074/i.test(addr)) {
    return { lat: 12.8634 + jitterLat, lng: 77.4386 + jitterLng };
  }
  if (/kumbalgodu|pai and pai/i.test(addr)) {
    return { lat: 12.8849 + jitterLat, lng: 77.4482 + jitterLng };
  }
  if (/cafe mingos/i.test(addr)) {
    return { lat: 12.9719 + jitterLat, lng: 77.6012 + jitterLng };
  }
  return { lat: 12.9716 + jitterLat, lng: 77.5946 + jitterLng };
}

function extractPotholes(r) {
  let low = Number(r.potholes?.low || 0);
  let medium = Number(r.potholes?.medium || 0);
  let high = Number(r.potholes?.high || 0);
  let note = r.description || null;

  if (low + medium + high === 0 && typeof r.description === "string" && r.description.includes('"potholes"')) {
    try {
      const jsonMatch = r.description.match(/\{[\s\S]*"potholes"[\s\S]*?\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        low = Number(parsed.potholes?.low || 0);
        medium = Number(parsed.potholes?.medium || 0);
        high = Number(parsed.potholes?.high || 0);
        if (parsed.description) note = parsed.description;
      }
    } catch {}
  }
  if (note && note.startsWith("Analysis completed, but failed to parse")) {
    note = "Road surface inspection report.";
  }
  const severity = high > 0 ? "High" : medium > 0 ? "Medium" : "Low";
  const psi = Number(r.psi || (low * 3 + medium * 14 + high * 32) || 1.5);
  return { low, medium, high, severity, psi, note };
}

function sqlStr(val) {
  if (val === null || val === undefined) return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function nearestSegment(lat, lng) {
  let best = SEGMENTS[0];
  let bestD = Math.hypot(lat - best.lat, lng - best.lng);
  for (const s of SEGMENTS.slice(1)) {
    const d = Math.hypot(lat - s.lat, lng - s.lng);
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

function main() {
  console.log("📦 Fetching keys from Cloudflare KV...");
  const listJson = execFileSync(
    "npx",
    ["wrangler", "kv", "key", "list", `--namespace-id=${KV_NAMESPACE_ID}`, "--remote"],
    { encoding: "utf8" }
  );
  const keys = JSON.parse(listJson).filter((k) => k.name.startsWith("report:"));
  console.log(`Found ${keys.length} report keys in KV.`);

  const statements = [];
  keys.forEach((key, idx) => {
    const raw = execFileSync(
      "npx",
      ["wrangler", "kv", "key", "get", `--namespace-id=${KV_NAMESPACE_ID}`, "--remote", key.name],
      { encoding: "utf8" }
    );
    const r = JSON.parse(raw);
    const { lat, lng } = extractCoordinates(r, idx);
    const seg = nearestSegment(lat, lng);
    const { low, medium, high, severity, psi, note } = extractPotholes(r);
    const status = r.resolvedAt ? "Fixed" : "Reported";
    const address = r.locationString || r.address || r.location || "Bengaluru, Karnataka";
    const createdAt = r.timestamp || new Date().toISOString();
    const resolvedAt = r.resolvedAt || null;

    statements.push(
      `INSERT OR REPLACE INTO reports (id, status, severity, psi, low_count, medium_count, high_count, is_road, lat, lng, address, note, image_key, contractor_id, segment_id, upvotes, created_at, resolved_at) VALUES (${sqlStr(r.id)}, ${sqlStr(status)}, ${sqlStr(severity)}, ${psi}, ${low}, ${medium}, ${high}, 1, ${lat}, ${lng}, ${sqlStr(address)}, ${sqlStr(note)}, ${sqlStr(r.imageKey || null)}, ${sqlStr(seg.contractorId)}, ${sqlStr(seg.id)}, 1, ${sqlStr(createdAt)}, ${sqlStr(resolvedAt)});`
    );

    statements.push(
      `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(r.id)}, 'Reported', 'Report submitted', ${sqlStr(`AI detected ${severity} severity road damage.`)}, 'system', ${sqlStr(createdAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(r.id)});`
    );

    if (resolvedAt) {
      statements.push(
        `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(r.id)}, 'Fixed', 'Pothole repaired & marked Fixed', 'Resolved in legacy tracker.', 'city-ops', ${sqlStr(resolvedAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(r.id)} AND status = 'Fixed');`
      );
    }
  });

  writeFileSync("migrated-kv.sql", statements.join("\n") + "\n", "utf8");
  console.log(`✅ Generated migrated-kv.sql with ${keys.length} reports.`);
}

main();
