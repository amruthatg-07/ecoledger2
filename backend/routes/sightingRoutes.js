const express = require("express");
const router = express.Router();

const Sighting = require("../models/Sighting");
const User = require("../models/user");
const jwt = require("jsonwebtoken");

// Middleware to check login token
const verifyToken = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or missing token"
        });
    }
};
// Middleware to allow only Planners and Admins
const requirePlanner = (req, res, next) => {

    if (req.user.role !== "planner" && req.user.role !== "admin") {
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

// GET ALL SIGHTINGS WITH FILTERS
router.get("/", verifyToken, async (req, res) => {
    try {
        const { species, startDate, endDate } = req.query;

        let filter = {};

        // Filter by species
        if (species) {
            filter.species = species;
        }

        // Filter by date range
        if (startDate || endDate) {
            filter.sightingDate = {};

            if (startDate) {
                filter.sightingDate.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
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

        

        const sighting = await Sighting.findById(req.params.id);

        if (!sighting) {
            return res.status(404).json({
                message: "Sighting not found"
            });
        }

        // Prevent duplicate point awards
        if (sighting.verificationStatus === "verified") {
            return res.status(400).json({
                message: "This sighting is already verified"
            });
        }

        sighting.verificationStatus = "verified";
        sighting.verifiedBy = req.user.id;
        sighting.verifiedAt = new Date();

        await sighting.save();

        // Award 10 points to the contributor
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
module.exports = router;