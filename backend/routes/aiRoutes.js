
const express = require("express");
const multer = require("multer");

const router = express.Router();
const detectSpecies = require("../services/speciesDetection");

const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});

router.post("/detect", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an animal photograph"
            });
        }

        const result = await detectSpecies(
            req.file.buffer,
            req.file.mimetype
        );

        res.status(200).json({
            message: "Species detection successful",
            prediction: result
        });

    } catch (error) {
        console.error("AI Detection Error:", error.message);

        res.status(500).json({
            message: "Species detection failed",
            error: error.message
        });
    }
});

module.exports = router;
