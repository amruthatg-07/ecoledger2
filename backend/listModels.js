
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const fs = require("fs");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function testImage() {
    const imageBuffer = fs.readFileSync("./test-animal.jpg");

    const result = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [
            {
                inlineData: {
                    data: imageBuffer.toString("base64"),
                    mimeType: "image/jpeg"
                }
            },
            {
                text: "Identify the animal in this image. Give its common name."
            }
        ]
    });

    console.log(result.text);
}

testImage().catch(error => console.log(error.message));
