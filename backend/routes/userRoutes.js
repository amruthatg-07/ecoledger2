
const express = require("express");
const router = express.Router();

const User = require("../models/user");
const Sighting = require("../models/Sighting");
const jwt = require("jsonwebtoken");

// VERIFY JWT
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required"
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

// GET LOGGED-IN CONTRIBUTOR DASHBOARD
router.get("/me", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("name points role");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const totalSightings = await Sighting.countDocuments({
            contributor: user._id
        });

        const verifiedSightings = await Sighting.countDocuments({
            contributor: user._id,
            verificationStatus: "verified"
        });

        const pendingSightings = await Sighting.countDocuments({
            contributor: user._id,
            verificationStatus: "pending"
        });

        let rank = null;

        if (user.role === "contributor") {
            rank = await User.countDocuments({
                role: "contributor",
                $or: [
                    { points: { $gt: user.points } },
                    {
                        points: user.points,
                        name: { $lt: user.name }
                    }
                ]
            }) + 1;
        }

        res.status(200).json({
            message: "Dashboard details retrieved successfully",
            user: {
                name: user.name,
                points: user.points,
                role: user.role,
                totalSightings,
                verifiedSightings,
                pendingSightings,
                rank
            }
        });

    } catch (error) {
        console.error("DASHBOARD ERROR:", error);

        res.status(500).json({
            message: "Failed to retrieve dashboard details"
        });
    }
});

// GET TOP 10 CONTRIBUTORS
router.get("/leaderboard", async (req, res) => {
    try {
        const users = await User.find({
            role: "contributor"
        })
            .select("name points")
            .sort({ points: -1, name: 1 })
            .limit(10);

        res.status(200).json({
            message: "Leaderboard retrieved successfully",
            leaderboard: users
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve leaderboard",
            error: error.message
        });
    }
});

module.exports = router;
