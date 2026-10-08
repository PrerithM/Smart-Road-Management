import { analyzeRoadImage } from "./api.js";
import { saveReport, getAllReports, resolveReport } from "./db.js";
import { renderDashboard } from "./dashboard.js";

/**
 * Maps a numerical PSI score to a grade and quality level.
 * @param {number} psi - The Pothole Severity Index
 * @returns {object} The Grade and Quality Level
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. WhatsApp Webhook Verification or HTTP GET routes
    if (request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token");
      const challenge = url.searchParams.get("hub.challenge");

      if (mode === "subscribe") {
        if (token === env.WHATSAPP_VERIFY_TOKEN) {
          return new Response(challenge, { status: 200 });
        }
        return new Response("Forbidden", { status: 403 });
      }

      // Serve Dashboard UI
      if (url.pathname === "/" || url.pathname === "/dashboard") {
        return new Response(renderDashboard(), {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }

      // Serve API reports
      if (url.pathname === "/api/reports") {
        const reports = await getAllReports(env.POTHOLE_KV);
        return new Response(JSON.stringify(reports), {
          headers: { "Content-Type": "application/json" }
        });
      }

      return new Response("Not Found", { status: 404 });
    }

    // 2. POST requests: WhatsApp Incoming Events & Resolve API
    if (request.method === "POST") {
      // API to resolve a report
      if (url.pathname === "/api/reports/resolve") {
        try {
          const body = await request.json();
          const id = body.id;
          if (!id) {
            return new Response(JSON.stringify({ error: "Missing report ID" }), {
              status: 400,
              headers: { "Content-Type": "application/json" }
            });
          }
          const updated = await resolveReport(env.POTHOLE_KV, id);
          if (!updated) {
            return new Response(JSON.stringify({ error: "Report not found" }), {
              status: 404,
              headers: { "Content-Type": "application/json" }
            });
          }
          return new Response(JSON.stringify({ success: true, report: updated }), {
            headers: { "Content-Type": "application/json" }
          });
        } catch (e) {
          return new Response(JSON.stringify({ error: "Invalid request payload" }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }
      }

      let body;
      try {
        body = await request.json();
      } catch (e) {
        return new Response("Invalid JSON", { status: 400 });
      }

      // Check if it is a WhatsApp messaging event
      const entry = body.entry?.[0];
      const change = entry?.changes?.[0];
      const value = change?.value;

      if (!value || !value.messages || value.messages.length === 0) {
        // Not an incoming message (could be a status update)
        return new Response("OK", { status: 200 });
      }

      const message = value.messages[0];
      const from = message.from; // Sender's phone number
      const phoneId = value.metadata?.phone_number_id || env.WHATSAPP_PHONE_NUMBER_ID;
      const messageType = message.type;

      // Handle location message
      if (messageType === "location") {
        const loc = message.location;
        const lat = loc.latitude;
        const lon = loc.longitude;
        const name = loc.name || "";
        const address = loc.address || "";
        
        let locationString = "";
        if (name && address) {
          locationString = `${name} (${address})`;
        } else if (address) {
          locationString = address;
        } else if (name) {
          locationString = `${name} (${lat.toFixed(6)}, ${lon.toFixed(6)})`;
        } else {
          locationString = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
        }

        // Store pending location coordinates and string for this sender
        await env.POTHOLE_KV.put(`pending_loc:${from}`, JSON.stringify({
          latitude: lat,
          longitude: lon,
          locationString: locationString
        }), { expirationTtl: 3600 }); // Expire in 1 hour

        const confirmation = `📍 Location received!
Location: *${locationString}*
Coordinates: \`${lat}, ${lon}\`

Now, please send the image of the road/pothole to complete the report.`;
        ctx.waitUntil(sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, confirmation));
      }

      // Handle text command router
      if (messageType === "text") {
        const text = (message.text?.body || "").trim().toLowerCase();

        if (text === "hi" || text === "hello" || text === "/start") {
          const welcome = `Welcome to the *Enhanced WhatsApp Pothole Detection Bot*! 🚗🚧

I am an AI-powered assistant that inspects road conditions and grades maintenance quality using the Pothole Severity Index (PSI).

*How to use:*
1. Send your current location using WhatsApp location sharing.
2. Send an image of the road surface / pothole.
3. Use *help* to see all available commands and the PSI scoring rules.`;
          ctx.waitUntil(sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, welcome));
        } else if (text === "help" || text === "/help") {
          const helpMsg = `ℹ️ *Pothole Bot Commands & Help* ℹ️

Here are the commands you can use:
- *hi* / *hello* : Initialize bot and get welcome message.
- *help* : View this help guide.
- *grades* : View the PSI road grading scale.
- *report* : Request the latest road maintenance quality report.

*Image Analysis Flow:*
1. First, share your location.
2. Next, send the image of the road surface. I will analyze the image, calculate its PSI, tag it with your location, and save the report.`;
          ctx.waitUntil(sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, helpMsg));
        } else if (text === "grades" || text === "/grades") {
          const gradesMsg = `📋 *Pothole Severity Index (PSI) Grading Scale* 📋

PSI Score | Grade | Quality Level
-----------------------------------
0 - 2     | *AAA* | Exceptional
2 - 5     | *AA*  | Excellent
5 - 10    | *A*   | Good
10 - 20   | *BBB* | Adequate
20 - 35   | *BB*  | Speculative
35 - 50   | *B*   | Poor
50 - 75   | *CCC* | Very Poor
75 - 100  | *CC*  | Extremely Poor
100+      | *C*   | Failed

*Formula:*
PSI = (Low×1 + Medium×3 + High×10) ÷ Road Length`;
          ctx.waitUntil(sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, gradesMsg));
        } else if (text === "report" || text === "/report") {
          // Process report generation asynchronously or synchronously
          ctx.waitUntil((async () => {
            try {
              const reportSummary = await handleReportCommand(env.POTHOLE_KV);
              await sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, reportSummary);
            } catch (err) {
              console.error("Report Command Error:", err);
              await sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, "❌ Error retrieving performance summary.");
            }
          })());
        } else {
          const unknown = `Sorry, I didn't recognize that command. 
Type *help* to see a list of valid commands, or send your location followed by a road image for analysis.`;
          ctx.waitUntil(sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, unknown));
        }
      }

      // Handle image road inspection
      if (messageType === "image") {
        const imageId = message.image.id;
        const mimeType = message.image.mime_type || "image/jpeg";

        // Process image analysis in the background
        ctx.waitUntil((async () => {
          try {
            // Retrieve pending location
            const pendingLocJson = await env.POTHOLE_KV.get(`pending_loc:${from}`);
            const pendingLoc = pendingLocJson ? JSON.parse(pendingLocJson) : null;
            const locationStr = pendingLoc?.locationString || "Unknown Location / Coordinates Not Provided";
            
            // Delete the pending location so it doesn't leak into subsequent reports
            if (pendingLocJson) {
              await env.POTHOLE_KV.delete(`pending_loc:${from}`);
            }

            // 1. Let the user know we received the image and started processing
            await sendWhatsAppMessage(
              env.WHATSAPP_ACCESS_TOKEN,
              phoneId,
              from,
              "📥 Road image received! Analyzing potholes and calculating PSI score..."
            );

            // 2. Download the image bytes from WhatsApp Cloud API
            const imageBuffer = await downloadWhatsAppImage(env.WHATSAPP_ACCESS_TOKEN, imageId);

            // 3. Analyze the image with Google Gemini AI (gemini-3.1-flash-lite)
            const { parsed, rawText } = await analyzeRoadImage(env.GEMINI_API_KEY, imageBuffer, mimeType);

            // 4. Calculate PSI and Grading
            const potholes = parsed.potholes || { low: 0, medium: 0, high: 0 };
            const low = potholes.low || 0;
            const medium = potholes.medium || 0;
            const high = potholes.high || 0;
            const roadLength = 10;
            const psi = (low * 1 + medium * 3 + high * 10) / roadLength;
            const { grade, quality } = getGradeAndQuality(psi);
            const segmentMiles = (roadLength * 0.000621371).toFixed(3);
            const normalizedPsi = (psi * 1609.34).toFixed(2);

            const status = (high > 0 || medium > 0) ? "⚠️ Action Required" : "✅ Safe";

            // 5. Save report to database (KV and optionally R2)
            const reportId = `rep_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const reportData = {
              id: reportId,
              timestamp: new Date().toISOString(),
              senderWaId: from,
              location: locationStr,
              coordinates: pendingLoc ? { latitude: pendingLoc.latitude, longitude: pendingLoc.longitude } : null,
              potholes: { low, medium, high },
              roadLengthMeters: roadLength,
              segmentMiles,
              psi: Number(psi.toFixed(2)),
              normalizedPsi: Number(normalizedPsi),
              grade,
              qualityLevel: quality,
              description: "Pothole inspection report."
            };

            await saveReport(env.POTHOLE_KV, env.POTHOLE_R2, reportId, reportData, imageBuffer);

            const responseText = `🛣️ Road Quality & Assessment Report
Location: ${locationStr}
Status: ${status}

Potholes Detected:
🔴 High Severity: ${high}
🟡 Medium Severity: ${medium}
🟢 Low Severity: ${low}

Contractor Rating: The company score has been degraded.
The potholes in the road will be fixed in 5 days. Thank you for reporting it!`;

            await sendWhatsAppMessage(env.WHATSAPP_ACCESS_TOKEN, phoneId, from, responseText);
          } catch (error) {
            console.error("Image Processing Error:", error);
            // Truncate error message to prevent exceeding WhatsApp's 4096 character limit
            const truncatedErr = (error.message || "").substring(0, 3500);
            await sendWhatsAppMessage(
              env.WHATSAPP_ACCESS_TOKEN,
              phoneId,
              from,
              `❌ Failed to analyze image. ${truncatedErr}`
            );
          }
        })());
      }

      return new Response("OK", { status: 200 });
    }

    return new Response("Not Found", { status: 404 });
  }
};

/**
 * Fetch and download image binary data from WhatsApp Graph API.
 * @param {string} token - WhatsApp Access Token
 * @param {string} imageId - WhatsApp image ID
 * @returns {Promise<ArrayBuffer>} Raw image bytes
 */
async function downloadWhatsAppImage(token, imageId) {
  const metaUrl = `https://graph.facebook.com/v20.0/${imageId}`;
  const metaResponse = await fetch(metaUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!metaResponse.ok) {
    const errText = await metaResponse.text();
    throw new Error(`Failed to fetch WhatsApp image metadata: ${metaResponse.status} - ${errText}`);
  }

  const metaData = await metaResponse.json();
  const imageUrl = metaData.url;

  if (!imageUrl) {
    throw new Error("No URL found in WhatsApp image metadata");
  }

  const imageResponse = await fetch(imageUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!imageResponse.ok) {
    throw new Error(`Failed to download image bytes from WhatsApp storage: ${imageResponse.status}`);
  }

  return await imageResponse.arrayBuffer();
}

/**
 * Send a text message to a user via WhatsApp Cloud API.
 * @param {string} token - WhatsApp Access Token
 * @param {string} phoneId - WhatsApp Phone Number ID
 * @param {string} recipient - Recipient's phone number
 * @param {string} bodyText - Text content of the message
 */
async function sendWhatsAppMessage(token, phoneId, recipient, bodyText) {
  const url = `https://graph.facebook.com/v20.0/${phoneId}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "text",
      text: {
        preview_url: false,
        body: bodyText
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("WhatsApp Send Error:", response.status, errText);
    throw new Error(`Failed to send WhatsApp message: ${response.status} - ${errText}`);
  }
}

/**
 * Compile and format a summary of latest road performance reports.
 * @param {object} kv - Cloudflare KV Namespace binding
 * @returns {Promise<string>} Formatted report text
 */
async function handleReportCommand(kv) {
  const reports = await getAllReports(kv);
  if (reports.length === 0) {
    return `📈 *Company Performance Summary* 📈

No road inspection reports have been filed yet. Submit a road image to generate the first report!`;
  }

  const totalReports = reports.length;
  let totalLow = 0;
  let totalMedium = 0;
  let totalHigh = 0;
  let totalPsi = 0;

  const gradeCounts = {};

  for (const r of reports) {
    totalLow += r.potholes?.low || 0;
    totalMedium += r.potholes?.medium || 0;
    totalHigh += r.potholes?.high || 0;
    totalPsi += r.psi || 0;

    const grade = r.grade || "C";
    gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;
  }

  const avgPsi = totalPsi / totalReports;
  const overallGradeInfo = getGradeAndQuality(avgPsi);

  let gradeDistribution = "";
  // Sort grades alphabetically or by importance
  const possibleGrades = ["AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C"];
  for (const grade of possibleGrades) {
    const count = gradeCounts[grade] || 0;
    if (count > 0) {
      const pct = ((count / totalReports) * 100).toFixed(0);
      gradeDistribution += `- ${grade}: ${count} (${pct}%)\n`;
    }
  }

  return `📊 *Company Infrastructure Performance Report* 📊

*System Summary:*
- Total Inspections: ${totalReports}
- Overall Infrastructure Grade: *${overallGradeInfo.grade}* (${overallGradeInfo.quality})
- Average Pothole Severity Index (PSI): *${avgPsi.toFixed(2)}*

*Pothole Totals:*
- Low Severity: ${totalLow}
- Medium Severity: ${totalMedium}
- High Severity: ${totalHigh}

*Grade Distribution:*
${gradeDistribution.trim()}

_Thank you for helping keep our roads safe!_`;
}
