const express = require("express");
const router = express.Router();
const User = require("../models/user");
const Sighting = require("../models/Sighting");
const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Authentication required" });
        req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        next();
    } catch (_) { return res.status(401).json({ message: "Invalid or expired token" }); }
}

router.get("/me", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("name points role");
        if (!user) return res.status(404).json({ message: "User not found" });
        const [totalSightings, verifiedSightings, pendingSightings, rejectedSightings] = await Promise.all([
            Sighting.countDocuments({ contributor: user._id }),
            Sighting.countDocuments({ contributor: user._id, verificationStatus: "verified" }),
            Sighting.countDocuments({ contributor: user._id, verificationStatus: "pending" }),
            Sighting.countDocuments({ contributor: user._id, verificationStatus: "rejected" })
        ]);
        let rank = null;
        if (user.role === "contributor") rank = await User.countDocuments({ role: "contributor", $or: [{ points: { $gt: user.points } }, { points: user.points, name: { $lt: user.name } }] }) + 1;
        res.json({ message: "Dashboard details retrieved successfully", user: { name: user.name, points: user.points, role: user.role, totalSightings, verifiedSightings, pendingSightings, rejectedSightings, rank } });
    } catch (error) { console.error("DASHBOARD ERROR:", error); res.status(500).json({ message: "Failed to retrieve dashboard details" }); }
});

router.get("/leaderboard", verifyToken, async (req, res) => {
    try {
        const requester = await User.findById(req.user.id).select("role");
        if (!requester || requester.role !== "contributor") return res.status(403).json({ message: "Leaderboard access is reserved for contributors" });
        const users = await User.find({ role: "contributor" }).select("name points").sort({ points: -1, name: 1 }).limit(10);
        res.json({ message: "Leaderboard retrieved successfully", leaderboard: users });
    } catch (error) { res.status(500).json({ message: "Failed to retrieve leaderboard", error: error.message }); }
});
module.exports = router;
