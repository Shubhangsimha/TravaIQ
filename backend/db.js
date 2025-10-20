const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const objectId = Schema.Types.ObjectId;

// TRIPMAVEN Trip Schema
const tripSchema = new Schema({
    userSelection: {
        type: Object,
        required: true,
        description: "User's trip preferences (location, budget, traveler type, days)"
    },
    Tripdata: {
        type: Object,
        required: true,
        description: "AI-generated trip data (hotels, itinerary, recommendations)"
    },
    email: {
        type: String,
        required: true,
        description: "User's email address"
    },
    createdAt: {
        type: Date,
        default: Date.now,
        description: "Trip creation timestamp"
    },
    updatedAt: {
        type: Date,
        default: Date.now,
        description: "Last modification timestamp"
    }
}, {
    timestamps: true
});

const Tripmodel = model("TravaIQ-Trip", tripSchema, "travaiq-trips");
module.exports = { Tripmodel };

