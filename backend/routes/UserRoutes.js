const express = require("express");
const { UserModel } = require("../models/User");

const UserRoutes = express.Router();

// Get user by email
UserRoutes.get("/:email", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { email } = req.params;
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (e) {
    console.error("Error fetching user:", e);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// Create or update user profile
UserRoutes.put("/:email", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { email } = req.params;
    const { name, picture, preferences } = req.body;
    const update = { name, picture, preferences };

    const user = await UserModel.findOneAndUpdate(
      { email },
      { $set: update, $setOnInsert: { email } },
      { new: true, upsert: true }
    );

    res.json(user);
  } catch (e) {
    console.error("Error upserting user:", e);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

module.exports = { UserRoutes };