const express = require("express");
const router = express.Router();
const Sighting = require("../models/Sighting");
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const identifyWildlife = require("../services/speciesDetection");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 3 },
    fileFilter: (req, file, cb) => {
        const valid = file.fieldname === "audio" ? file.mimetype.startsWith("audio/") :
            ["image", "drawing"].includes(file.fieldname) && file.mimetype.startsWith("image/");
        cb(valid ? null : new Error(`Invalid file type for ${file.fieldname}`), valid);
    }
});

function verifyToken(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Authentication token is required" });
        req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        next();
    } catch (_) { return res.status(401).json({ message: "Invalid or expired token" }); }
}

function allowRoles(...roles) {
    return async (req, res, next) => {
        try {
            const user = await User.findById(req.user.id).select("role");
            if (!user || !roles.includes(user.role)) return res.status(403).json({ message: "You do not have permission to perform this action" });
            req.currentUser = user;
            next();
        } catch (error) { next(error); }
    };
}

const parseLocation = (raw) => {
    if (!raw) return {};
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    const latitude = value.latitude == null ? null : Number(value.latitude);
    const longitude = value.longitude == null ? null : Number(value.longitude);
    if ((latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
        (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))) {
        throw new Error("Location coordinates are invalid");
    }
    return { latitude, longitude, address: String(value.address || "").slice(0, 300) };
};

function uploadToCloudinary(file, folder, resourceType) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (error, result) => {
            if (error) return reject(error);
            if (!result?.secure_url) return reject(new Error("Cloudinary did not return a media URL"));
            resolve(result.secure_url);
        });
        stream.on("error", reject);
        stream.end(file.buffer);
    });
}

function withFilters(query, req) {
    const filter = { ...query };
    const { species, startDate, endDate } = req.query;
    if (species) filter.species = { $regex: String(species).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (startDate || endDate) {
        filter.sightingDate = {};
        if (startDate) { const d = new Date(startDate); if (Number.isNaN(d.getTime())) throw new Error("Invalid start date"); filter.sightingDate.$gte = d; }
        if (endDate) { const d = new Date(endDate); if (Number.isNaN(d.getTime())) throw new Error("Invalid end date"); d.setHours(23, 59, 59, 999); filter.sightingDate.$lte = d; }
    }
    return filter;
}

// Contributor: submit evidence. AI only suggests; every record remains pending for admin review.
router.post("/", verifyToken, allowRoles("contributor"), upload.fields([
    { name: "image", maxCount: 1 }, { name: "audio", maxCount: 1 }, { name: "drawing", maxCount: 1 }
]), async (req, res) => {
    try {
        const { species = "", otherSpecies = "", sightingDate, habitat, description = "" } = req.body;
        if (!sightingDate || !habitat) return res.status(400).json({ message: "Date and habitat are required" });
        const parsedDate = new Date(sightingDate);
        if (Number.isNaN(parsedDate.getTime())) return res.status(400).json({ message: "Invalid sighting date" });
        if (!String(description).trim() && !req.files?.image?.length && !req.files?.audio?.length && !req.files?.drawing?.length) {
            return res.status(400).json({ message: "Please add observation notes or at least one item of evidence" });
        }
        const location = parseLocation(req.body.location);
        const files = req.files || {};
        let aiIdentification;
        try {
            aiIdentification = await identifyWildlife({
                image: files.image?.[0], audio: files.audio?.[0], drawing: files.drawing?.[0],
                description: String(description).slice(0, 2000), enteredSpecies: String(species).trim()
            });
        } catch (aiError) {
            console.error("AI review unavailable:", aiError.message);
            aiIdentification = { status: "failed", explanation: "AI review could not be completed. Admin review is still required.", authenticityWarning: "Automated authenticity checks were unavailable.", confidence: "unknown", checkedAt: new Date() };
        }

        const [imageUrl, audioUrl, drawingUrl] = await Promise.all([
            files.image?.[0] ? uploadToCloudinary(files.image[0], "ecoledger/sightings/photos", "image") : "",
            files.audio?.[0] ? uploadToCloudinary(files.audio[0], "ecoledger/sightings/audio", "video") : "",
            files.drawing?.[0] ? uploadToCloudinary(files.drawing[0], "ecoledger/sightings/drawings", "image") : ""
        ]);

        const suggestedSpecies = !String(species).trim() && aiIdentification.commonName
            ? aiIdentification.commonName : String(species).trim();
        const sighting = await Sighting.create({
            contributor: req.user.id,
            species: suggestedSpecies || "Unidentified wildlife",
            otherSpecies: String(otherSpecies).slice(0, 120),
            sightingDate: parsedDate, habitat: String(habitat).slice(0, 80),
            location, description: String(description).slice(0, 2000),
            image: imageUrl, audio: audioUrl, drawing: drawingUrl,
            aiIdentification, verificationStatus: "pending"
        });
        res.status(201).json({ message: "Sighting submitted and sent for admin review", sighting });
    } catch (error) {
        console.error("SIGHTING SUBMISSION ERROR:", error);
        res.status(400).json({ message: error.message || "Failed to submit sighting" });
    }
});

// End user / Planner: verified records only. No moderation data or controls.
router.get("/", verifyToken, allowRoles("planner"), async (req, res) => {
    try {
        const filter = withFilters({ verificationStatus: "verified" }, req);
        const sightings = await Sighting.find(filter).select("species otherSpecies sightingDate habitat location description image audio drawing createdAt verificationStatus").sort({ sightingDate: -1 });
        res.json({ count: sightings.length, sightings });
    } catch (error) { res.status(400).json({ message: error.message || "Failed to retrieve verified sightings" }); }
});

// Admin-only queue: pending submissions and all attached review evidence.
router.get("/admin/queue", verifyToken, allowRoles("admin"), async (req, res) => {
    try {
        // Admin workspace is deliberately limited to items awaiting a decision.
        const sightings = await Sighting.find({ verificationStatus: "pending" })
            .populate("contributor", "name")
            .sort({ createdAt: 1 });
        res.json({ count: sightings.length, sightings });
    } catch (error) { res.status(500).json({ message: "Could not load admin review queue", error: error.message }); }
});

// Contributor's own submission history, including rejection reasons.
router.get("/mine", verifyToken, allowRoles("contributor"), async (req, res) => {
    try {
        const sightings = await Sighting.find({ contributor: req.user.id })
            .select("species otherSpecies sightingDate habitat description image audio drawing verificationStatus rejectionReason aiIdentification createdAt verifiedAt")
            .sort({ createdAt: -1 });
        res.json({ count: sightings.length, sightings });
    } catch (error) { res.status(500).json({ message: "Could not load your submissions" }); }
});

router.put("/:id/verify", verifyToken, allowRoles("admin"), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid sighting ID" });
        const sighting = await Sighting.findOneAndUpdate(
            { _id: req.params.id, verificationStatus: "pending" },
            { $set: { verificationStatus: "verified", verifiedBy: req.user.id, verifiedAt: new Date(), rejectionReason: "" } },
            { new: true }
        );
        if (!sighting) return res.status(409).json({ message: "Sighting not found or already reviewed" });
        await User.findByIdAndUpdate(sighting.contributor, { $inc: { points: 10 } });
        res.json({ message: "Sighting approved. 10 contributor points awarded.", sighting });
    } catch (error) { res.status(500).json({ message: "Could not approve sighting", error: error.message }); }
});

router.put("/:id/reject", verifyToken, allowRoles("admin"), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid sighting ID" });
        const reason = String(req.body?.reason || "").trim();
        if (reason.length < 5) return res.status(400).json({ message: "Please provide a rejection reason of at least 5 characters" });
        if (reason.length > 1000) return res.status(400).json({ message: "Rejection reason must be 1000 characters or fewer" });
        const sighting = await Sighting.findOneAndUpdate(
            { _id: req.params.id, verificationStatus: "pending" },
            { $set: { verificationStatus: "rejected", rejectionReason: reason, verifiedBy: req.user.id, verifiedAt: new Date() } },
            { new: true }
        );
        if (!sighting) return res.status(409).json({ message: "Sighting not found or already reviewed" });
        res.json({ message: "Sighting rejected and reason saved.", sighting });
    } catch (error) { res.status(500).json({ message: "Could not reject sighting", error: error.message }); }
});

module.exports = router;
