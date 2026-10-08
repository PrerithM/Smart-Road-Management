/**
 * Save a pothole report to KV storage and optionally its image to R2 storage.
 * @param {object} kv - Cloudflare KV Namespace binding
 * @param {object|null} r2 - Cloudflare R2 Bucket binding
 * @param {string} reportId - Unique ID for the report
 * @param {object} reportData - The report metadata and metadata analysis results
 * @param {ArrayBuffer|Buffer} [imageBuffer] - Optional raw image bytes to store in R2
 */
export async function saveReport(kv, r2, reportId, reportData, imageBuffer) {
  if (r2 && imageBuffer) {
    try {
      // Save image to R2 using the reportId as the key
      await r2.put(`images/${reportId}.jpg`, imageBuffer, {
        httpMetadata: { contentType: "image/jpeg" }
      });
      reportData.imageKey = `images/${reportId}.jpg`;
    } catch (e) {
      console.error("Failed to write image to R2:", e);
    }
  }

  // Save report JSON to KV
  await kv.put(`report:${reportId}`, JSON.stringify(reportData));
}

/**
 * Get a specific report from KV by ID.
 * @param {object} kv - Cloudflare KV Namespace binding
 * @param {string} reportId - The unique report ID
 * @returns {Promise<object|null>} The parsed report object or null
 */
export async function getReport(kv, reportId) {
  const data = await kv.get(`report:${reportId}`);
  return data ? JSON.parse(data) : null;
}

/**
 * Get all reports stored in KV.
 * @param {object} kv - Cloudflare KV Namespace binding
 * @param {number} [limit=50] - Maximum number of reports to return
 * @returns {Promise<Array<object>>} Array of report objects, sorted newest first
 */
export async function getAllReports(kv, limit = 50) {
  try {
    const listResult = await kv.list({ prefix: "report:" });
    const keys = listResult.keys;

    // Fetch all reports in parallel
    const reports = await Promise.all(
      keys.map(async (key) => {
        const val = await kv.get(key.name);
        return val ? JSON.parse(val) : null;
      })
    );

    // Filter nulls and sort descending by timestamp
    return reports
      .filter(Boolean)
      .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
      .slice(0, limit);
  } catch (e) {
    console.error("Failed to list/get reports from KV:", e);
    return [];
  }
}

/**
 * Get reports filtered by sender (wa_id).
 * @param {object} kv - Cloudflare KV Namespace binding
 * @param {string} waId - Sender's WhatsApp ID
 * @returns {Promise<Array<object>>} Array of report objects for this sender
 */
export async function getReportsBySender(kv, waId) {
  const all = await getAllReports(kv);
  return all.filter((r) => r.senderWaId === waId);
}

/**
 * Mark a report as resolved by adding a resolvedAt timestamp.
 * @param {object} kv - Cloudflare KV Namespace binding
 * @param {string} reportId - The unique report ID
 * @returns {Promise<object|null>} The updated report or null if not found
 */
export async function resolveReport(kv, reportId) {
  const report = await getReport(kv, reportId);
  if (!report) return null;
  report.resolvedAt = new Date().toISOString();
  await kv.put(`report:${reportId}`, JSON.stringify(report));
  return report;
}
