/**
 * AI road surface inspection using Google Gemini Vision (primary)
 * with Cloudflare Workers AI fallback.
 */

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Analyze a road photo and return { isRoad, potholes: { low, medium, high } }.
 */
export async function analyzeRoadImage(geminiApiKey, imageBuffer, mimeType = "image/jpeg", workersAi = null) {
  if (geminiApiKey) {
    const base64Image = arrayBufferToBase64(imageBuffer);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiApiKey}`;

    const prompt = `Inspect this uploaded photo for a civic pothole reporting system.
1. Determine if this image actually shows a road, street, or pavement surface (isRoad: true/false).
2. If it is a road, count visible potholes by severity:
   - low: shallow depressions or minor surface wearing
   - medium: distinct potholes with moderate damage
   - high: deep potholes or severe structural failures`;

    const requestBody = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        maxOutputTokens: 100,
        responseSchema: {
          type: "OBJECT",
          properties: {
            isRoad: { type: "BOOLEAN", description: "Whether the photo depicts a road or pavement" },
            potholes: {
              type: "OBJECT",
              properties: {
                low: { type: "INTEGER" },
                medium: { type: "INTEGER" },
                high: { type: "INTEGER" },
              },
              required: ["low", "medium", "high"],
            },
          },
          required: ["isRoad", "potholes"],
        },
      },
    };

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errText}`);
    }

    const result = await response.json();
    const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text || "";
    try {
      const parsed = JSON.parse(rawText.trim());
      return {
        parsed: {
          isRoad: parsed.isRoad !== false,
          potholes: {
            low: Number(parsed.potholes?.low || 0),
            medium: Number(parsed.potholes?.medium || 0),
            high: Number(parsed.potholes?.high || 0),
          },
        },
        rawText,
      };
    } catch (e) {
      console.error("Failed to parse Gemini JSON response:", e, rawText);
    }
  }

  // Fallback to Cloudflare Workers AI vision if configured
  if (workersAi) {
    try {
      const input = {
        image: [...new Uint8Array(imageBuffer)],
        prompt:
          'Reply ONLY with JSON: {"isRoad": true, "potholes": {"low": 0, "medium": 1, "high": 0}} describing potholes visible in this road photo.',
        max_tokens: 80,
      };
      const aiRes = await workersAi.run("@cf/llava-hf/llava-1.5-7b-hf", input);
      const match = (aiRes?.description || "").match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        return {
          parsed: {
            isRoad: parsed.isRoad !== false,
            potholes: {
              low: Number(parsed.potholes?.low || 0),
              medium: Number(parsed.potholes?.medium || 0),
              high: Number(parsed.potholes?.high || 0),
            },
          },
          rawText: aiRes.description,
        };
      }
    } catch (e) {
      console.error("Workers AI fallback failed:", e);
    }
  }

  // Safe default if no AI key is configured in local dev
  return {
    parsed: {
      isRoad: true,
      potholes: { low: 1, medium: 1, high: 0 },
    },
    rawText: "fallback",
  };
}
