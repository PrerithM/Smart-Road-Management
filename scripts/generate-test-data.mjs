import { writeFileSync } from "node:fs";

const SEGMENTS = [
  { id: "seg-indiranagar", contractorId: "ctr-apex", area: "100 Feet Road, Indiranagar", lat: 12.9784, lng: 77.6408 },
  { id: "seg-mgroad", contractorId: "ctr-apex", area: "MG Road, Central Bengaluru", lat: 12.9756, lng: 77.6066 },
  { id: "seg-koramangala", contractorId: "ctr-metro", area: "80 Feet Road, Koramangala", lat: 12.9352, lng: 77.6245 },
  { id: "seg-kengeri", contractorId: "ctr-metro", area: "Mysore Road, Kengeri", lat: 12.8634, lng: 77.4386 },
  { id: "seg-whitefield", contractorId: "ctr-kaveri", area: "ITPL Main Road, Whitefield", lat: 12.9698, lng: 77.7500 },
  { id: "seg-krpuram", contractorId: "ctr-kaveri", area: "Old Madras Road, KR Puram", lat: 13.0012, lng: 77.6953 },
  { id: "seg-bellandur", contractorId: "ctr-deccan", area: "Outer Ring Road, Bellandur", lat: 12.9279, lng: 77.6762 },
  { id: "seg-marathahalli", contractorId: "ctr-deccan", area: "Marathahalli Bridge", lat: 12.9592, lng: 77.6974 },
  { id: "seg-jayanagar", contractorId: "ctr-nandi", area: "4th Block, Jayanagar", lat: 12.9250, lng: 77.5938 },
  { id: "seg-malleswaram", contractorId: "ctr-karnataka", area: "Sampige Road, Malleswaram", lat: 13.0031, lng: 77.5643 },
  { id: "seg-hsr", contractorId: "ctr-vidhana", area: "27th Main Road, HSR Layout", lat: 12.9116, lng: 77.6389 },
  { id: "seg-jpnagar", contractorId: "ctr-sahara", area: "Bannerghatta Link, JP Nagar", lat: 12.9063, lng: 77.5857 },
  { id: "seg-banashankari", contractorId: "ctr-tungabhadra", area: "Ring Road, Banashankari", lat: 12.9255, lng: 77.5468 },
  { id: "seg-hebbal", contractorId: "ctr-malnad", area: "Bellary Road, Hebbal", lat: 13.0358, lng: 77.5970 },
  { id: "seg-ecity", contractorId: "ctr-varthur", area: "Hosur Road, Electronic City", lat: 12.8452, lng: 77.6602 },
  { id: "seg-yelahanka", contractorId: "ctr-yelahanka", area: "New Town Main Road, Yelahanka", lat: 13.1007, lng: 77.5963 },
  { id: "seg-peenya", contractorId: "ctr-peenya", area: "Tumkur Road, Peenya", lat: 13.0285, lng: 77.5197 },
  { id: "seg-rajajinagar", contractorId: "ctr-peenya", area: "Dr Rajkumar Road, Rajajinagar", lat: 12.9982, lng: 77.5530 },
];

const LANDMARKS = [
  "Near Metro Station",
  "Opposite Bus Stop",
  "Service Lane",
  "Signal Junction",
  "Main Cross",
  "Underpass Entry",
  "Flyover Ramp",
  "School Zone",
];

const NOTES = {
  High: [
    "Deep crater across the left lane forcing two-wheelers to swerve.",
    "Water-filled structural pothole with crumbling asphalt edges.",
    "Severe road depression near bus bay causing traffic bottlenecks.",
  ],
  Medium: [
    "Moderate surface wearing and distinct pothole in mid-lane.",
    "Broken patch near drainage grate, needs asphalt fill.",
    "Uneven tarmac with two medium depressions.",
  ],
  Low: [
    "Shallow surface cracking and early-stage wearing.",
    "Minor edge depression along the curb.",
    "Small surface wear near pedestrian crossing.",
  ],
};

function sqlStr(val) {
  if (val === null || val === undefined) return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function main() {
  const statements = [];
  const now = Date.now();

  for (let i = 1; i <= 100; i++) {
    const seg = SEGMENTS[(i * 7) % SEGMENTS.length];
    const id = `PT-2026-S${String(i).padStart(4, "0")}`;

    // Deterministic spread within ~1.4 km of segment center
    const angle = (i * 137.5 * Math.PI) / 180;
    const radius = 0.002 + ((i % 7) * 0.0018);
    const lat = Number((seg.lat + Math.cos(angle) * radius).toFixed(5));
    const lng = Number((seg.lng + Math.sin(angle) * radius).toFixed(5));

    // Severity distribution: ~30% High, ~45% Medium, ~25% Low
    const sevRoll = i % 20;
    const severity = sevRoll < 6 ? "High" : sevRoll < 15 ? "Medium" : "Low";
    const highCount = severity === "High" ? 1 + (i % 2) : 0;
    const mediumCount = severity === "Medium" ? 1 + (i % 2) : severity === "High" ? 1 : 0;
    const lowCount = 1 + (i % 3);
    const psi = Number((lowCount * 3 + mediumCount * 14 + highCount * 32).toFixed(1));

    // Status distribution across last 28 days
    const statusRoll = i % 10;
    const status =
      statusRoll < 3 ? "Reported" : statusRoll < 5 ? "Verified" : statusRoll < 7 ? "Scheduled" : "Fixed";

    const daysAgo = (i * 3) % 28;
    const createdAt = new Date(now - daysAgo * 86400000 - (i % 12) * 3600000).toISOString();
    const verifiedAt =
      status !== "Reported"
        ? new Date(new Date(createdAt).getTime() + 18 * 3600000).toISOString()
        : null;
    const scheduledAt =
      status === "Scheduled" || status === "Fixed"
        ? new Date(new Date(createdAt).getTime() + 42 * 3600000).toISOString()
        : null;
    const resolvedAt =
      status === "Fixed"
        ? new Date(new Date(createdAt).getTime() + (2 + (i % 5)) * 86400000).toISOString()
        : null;

    const landmark = LANDMARKS[i % LANDMARKS.length];
    const address = `${landmark}, ${seg.area}`;
    const noteList = NOTES[severity];
    const note = noteList[i % noteList.length];
    const imageKey = `images/${id}.jpg`;
    const upvotes = 1 + (i % 6);

    statements.push(
      `INSERT INTO reports (id, status, severity, psi, low_count, medium_count, high_count, is_road, lat, lng, address, note, image_key, contractor_id, segment_id, upvotes, created_at, verified_at, scheduled_at, resolved_at) VALUES (${sqlStr(id)}, ${sqlStr(status)}, ${sqlStr(severity)}, ${psi}, ${lowCount}, ${mediumCount}, ${highCount}, 1, ${lat}, ${lng}, ${sqlStr(address)}, ${sqlStr(note)}, ${sqlStr(imageKey)}, ${sqlStr(seg.contractorId)}, ${sqlStr(seg.id)}, ${upvotes}, ${sqlStr(createdAt)}, ${sqlStr(verifiedAt)}, ${sqlStr(scheduledAt)}, ${sqlStr(resolvedAt)}) ON CONFLICT(id) DO UPDATE SET image_key = excluded.image_key;`
    );

    statements.push(
      `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(id)}, 'Reported', 'Report submitted', ${sqlStr(`AI detected ${severity} severity road damage.`)}, 'citizen', ${sqlStr(createdAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(id)} AND status = 'Reported');`
    );

    if (verifiedAt) {
      statements.push(
        `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(id)}, 'Verified', 'Report verified by city team', 'Confirmed for maintenance queue.', 'city-ops', ${sqlStr(verifiedAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(id)} AND status = 'Verified');`
      );
    }
    if (scheduledAt) {
      statements.push(
        `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(id)}, 'Scheduled', 'Repair crew scheduled', 'Assigned to road segment contractor.', 'city-ops', ${sqlStr(scheduledAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(id)} AND status = 'Scheduled');`
      );
    }
    if (resolvedAt) {
      statements.push(
        `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) SELECT ${sqlStr(id)}, 'Fixed', 'Pothole repaired & marked Fixed', 'Surface patched and inspected.', 'city-ops', ${sqlStr(resolvedAt)} WHERE NOT EXISTS (SELECT 1 FROM report_timeline WHERE report_id = ${sqlStr(id)} AND status = 'Fixed');`
      );
    }
  }

  writeFileSync("seed-100.sql", statements.join("\n") + "\n", "utf8");
  console.log("✅ Generated seed-100.sql with 100 road pothole reports.");
}

main();
