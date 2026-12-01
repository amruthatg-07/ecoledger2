const express = require("express");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const identifyWildlife = require("../services/speciesDetection");
const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 3 },
    fileFilter: (req, file, cb) => {
        const valid = ["image", "audio"].includes(file.fieldname) &&
            (file.mimetype.startsWith("image/") || file.mimetype.startsWith("audio/"));
        cb(valid ? null : new Error("Only image and audio evidence is accepted"), valid);
    }
});

function verifyToken(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Authentication required" });
        req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        next();
    } catch (_) { return res.status(401).json({ message: "Invalid or expired token" }); }
}

router.post("/detect", verifyToken, upload.fields([{ name: "image", maxCount: 1 }, { name: "audio", maxCount: 1 }]), async (req, res) => {
    try {
        const files = req.files || {};
        const result = await identifyWildlife({
            image: files.image?.[0], audio: files.audio?.[0],
            description: String(req.body.description || "").slice(0, 2000),
            enteredSpecies: String(req.body.species || "").slice(0, 120)
        });
        res.json({ message: "AI review completed", identification: result });
    } catch (error) {
        console.error("AI identification error:", error);
        res.status(502).json({ message: "AI identification could not be completed", error: error.message });
    }
});

module.exports = router;
