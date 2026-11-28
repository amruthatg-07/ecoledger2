
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function detectSpecies(imageBuffer, mimeType) {
    const result = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
            {
                inlineData: {
                    data: imageBuffer.toString("base64"),
                    mimeType: mimeType
                }
            },
            {
                text: `Identify the animal in this wildlife photograph.

Return:
1. Most likely species name.
2. Common name.
3. Confidence level: High, Medium, or Low.

If no animal is visible, clearly say "No animal detected".
Do not invent a species if the image is unclear.`
            }
        ]
    });

    return result.text;
}

module.exports = detectSpecies;
