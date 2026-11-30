
const express = require("express");
const router = express.Router();

const Sighting = require("../models/Sighting");
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

// AUTHENTICATION MIDDLEWARE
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
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// PLANNER / ADMIN AUTHORIZATION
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

// ADD NEW SIGHTING
router.post("/", verifyToken, async (req, res) => {
    try {
        const {
            species,
            otherSpecies,
            sightingDate,
            habitat,
            location,
            description,
            image,
            audio,
            drawing
        } = req.body;

        if (!species || !sightingDate || !habitat) {
            return res.status(400).json({
                message: "Species, date and habitat are required"
            });
        }

        const newSighting = new Sighting({
            contributor: req.user.id,
            species,
            otherSpecies,
            sightingDate,
            habitat,
            location,
            description,
            image,
            audio,
            drawing
        });

        await newSighting.save();

        res.status(201).json({
            message: "Sighting submitted successfully",
            sighting: newSighting
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit sighting",
            error: error.message
        });
    }
});

// GET ALL SIGHTINGS - PLANNERS AND ADMINS ONLY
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

        res.status(200).json({
            count: sightings.length,
            sightings
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve sightings",
            error: error.message
        });
    }
});

// VERIFY SIGHTING
router.put("/:id/verify", verifyToken, requirePlanner, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid sighting ID"
            });
        }

        // Only one request can change a pending sighting.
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

        // Award 10 points exactly once.
        await User.findByIdAndUpdate(
            sighting.contributor,
            { $inc: { points: 10 } }
        );

        res.status(200).json({
            message: "Sighting verified successfully. 10 points awarded.",
            sighting
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to verify sighting",
            error: error.message
        });
    }
});

// REJECT SIGHTING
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

        // Rejected sightings do not receive points.
        res.status(200).json({
            message: "Sighting rejected successfully.",
            sighting
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to reject sighting",
            error: error.message
        });
    }
});

module.exports = router;
