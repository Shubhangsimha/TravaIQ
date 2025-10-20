const mongoose = require("mongoose");

// TRIPMAVEN User Schema
const UserSchema = new mongoose.Schema(
  {
    email: { 
      type: String, 
      required: true, 
      unique: true,
      lowercase: true,
      trim: true,
      description: "User's email address (primary identifier)"
    },
    name: { 
      type: String, 
      trim: true,
      description: "User's display name"
    },
    picture: { 
      type: String,
      description: "User's profile picture URL"
    },
    preferences: {
      defaultBudget: { 
        type: String,
        enum: ['Economy', 'Moderate', 'Luxury'],
        description: "User's preferred budget category"
      },
      defaultTraveler: { 
        type: String,
        enum: ['Solo', 'Couple', 'Family', 'Friends'],
        description: "User's default travel group type"
      },
    },
    tripCount: {
      type: Number,
      default: 0,
      description: "Total number of trips created by user"
    }
  },
  { 
    timestamps: true,
    collection: 'travaiq-users'
  }
);

// Add indexes for better performance
// Note: email already has unique index from schema definition
UserSchema.index({ createdAt: -1 });

const UserModel = mongoose.model("TravaIQ-User", UserSchema);
module.exports = { UserModel };
