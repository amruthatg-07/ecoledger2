const mongoose = require("mongoose");

const aiIdentificationSchema = new mongoose.Schema({
    status: { type: String, enum: ["suggested", "uncertain", "not_configured", "failed", "not_requested"], default: "not_requested" },
    commonName: { type: String, default: "" },
    scientificName: { type: String, default: "" },
    confidence: { type: String, enum: ["high", "medium", "low", "unknown"], default: "unknown" },
    explanation: { type: String, default: "" },
    authenticityWarning: { type: String, default: "" },
    checkedAt: { type: Date, default: null }
}, { _id: false });

const sightingSchema = new mongoose.Schema({
    contributor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    species: { type: String, trim: true, default: "Unidentified wildlife" },
    otherSpecies: { type: String, default: "" },
    sightingDate: { type: Date, required: true },
    habitat: { type: String, required: true },
    location: {
        latitude: { type: Number, default: null },
        longitude: { type: Number, default: null },
        address: { type: String, default: "" }
    },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    audio: { type: String, default: "" },
    drawing: { type: String, default: "" },
    aiIdentification: { type: aiIdentificationSchema, default: () => ({}) },
    verificationStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    rejectionReason: { type: String, default: "" },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    verifiedAt: { type: Date, default: null }
}, { timestamps: true });

sightingSchema.index({ contributor: 1, createdAt: -1 });
sightingSchema.index({ verificationStatus: 1, createdAt: -1 });

module.exports = mongoose.models.Sighting || mongoose.model("Sighting", sightingSchema);
