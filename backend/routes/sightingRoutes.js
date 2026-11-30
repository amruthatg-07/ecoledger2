
const express = require("express");
const router = express.Router();

const Sighting = require("../models/Sighting");
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

// ===============================
// MULTER CONFIGURATION
// ===============================

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 3
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = {
            image: /^image\/(jpeg|png|webp|gif)$/i,
            audio: /^audio\/(webm|ogg|wav|mpeg|mp4|x-m4a|aac)(;.*)?$/i,
            drawing: /^image\/png$/i
        };

        const allowed = allowedTypes[file.fieldname];

        if (!allowed || !allowed.test(file.mimetype)) {
            return cb(
                new Error(`Invalid file type for ${file.fieldname}`)
            );
        }

        cb(null, true);
    }
});

// ===============================
// MEDIA UPLOAD ERROR HANDLING
// ===============================

const handleUploads = (req, res, next) => {
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "audio", maxCount: 1 },
        { name: "drawing", maxCount: 1 }
    ])(req, res, (error) => {
        if (error) {
            console.error("MULTER ERROR:", error);

            return res.status(400).json({
                message: error.message || "Media upload error"
            });
        }

        next();
    });
};

// ===============================
// AUTHENTICATION
// ===============================

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication token is required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        console.error("AUTH ERROR:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// ===============================
// PLANNER / ADMIN AUTHORIZATION
// ===============================

const requirePlanner = (req, res, next) => {
    if (
        req.user.role !== "planner" &&
        req.user.role !== "admin"
    ) {
        return res.status(403).json({
            message: "Access denied. Only planners and admins can perform this action."
        });
    }

    next();
};

// ===============================
// CLOUDINARY UPLOAD HELPER
// ===============================

const uploadToCloudinary = (file, folder, resourceType) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType
            },
            (error, result) => {
                if (error) {
                    console.error("CLOUDINARY ERROR:", error);
                    return reject(error);
                }

                if (!result || !result.secure_url) {
                    return reject(
                        new Error("Cloudinary did not return a file URL")
                    );
                }

                resolve(result.secure_url);
            }
        );

        stream.on("error", reject);
        stream.end(file.buffer);
    });
};

// ===============================
// ADD NEW SIGHTING
// ===============================

router.post(
    "/",
    verifyToken,
    handleUploads,
    async (req, res) => {

        try {
            console.log("SIGHTING REQUEST RECEIVED");

            console.log("BODY:", req.body);
            console.log("FILES:", req.files);

            console.log("CLOUDINARY CONFIG:", {
                cloudName: process.env.CLOUDINARY_CLOUD_NAME ? "SET" : "MISSING",
                apiKey: process.env.CLOUDINARY_API_KEY ? "SET" : "MISSING",
                apiSecret: process.env.CLOUDINARY_API_SECRET ? "SET" : "MISSING"
            });

            const {
                species,
                otherSpecies,
                sightingDate,
                habitat,
                description
            } = req.body;

            if (!species || !sightingDate || !habitat) {
                return res.status(400).json({
                    message: "Species, date and habitat are required"
                });
            }

            const parsedDate = new Date(sightingDate);

            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid sighting date"
                });
            }

            // Parse location
            let location = {};

            if (req.body.location) {
                try {
                    location = JSON.parse(req.body.location);
                } catch (error) {
                    return res.status(400).json({
                        message: "Invalid location data"
                    });
                }
            }

            const files = req.files || {};

            let imageUrl = "";
            let audioUrl = "";
            let drawingUrl = "";

            // Upload photo
            if (files.image && files.image[0]) {
                console.log("Uploading photo...");

                imageUrl = await uploadToCloudinary(
                    files.image[0],
                    "ecoledger/sightings/photos",
                    "image"
                );
            }

            // Upload audio
            if (files.audio && files.audio[0]) {
                console.log("Uploading audio...");

                audioUrl = await uploadToCloudinary(
                    files.audio[0],
                    "ecoledger/sightings/audio",
                    "video"
                );
            }

            // Upload sketch
            if (files.drawing && files.drawing[0]) {
                console.log("Uploading sketch...");

                drawingUrl = await uploadToCloudinary(
                    files.drawing[0],
                    "ecoledger/sightings/drawings",
                    "image"
                );
            }

            console.log("MEDIA UPLOADS COMPLETED");

            // Save sighting to MongoDB
            const newSighting = new Sighting({
                contributor: req.user.id,
                species,
                otherSpecies,
                sightingDate: parsedDate,
                habitat,
                location,
                description,
                image: imageUrl,
                audio: audioUrl,
                drawing: drawingUrl
            });

            await newSighting.save();

            console.log("SIGHTING SAVED SUCCESSFULLY");

            return res.status(201).json({
                message: "Sighting and media submitted successfully",
                sighting: newSighting
            });

        } catch (error) {
            console.error("========== SIGHTING UPLOAD ERROR ==========");
            console.error(error);
            console.error("============================================");

            return res.status(500).json({
                message: error.message || "Failed to submit sighting"
            });
        }
    }
);

// ===============================
// GET ALL SIGHTINGS
// ===============================

router.get("/", verifyToken, requirePlanner, async (req, res) => {
    try {
        const { species, startDate, endDate } = req.query;

        const filter = {};

        if (species) {
            filter.species = species;
        }

        if (startDate || endDate) {
            filter.sightingDate = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        message: "Invalid start date"
                    });
                }

                filter.sightingDate.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        message: "Invalid end date"
                    });
                }

                end.setHours(23, 59, 59, 999);
                filter.sightingDate.$lte = end;
            }
        }

        const sightings = await Sighting.find(filter)
            .populate("contributor", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: sightings.length,
            sightings
        });

    } catch (error) {
        console.error("GET SIGHTINGS ERROR:", error);

        return res.status(500).json({
            message: "Failed to retrieve sightings",
            error: error.message
        });
    }
});

// ===============================
// VERIFY SIGHTING
// ===============================

router.put("/:id/verify", verifyToken, requirePlanner, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid sighting ID"
            });
        }

        const sighting = await Sighting.findOneAndUpdate(
            {
                _id: id,
                verificationStatus: "pending"
            },
            {
                $set: {
                    verificationStatus: "verified",
                    verifiedBy: req.user.id,
                    verifiedAt: new Date()
                }
            },
            { new: true }
        );

        if (!sighting) {
            const existing = await Sighting.findById(id);

            if (!existing) {
                return res.status(404).json({
                    message: "Sighting not found"
                });
            }

            return res.status(400).json({
                message: "This sighting has already been reviewed"
            });
        }

        await User.findByIdAndUpdate(
            sighting.contributor,
            { $inc: { points: 10 } }
        );

        return res.status(200).json({
            message: "Sighting verified successfully. 10 points awarded.",
            sighting
        });

    } catch (error) {
        console.error("VERIFY SIGHTING ERROR:", error);

        return res.status(500).json({
            message: "Failed to verify sighting",
            error: error.message
        });
    }
});

// ===============================
// REJECT SIGHTING
// ===============================

router.put("/:id/reject", verifyToken, requirePlanner, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid sighting ID"
            });
        }

        const sighting = await Sighting.findOneAndUpdate(
            {
                _id: id,
                verificationStatus: "pending"
            },
            {
                $set: {
                    verificationStatus: "rejected",
                    verifiedBy: req.user.id,
                    verifiedAt: new Date()
                }
            },
            { new: true }
        );

        if (!sighting) {
            const existing = await Sighting.findById(id);

            if (!existing) {
                return res.status(404).json({
                    message: "Sighting not found"
                });
            }

            return res.status(400).json({
                message: "This sighting has already been reviewed"
            });
        }

        return res.status(200).json({
            message: "Sighting rejected successfully.",
            sighting
        });

    } catch (error) {
        console.error("REJECT SIGHTING ERROR:", error);

        return res.status(500).json({
            message: "Failed to reject sighting",
            error: error.message
        });
    }
});

module.exports = router;

