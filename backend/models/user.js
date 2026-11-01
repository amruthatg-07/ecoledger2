
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["contributor", "planner", "admin"],
        default: "contributor"
    },

    points: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

module.exports = User;