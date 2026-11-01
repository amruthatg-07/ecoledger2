const express = require("express");
const router = express.Router();

const User = require("../models/user");

// GET TOP 10 CONTRIBUTORS
router.get("/leaderboard", async (req, res) => {
    try {

        const users = await User.find({ role: "contributor" })
            .select("name points")
            .sort({ points: -1 })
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