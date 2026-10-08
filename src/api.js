/**
 * Convert an ArrayBuffer to a Base64 string safely.
 * @param {ArrayBuffer} buffer - The image buffer
 * @returns {string} Base64 representation of the buffer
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
 * Send an image to Google Gemini AI to analyze road potholes.
 * @param {string} geminiApiKey - Google Gemini API Key
 * @param {ArrayBuffer} imageBuffer - Binary content of the image
 * @param {string} mimeType - The mime type of the image (e.g. 'image/jpeg')
 * @returns {Promise<object>} The structured analysis results and raw text response
 */
export async function analyzeRoadImage(geminiApiKey, imageBuffer, mimeType = "image/jpeg") {
  if (!geminiApiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const base64Image = arrayBufferToBase64(imageBuffer);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${geminiApiKey}`;

  const prompt = `Analyze this image of a road surface. Count the number of visible potholes by severity:
- 'low': shallow depressions or minor surface wearing.
- 'medium': distinct potholes with moderate damage.
- 'high': deep potholes or severe structural failures.`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 60,
      responseSchema: {
        type: "OBJECT",
        properties: {
          potholes: {
            type: "OBJECT",
            properties: {
              low: { type: "INTEGER", description: "Number of low severity potholes" },
              medium: { type: "INTEGER", description: "Number of medium severity potholes" },
              high: { type: "INTEGER", description: "Number of high severity potholes" }
            },
            required: ["low", "medium", "high"]
          }
        },
        required: ["potholes"]
      }
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errText}`);
  }

  const result = await response.json();
  let rawText = "";
  try {
    rawText = result.candidates[0].content.parts[0].text;
    return {
      parsed: JSON.parse(rawText.trim()),
      rawText: rawText
    };
  } catch (e) {
    console.error("Failed to parse Gemini JSON response:", e, result);
    return {
      parsed: {
        potholes: { low: 0, medium: 0, high: 0 }
      },
      rawText: rawText || JSON.stringify(result)
    };
  }
}

