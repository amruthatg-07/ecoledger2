const { GoogleGenAI } = require("@google/genai");

function parseJson(text) {
    const raw = String(text || "").trim();
    try { return JSON.parse(raw); } catch (_) {}
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
        try { return JSON.parse(match[0]); } catch (_) {}
    }
    throw new Error("AI returned an unreadable identification result");
}

async function identifyWildlife({ image, audio, drawing, description = "", enteredSpecies = "" }) {
    if (!process.env.GEMINI_API_KEY) {
        return {
            status: "not_configured", commonName: "", scientificName: "", confidence: "unknown",
            explanation: "AI identification is not configured. An administrator can still review the submitted evidence.",
            authenticityWarning: "Automated authenticity analysis was not available. Review original evidence manually.", checkedAt: new Date()
        };
    }

    const parts = [];
    for (const file of [image, audio, drawing]) {
        if (file && file.buffer && file.mimetype) {
            parts.push({ inlineData: { data: file.buffer.toString("base64"), mimeType: file.mimetype } });
        }
    }
    parts.push({ text: `You are assisting a wildlife sighting review system. Examine the supplied wildlife evidence and the contributor's notes. Do not claim certainty where evidence is unclear. An AI suggestion is NOT a verification decision.\nContributor-entered species: ${enteredSpecies || "Not provided"}\nObservation notes: ${description || "None"}\n\nReturn ONLY valid JSON with this exact shape: {"animalDetected":true,"commonName":"","scientificName":"","confidence":"high|medium|low|unknown","explanation":"short evidence-based explanation","authenticityWarning":"short warning only if there are signs of manipulation, synthetic media, or insufficient evidence; otherwise empty string"}. If no identifiable animal is visible/audible, set animalDetected false, commonName empty, confidence unknown. Do not infer exact species from location alone. Do not claim an image is authentic or AI-generated unless there is clear evidence; state uncertainty.` });

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        contents: [{ role: "user", parts }],
        config: { responseMimeType: "application/json" }
    });
    const parsed = parseJson(result.text);
    const confidence = ["high", "medium", "low"].includes(String(parsed.confidence).toLowerCase())
        ? String(parsed.confidence).toLowerCase() : "unknown";
    const commonName = parsed.animalDetected === false ? "" : String(parsed.commonName || "").trim();
    return {
        status: commonName && confidence !== "unknown" ? "suggested" : "uncertain",
        commonName,
        scientificName: String(parsed.scientificName || "").trim(),
        confidence,
        explanation: String(parsed.explanation || "The evidence was not clear enough for a reliable identification.").slice(0, 1200),
        authenticityWarning: String(parsed.authenticityWarning || "").slice(0, 800),
        checkedAt: new Date()
    };
}

module.exports = identifyWildlife;
