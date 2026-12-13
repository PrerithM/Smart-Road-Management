/**
 * Cloudflare D1 (SQLite) & R2 database layer for Pothole Tracker Web.
 * - Pothole reports use Severity: High, Medium, Low
 * - Contractors / Companies use PSI Grades: AAA, AA, A, BBB, BB, B, CCC, CC, C
 */

const VALID_SEVERITIES = ["High", "Medium", "Low"];
const VALID_STATUSES = ["Reported", "Verified", "Scheduled", "Fixed"];

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Compute pothole report severity (High / Medium / Low) from detected counts.
 */
export function computePotholeSeverity(low = 0, medium = 0, high = 0) {
  if (high > 0) return "High";
  if (medium > 0) return "Medium";
  return "Low";
}

/**
 * Map a numeric PSI score (0-100+) or company rating score to the 9-tier PSI Grade:
 * AAA, AA, A, BBB, BB, B, CCC, CC, C.
 */
export function getGradeAndQuality(psi) {
  if (psi < 2) return { grade: "AAA", quality: "Exceptional" };
  if (psi < 5) return { grade: "AA", quality: "Excellent" };
  if (psi < 10) return { grade: "A", quality: "Good" };
  if (psi < 20) return { grade: "BBB", quality: "Adequate" };
  if (psi < 35) return { grade: "BB", quality: "Speculative" };
  if (psi < 50) return { grade: "B", quality: "Poor" };
  if (psi < 75) return { grade: "CCC", quality: "Very Poor" };
  if (psi < 100) return { grade: "CC", quality: "Extremely Poor" };
  return { grade: "C", quality: "Failed" };
}

/**
 * Map a numeric contractor accountability score (0-100, higher is better) to PSI Grade (AAA..C).
 */
export function scoreToRating(score) {
  if (score >= 94) return "AAA";
  if (score >= 87) return "AA";
  if (score >= 80) return "A";
  if (score >= 72) return "BBB";
  if (score >= 64) return "BB";
  if (score >= 55) return "B";
  if (score >= 45) return "CCC";
  if (score >= 35) return "CC";
  return "C";
}

export async function ensureSeeded(db) {
  if (!db) return;
  const existing = await db.prepare("SELECT COUNT(*) as count FROM contractors").first();
  if (existing && existing.count > 0) return;

  await db.batch([
    db.prepare(
      `INSERT OR IGNORE INTO contractors (id, name, code, rating, score, active_segments, avg_resolution_days, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind("ctr-apex", "Apex Civil Works", "CTR-01", "AA", 88.5, 2, 2.9, "dispatch@apexcivil.example.com"),
    db.prepare(
      `INSERT OR IGNORE INTO contractors (id, name, code, rating, score, active_segments, avg_resolution_days, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind("ctr-metro", "Metro Infra Paving", "CTR-02", "A", 81.0, 2, 4.1, "ops@metroinfra.example.com"),
    db.prepare(
      `INSERT OR IGNORE INTO contractors (id, name, code, rating, score, active_segments, avg_resolution_days, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind("ctr-kaveri", "Kaveri Roadways Ltd", "CTR-03", "BBB", 73.5, 1, 5.8, "repairs@kaveriroads.example.com"),
    db.prepare(
      `INSERT OR IGNORE INTO contractors (id, name, code, rating, score, active_segments, avg_resolution_days, contact_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind("ctr-deccan", "Deccan Asphalt Co", "CTR-04", "CC", 44.0, 1, 8.4, "support@deccanasphalt.example.com"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-indiranagar", "100 Feet Road & Indiranagar Corridor", "ctr-apex", 12.9784, 77.6408, 3.0, "AA"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-mgroad", "MG Road & Central Business District", "ctr-apex", 12.9756, 77.6066, 2.5, "AA"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-koramangala", "Koramangala 80 Feet Road & Inner Ring", "ctr-metro", 12.9352, 77.6245, 3.2, "A"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-kengeri", "Kengeri & Mysore Road Stretch", "ctr-metro", 12.8634, 77.4386, 4.0, "A"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-whitefield", "Whitefield Main Road & ITPL", "ctr-kaveri", 12.9698, 77.7500, 4.5, "BBB"),
    db.prepare(
      `INSERT OR IGNORE INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind("seg-bellandur", "Outer Ring Road — Bellandur Stretch", "ctr-deccan", 12.9279, 77.6762, 4.0, "CC"),
  ]);
}

export async function findNearestSegment(db, lat, lng) {
  await ensureSeeded(db);
  const { results } = await db.prepare("SELECT * FROM road_segments").all();
  if (!results || results.length === 0) return { segmentId: null, contractorId: null };

  let best = results[0];
  let bestDist = haversineKm(lat, lng, best.lat, best.lng);
  for (let i = 1; i < results.length; i++) {
    const d = haversineKm(lat, lng, results[i].lat, results[i].lng);
    if (d < bestDist) {
      best = results[i];
      bestDist = d;
    }
  }
  return { segmentId: best.id, contractorId: best.contractor_id, segmentName: best.name };
}

export async function findDuplicateReport(db, lat, lng, radiusMeters = 35) {
  const { results } = await db
    .prepare("SELECT id, status, severity, address, lat, lng, upvotes, created_at FROM reports WHERE status != 'Fixed' ORDER BY created_at DESC LIMIT 200")
    .all();

  if (!results) return null;
  for (const r of results) {
    const distMeters = haversineKm(lat, lng, r.lat, r.lng) * 1000;
    if (distMeters <= radiusMeters) {
      return { ...r, distanceMeters: Math.round(distMeters) };
    }
  }
  return null;
}

export async function createReport(db, r2, reportData, imageBuffer, mimeType = "image/jpeg") {
  await ensureSeeded(db);
  const id = reportData.id;
  let imageKey = null;

  if (r2 && imageBuffer) {
    const ext = mimeType.includes("png") ? "png" : mimeType.includes("webp") ? "webp" : "jpg";
    imageKey = `images/${id}.${ext}`;
    await r2.put(imageKey, imageBuffer, {
      httpMetadata: { contentType: mimeType },
    });
  }

  const { segmentId, contractorId } = await findNearestSegment(db, reportData.lat, reportData.lng);
  const now = new Date().toISOString();

  const statements = [
    db
      .prepare(
        `INSERT INTO reports (
          id, status, severity, psi, low_count, medium_count, high_count, is_road,
          lat, lng, address, note, image_key, contractor_id, segment_id, upvotes, ip_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        "Reported",
        reportData.severity,
        reportData.psi,
        reportData.lowCount || 0,
        reportData.mediumCount || 0,
        reportData.highCount || 0,
        reportData.isRoad === false ? 0 : 1,
        reportData.lat,
        reportData.lng,
        reportData.address,
        reportData.note || null,
        imageKey,
        contractorId,
        segmentId,
        1,
        reportData.ipHash || null,
        now
      ),
    db
      .prepare(
        `INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        "Reported",
        "Report submitted",
        `AI detected ${reportData.severity} severity road damage (PSI impact ${reportData.psi.toFixed(1)}).`,
        "citizen",
        now
      ),
  ];

  if (reportData.email) {
    statements.push(
      db
        .prepare("INSERT INTO report_contacts (report_id, email, created_at) VALUES (?, ?, ?)")
        .bind(id, reportData.email, now)
    );
  }

  await db.batch(statements);
  if (contractorId) {
    await recalculateContractorRating(db, contractorId);
  }

  return await getReportById(db, id);
}

export async function getReportById(db, id) {
  const row = await db
    .prepare(
      `SELECT r.*, c.name AS contractor_name, c.code AS contractor_code, c.rating AS contractor_rating,
              s.name AS segment_name
       FROM reports r
       LEFT JOIN contractors c ON r.contractor_id = c.id
       LEFT JOIN road_segments s ON r.segment_id = s.id
       WHERE r.id = ?`
    )
    .bind(id)
    .first();

  if (!row) return null;

  const timelineResult = await db
    .prepare("SELECT id, status, title, detail, actor, created_at FROM report_timeline WHERE report_id = ? ORDER BY id ASC")
    .bind(id)
    .all();

  return formatReportRow(row, timelineResult.results || []);
}

export async function upvoteReport(db, id) {
  const existing = await db.prepare("SELECT id, upvotes, status FROM reports WHERE id = ?").bind(id).first();
  if (!existing) return null;

  const now = new Date().toISOString();
  await db.batch([
    db.prepare("UPDATE reports SET upvotes = upvotes + 1 WHERE id = ?").bind(id),
    db
      .prepare("INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, existing.status, "Duplicate confirmation (+1)", "Another citizen confirmed this pothole.", "citizen", now),
  ]);

  return await getReportById(db, id);
}

export async function listReports(db, filters = {}) {
  await ensureSeeded(db);
  const conditions = [];
  const params = [];

  if (filters.status && VALID_STATUSES.includes(filters.status)) {
    conditions.push("r.status = ?");
    params.push(filters.status);
  }
  if (filters.severity && VALID_SEVERITIES.includes(filters.severity)) {
    conditions.push("r.severity = ?");
    params.push(filters.severity);
  }
  if (filters.contractorId) {
    conditions.push("r.contractor_id = ?");
    params.push(filters.contractorId);
  }
  if (filters.from) {
    conditions.push("r.created_at >= ?");
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push("r.created_at <= ?");
    params.push(filters.to);
  }
  if (filters.search) {
    conditions.push("(r.id LIKE ? OR r.address LIKE ? OR COALESCE(r.note, '') LIKE ?)");
    const q = `%${filters.search}%`;
    params.push(q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const page = Math.max(1, Number(filters.page || 1));
  const limit = Math.min(200, Math.max(1, Number(filters.limit || 50)));
  const offset = (page - 1) * limit;

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS total FROM reports r ${whereClause}`)
    .bind(...params)
    .first();

  const { results } = await db
    .prepare(
      `SELECT r.*, c.name AS contractor_name, c.code AS contractor_code, c.rating AS contractor_rating,
              s.name AS segment_name
       FROM reports r
       LEFT JOIN contractors c ON r.contractor_id = c.id
       LEFT JOIN road_segments s ON r.segment_id = s.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .bind(...params, limit, offset)
    .all();

  const reports = (results || []).map((row) => formatReportRow(row, undefined, Boolean(filters.publicOnly)));

  return {
    reports,
    total: countRow?.total || 0,
    page,
    limit,
  };
}

export async function updateReportStatus(db, id, status, actor = "city-ops", note = "") {
  if (!VALID_STATUSES.includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }
  const existing = await db.prepare("SELECT * FROM reports WHERE id = ?").bind(id).first();
  if (!existing) return null;

  const now = new Date().toISOString();
  const verifiedAt = status === "Verified" && !existing.verified_at ? now : existing.verified_at;
  const scheduledAt = status === "Scheduled" && !existing.scheduled_at ? now : existing.scheduled_at;
  const resolvedAt = status === "Fixed" && !existing.resolved_at ? now : status !== "Fixed" ? null : existing.resolved_at;

  const statusTitles = {
    Reported: "Marked as Reported",
    Verified: "Report verified by city team",
    Scheduled: "Repair crew scheduled",
    Fixed: "Pothole repaired & marked Fixed",
  };

  await db.batch([
    db
      .prepare(
        `UPDATE reports
         SET status = ?, verified_at = ?, scheduled_at = ?, resolved_at = ?
         WHERE id = ?`
      )
      .bind(status, verifiedAt, scheduledAt, resolvedAt, id),
    db
      .prepare("INSERT INTO report_timeline (report_id, status, title, detail, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, status, statusTitles[status], note || `Status updated to ${status}.`, actor, now),
  ]);

  if (existing.contractor_id) {
    await recalculateContractorRating(db, existing.contractor_id);
  }

  const contact = await db.prepare("SELECT email FROM report_contacts WHERE report_id = ?").bind(id).first();
  const report = await getReportById(db, id);
  return { report, contactEmail: contact?.email || null };
}

export async function bulkUpdateReports(db, ids, { status, contractorId, actor = "city-ops" }) {
  const updated = [];
  for (const id of ids) {
    if (contractorId) {
      await db.prepare("UPDATE reports SET contractor_id = ? WHERE id = ?").bind(contractorId, id).run();
    }
    if (status && VALID_STATUSES.includes(status)) {
      const res = await updateReportStatus(db, id, status, actor, "Bulk status update");
      if (res) updated.push(res);
    } else {
      const r = await getReportById(db, id);
      if (r) updated.push({ report: r, contactEmail: null });
    }
  }
  return updated;
}

export async function recalculateContractorRating(db, contractorId) {
  const { results } = await db
    .prepare("SELECT status, severity, psi, created_at, resolved_at FROM reports WHERE contractor_id = ?")
    .bind(contractorId)
    .all();

  if (!results || results.length === 0) return;

  let openHigh = 0;
  let openTotal = 0;
  let resolvedCount = 0;
  let totalResDays = 0;

  for (const r of results) {
    if (r.status === "Fixed") {
      resolvedCount++;
      if (r.resolved_at && r.created_at) {
        const diffDays = Math.max(0.1, (new Date(r.resolved_at) - new Date(r.created_at)) / (1000 * 60 * 60 * 24));
        totalResDays += diffDays;
      }
    } else {
      openTotal++;
      if (r.severity === "High") {
        openHigh++;
      }
    }
  }

  const avgDays = resolvedCount > 0 ? totalResDays / resolvedCount : 3.5;
  const resolutionRate = results.length > 0 ? resolvedCount / results.length : 1;
  const rawScore = 100 - openHigh * 9 - openTotal * 2.5 - Math.max(0, avgDays - 2) * 3 + resolutionRate * 8;
  const score = Math.max(15, Math.min(99, Number(rawScore.toFixed(1))));
  const rating = scoreToRating(score);

  await db
    .prepare("UPDATE contractors SET score = ?, rating = ?, avg_resolution_days = ? WHERE id = ?")
    .bind(score, rating, Number(avgDays.toFixed(1)), contractorId)
    .run();
}

export async function getStatsSummary(db, { from, to } = {}) {
  await ensureSeeded(db);
  const conditions = [];
  const params = [];
  if (from) {
    conditions.push("created_at >= ?");
    params.push(from);
  }
  if (to) {
    conditions.push("created_at <= ?");
    params.push(to);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const agg = await db
    .prepare(
      `SELECT
        COUNT(*) AS totalReports,
        SUM(CASE WHEN status != 'Fixed' THEN 1 ELSE 0 END) AS openReports,
        SUM(CASE WHEN status != 'Fixed' AND severity = 'High' THEN 1 ELSE 0 END) AS highSeverityReports,
        SUM(CASE WHEN status = 'Fixed' THEN 1 ELSE 0 END) AS resolvedReports,
        AVG(psi) AS avgPsi,
        AVG(CASE WHEN status = 'Fixed' AND resolved_at IS NOT NULL
          THEN (julianday(resolved_at) - julianday(created_at))
          ELSE NULL END) AS avgResolutionDays
      FROM reports ${where}`
    )
    .bind(...params)
    .first();

  const segmentsRow = await db.prepare("SELECT COUNT(*) AS count FROM road_segments").first();

  return {
    totalReports: agg?.totalReports || 0,
    openReports: agg?.openReports || 0,
    criticalReports: agg?.highSeverityReports || 0,
    resolvedReports: agg?.resolvedReports || 0,
    avgPsi: agg?.avgPsi != null ? Number(agg.avgPsi.toFixed(1)) : 0,
    avgResolutionDays: agg?.avgResolutionDays != null ? Number(agg.avgResolutionDays.toFixed(1)) : 0,
    segmentsCovered: segmentsRow?.count || 0,
  };
}

export async function getStatsTimeseries(db, days = 14) {
  await ensureSeeded(db);
  const { results } = await db
    .prepare(
      `SELECT
         substr(created_at, 1, 10) AS date,
         COUNT(*) AS reported,
         SUM(CASE WHEN status = 'Fixed' THEN 1 ELSE 0 END) AS fixed
       FROM reports
       WHERE created_at >= datetime('now', ?)
       GROUP BY substr(created_at, 1, 10)
       ORDER BY date ASC`
    )
    .bind(`-${Math.max(1, Math.min(90, days))} days`)
    .all();

  return results || [];
}

export async function getStatsBreakdown(db) {
  await ensureSeeded(db);
  const sevRows = await db.prepare("SELECT severity, COUNT(*) AS count FROM reports GROUP BY severity").all();
  const statusRows = await db.prepare("SELECT status, COUNT(*) AS count FROM reports GROUP BY status").all();

  const sevMap = new Map((sevRows.results || []).map((r) => [r.severity, r.count]));
  const statusMap = new Map((statusRows.results || []).map((r) => [r.status, r.count]));

  return {
    bySeverity: VALID_SEVERITIES.map((severity) => ({ severity, count: sevMap.get(severity) || 0 })),
    byStatus: VALID_STATUSES.map((status) => ({ status, count: statusMap.get(status) || 0 })),
  };
}

export async function listContractors(db) {
  await ensureSeeded(db);
  const { results } = await db
    .prepare(
      `SELECT c.*,
              COUNT(r.id) AS total_reports,
              SUM(CASE WHEN r.status != 'Fixed' THEN 1 ELSE 0 END) AS open_reports,
              SUM(CASE WHEN r.status = 'Fixed' THEN 1 ELSE 0 END) AS fixed_reports
       FROM contractors c
       LEFT JOIN reports r ON c.id = r.contractor_id
       GROUP BY c.id
       ORDER BY c.score DESC`
    )
    .all();

  return results || [];
}

export async function getContractorById(db, id) {
  await ensureSeeded(db);
  const contractor = await db.prepare("SELECT * FROM contractors WHERE id = ?").bind(id).first();
  if (!contractor) return null;

  const segments = await db
    .prepare(
      `SELECT s.*,
              COUNT(r.id) AS report_count,
              SUM(CASE WHEN r.status != 'Fixed' THEN 1 ELSE 0 END) AS open_count
       FROM road_segments s
       LEFT JOIN reports r ON s.id = r.segment_id
       WHERE s.contractor_id = ?
       GROUP BY s.id`
    )
    .bind(id)
    .all();

  const reports = await db
    .prepare(
      `SELECT r.*, s.name AS segment_name
       FROM reports r
       LEFT JOIN road_segments s ON r.segment_id = s.id
       WHERE r.contractor_id = ?
       ORDER BY r.created_at DESC
       LIMIT 30`
    )
    .bind(id)
    .all();

  return {
    ...contractor,
    segments: segments.results || [],
    reports: (reports.results || []).map((row) => formatReportRow(row)),
    formula:
      "Score = 100 − (9 × open high-severity reports) − (2.5 × total open reports) − (3 × max(0, avg repair days − 2)) + (8 × resolution rate)",
  };
}

export async function checkRateLimit(db, ipHash, maxPerHour = 12) {
  if (!db || !ipHash) return true;
  const nowSec = Math.floor(Date.now() / 1000);
  const windowSec = 3600;
  const existing = await db.prepare("SELECT * FROM rate_limits WHERE ip_hash = ?").bind(ipHash).first();

  if (!existing || nowSec - existing.window_start > windowSec) {
    await db
      .prepare("INSERT OR REPLACE INTO rate_limits (ip_hash, window_start, count) VALUES (?, ?, 1)")
      .bind(ipHash, nowSec)
      .run();
    return true;
  }

  if (existing.count >= maxPerHour) {
    return false;
  }

  await db.prepare("UPDATE rate_limits SET count = count + 1 WHERE ip_hash = ?").bind(ipHash).run();
  return true;
}

export async function createSession(db, email = "city-ops@city.gov") {
  const token = crypto.randomUUID() + "-" + crypto.randomUUID();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();
  await db
    .prepare("INSERT INTO sessions (token, email, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(token, email, now, expiresAt)
    .run();
  return { token, email, expiresAt };
}

export async function verifySession(db, token) {
  if (!db || !token) return null;
  const session = await db.prepare("SELECT * FROM sessions WHERE token = ?").bind(token).first();
  if (!session) return null;
  if (new Date(session.expires_at) < new Date()) {
    await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }
  return session;
}

export async function deleteSession(db, token) {
  if (!db || !token) return;
  await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
}

function formatReportRow(row, timeline, publicOnly = false) {
  // Keep 4 decimal places (~11m) on public map so pins match their real street location without stacking
  const lat = publicOnly ? Number(Number(row.lat).toFixed(4)) : Number(row.lat);
  const lng = publicOnly ? Number(Number(row.lng).toFixed(4)) : Number(row.lng);

  return {
    id: row.id,
    status: row.status,
    severity: row.severity || "Medium",
    psi: Number(row.psi || 0),
    potholes: {
      low: row.low_count || 0,
      medium: row.medium_count || 0,
      high: row.high_count || 0,
    },
    isRoad: row.is_road !== 0,
    lat,
    lng,
    address: row.address,
    note: publicOnly ? null : row.note || null,
    imageUrl: row.image_key ? `/api/images/${encodeURIComponent(row.image_key)}` : null,
    contractorId: row.contractor_id || null,
    contractorName: row.contractor_name || null,
    contractorCode: row.contractor_code || null,
    contractorRating: row.contractor_rating || null,
    segmentId: row.segment_id || null,
    segmentName: row.segment_name || null,
    upvotes: row.upvotes || 1,
    createdAt: row.created_at,
    verifiedAt: row.verified_at || null,
    scheduledAt: row.scheduled_at || null,
    resolvedAt: row.resolved_at || null,
    ...(timeline ? { timeline } : {}),
  };
}
