
const mongoose = require("mongoose");

const sightingSchema = new mongoose.Schema(
    {
        contributor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        species: {
            type: String,
            required: true,
            trim: true
        },

        otherSpecies: {
            type: String,
            default: ""
        },

        sightingDate: {
            type: Date,
            required: true
        },

        habitat: {
            type: String,
            required: true
        },

        location: {
            latitude: {
                type: Number,
                default: null
            },
            longitude: {
                type: Number,
                default: null
            },
            address: {
                type: String,
                default: ""
            }
        },

        description: {
            type: String,
            default: ""
        },

        image: {
            type: String,
            default: ""
        },

        audio: {
            type: String,
            default: ""
        },

        drawing: {
            type: String,
            default: ""
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending"
        },

        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        verifiedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Sighting", sightingSchema);
