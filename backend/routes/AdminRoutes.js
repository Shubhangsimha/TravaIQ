const express = require("express");
const { UserModel } = require("../models/User");
const { PromoCodeModel } = require("../models/PromoCode");

const AdminRoutes = express.Router();

// Middleware to check admin access (simplified for demo)
const requireAdmin = async (req, res, next) => {
  const adminEmail = req.headers['admin-email'] || req.body.adminEmail || req.query.adminEmail;
  
  // For now, allow these emails as admin (you can enhance this later)
  const adminEmails = [
    'shubhangsimha@gmail.com',
    'admin@travaiq.com'
  ];
  
  if (!adminEmail || !adminEmails.includes(adminEmail.toLowerCase())) {
    return res.status(403).json({ error: "Admin access required" });
  }
  
  req.adminEmail = adminEmail;
  next();
};

// ==========================
// USER MANAGEMENT ENDPOINTS
// ==========================

// Get all users (admin)
AdminRoutes.get("/users", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    console.log("📊 Admin: Fetching all users...");
    
    const users = await UserModel.find({})
      .sort({ createdAt: -1 })
      .select('email name picture credits totalCreditsUsed tripCount isActive role lastLoginAt createdAt creditHistory');
    
    console.log(`✅ Admin: Retrieved ${users.length} users`);
    
    res.json({
      users: users,
      total: users.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ Admin: Error fetching users:", error);
    res.status(500).json({ 
      error: "Failed to fetch users", 
      details: error.message 
    });
  }
});

// Get specific user details (admin)
AdminRoutes.get("/users/:email", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { email } = req.params;
    console.log(`📊 Admin: Fetching user details for ${email}...`);
    
    const user = await UserModel.findByEmail(email);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    console.log(`✅ Admin: Retrieved user details for ${email}`);
    res.json(user);
    
  } catch (error) {
    console.error("❌ Admin: Error fetching user details:", error);
    res.status(500).json({ 
      error: "Failed to fetch user details", 
      details: error.message 
    });
  }
});

// Update user credits (admin)
AdminRoutes.post("/users/credits", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { email, amount, description, adminEmail, action, isActive } = req.body;
    
    console.log(`💰 Admin: Managing user credits for ${email}:`, {
      amount, description, action, adminEmail
    });
    
    const user = await UserModel.findByEmail(email);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Handle different actions
    if (action === 'toggle_status' && typeof isActive === 'boolean') {
      user.isActive = isActive;
      console.log(`🔄 Admin: Toggling user status to ${isActive ? 'active' : 'inactive'}`);
    } else if (amount && typeof amount === 'number') {
      // Credit adjustment
      await user.addCredits(amount, description, null, adminEmail);
      console.log(`💰 Admin: ${amount > 0 ? 'Added' : 'Removed'} ${Math.abs(amount)} credits`);
    }
    
    await user.save();
    
    console.log(`✅ Admin: User updated successfully`);
    res.json({
      success: true,
      user: user,
      message: `User ${user.name} updated successfully`
    });
    
  } catch (error) {
    console.error("❌ Admin: Error updating user credits:", error);
    res.status(500).json({ 
      error: "Failed to update user credits", 
      details: error.message 
    });
  }
});

// ==========================
// ADMIN STATISTICS ENDPOINTS
// ==========================

// Get admin dashboard statistics
AdminRoutes.get("/stats", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    console.log("📊 Admin: Fetching dashboard statistics...");
    
    // Get user statistics
    const userStats = await UserModel.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          totalCredits: { $sum: '$credits' },
          totalCreditsUsed: { $sum: '$totalCreditsUsed' },
          totalTrips: { $sum: '$tripCount' }
        }
      }
    ]);
    
    // Get promo code statistics  
    const promoStats = await PromoCodeModel.aggregate([
      {
        $group: {
          _id: null,
          totalPromoCodes: { $sum: 1 },
          activePromoCodes: { $sum: { $cond: ['$isActive', 1, 0] } },
          totalRedemptions: { $sum: '$currentUses' },
          totalCreditsDistributed: { 
            $sum: { $multiply: ['$currentUses', '$credits'] }
          }
        }
      }
    ]);
    
    const stats = {
      // User stats
      totalUsers: userStats[0]?.totalUsers || 0,
      activeUsers: userStats[0]?.activeUsers || 0,
      totalCredits: userStats[0]?.totalCredits || 0,
      totalTrips: userStats[0]?.totalTrips || 0,
      totalCreditsUsed: userStats[0]?.totalCreditsUsed || 0,
      
      // Promo code stats
      totalPromoCodes: promoStats[0]?.totalPromoCodes || 0,
      activePromoCodes: promoStats[0]?.activePromoCodes || 0,
      totalRedemptions: promoStats[0]?.totalRedemptions || 0,
      totalCreditsDistributed: promoStats[0]?.totalCreditsDistributed || 0,
      
      // Computed stats
      averageCreditsPerUser: userStats[0]?.totalUsers ? 
        Math.round((userStats[0].totalCredits / userStats[0].totalUsers) * 100) / 100 : 0,
      
      timestamp: new Date().toISOString()
    };
    
    console.log("✅ Admin: Statistics compiled:", stats);
    res.json(stats);
    
  } catch (error) {
    console.error("❌ Admin: Error fetching statistics:", error);
    res.status(500).json({ 
      error: "Failed to fetch admin statistics", 
      details: error.message 
    });
  }
});

// ==========================
// PROMO CODE MANAGEMENT
// ==========================

// Get all promo codes (admin)
AdminRoutes.get("/promocodes", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    console.log("🎟️ Admin: Fetching all promo codes...");
    
    const promoCodes = await PromoCodeModel.find({})
      .sort({ createdAt: -1 });
    
    console.log(`✅ Admin: Retrieved ${promoCodes.length} promo codes`);
    
    res.json({
      promoCodes: promoCodes,
      total: promoCodes.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ Admin: Error fetching promo codes:", error);
    res.status(500).json({ 
      error: "Failed to fetch promo codes", 
      details: error.message 
    });
  }
});

// Create new promo code (admin)
AdminRoutes.post("/promocodes", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { 
      code, 
      name, 
      description, 
      credits, 
      maxUses, 
      expiresAt, 
      campaign, 
      createdBy 
    } = req.body;
    
    console.log(`🎟️ Admin: Creating promo code ${code}...`);
    
    // Check if code already exists
    const existingCode = await PromoCodeModel.findOne({ code: code.toUpperCase() });
    if (existingCode) {
      return res.status(400).json({ error: "Promo code already exists" });
    }
    
    const promoCode = new PromoCodeModel({
      code: code.toUpperCase(),
      name,
      description,
      credits: parseInt(credits),
      maxUses: maxUses ? parseInt(maxUses) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      campaign: campaign || 'Custom',
      createdBy: createdBy || 'admin@travaiq.com'
    });
    
    const savedPromoCode = await promoCode.save();
    
    console.log(`✅ Admin: Promo code ${code} created successfully`);
    res.status(201).json({
      success: true,
      promoCode: savedPromoCode,
      message: `Promo code "${code}" created successfully`
    });
    
  } catch (error) {
    console.error("❌ Admin: Error creating promo code:", error);
    res.status(500).json({ 
      error: "Failed to create promo code", 
      details: error.message 
    });
  }
});

// Toggle promo code status (admin)
AdminRoutes.patch("/promocodes/:id/toggle", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { id } = req.params;
    console.log(`🎟️ Admin: Toggling promo code status for ID ${id}...`);
    
    const promoCode = await PromoCodeModel.findById(id);
    
    if (!promoCode) {
      return res.status(404).json({ error: "Promo code not found" });
    }
    
    promoCode.isActive = !promoCode.isActive;
    const updatedPromoCode = await promoCode.save();
    
    console.log(`✅ Admin: Promo code ${promoCode.code} ${promoCode.isActive ? 'activated' : 'deactivated'}`);
    res.json({
      success: true,
      promoCode: updatedPromoCode,
      message: `Promo code "${promoCode.code}" ${promoCode.isActive ? 'activated' : 'deactivated'}`
    });
    
  } catch (error) {
    console.error("❌ Admin: Error toggling promo code:", error);
    res.status(500).json({ 
      error: "Failed to toggle promo code status", 
      details: error.message 
    });
  }
});

// Get promo code statistics (admin)
AdminRoutes.get("/promocodes/stats", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    console.log("📊 Admin: Fetching promo code statistics...");
    
    const stats = await PromoCodeModel.aggregate([
      {
        $group: {
          _id: null,
          totalCodes: { $sum: 1 },
          activeCodes: { $sum: { $cond: ['$isActive', 1, 0] } },
          totalRedemptions: { $sum: '$currentUses' },
          totalCreditsDistributed: { 
            $sum: { $multiply: ['$currentUses', '$credits'] }
          },
          averageUsesPerCode: { $avg: '$currentUses' }
        }
      }
    ]);
    
    const result = {
      totalCodes: stats[0]?.totalCodes || 0,
      activeCodes: stats[0]?.activeCodes || 0,
      totalRedemptions: stats[0]?.totalRedemptions || 0,
      totalCreditsDistributed: stats[0]?.totalCreditsDistributed || 0,
      averageUsesPerCode: stats[0]?.averageUsesPerCode || 0,
      timestamp: new Date().toISOString()
    };
    
    console.log("✅ Admin: Promo code statistics compiled:", result);
    res.json(result);
    
  } catch (error) {
    console.error("❌ Admin: Error fetching promo code statistics:", error);
    res.status(500).json({ 
      error: "Failed to fetch promo code statistics", 
      details: error.message 
    });
  }
});

// Delete promo code (admin)
AdminRoutes.delete("/promocodes/:id", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { id } = req.params;
    console.log(`🎟️ Admin: Deleting promo code ID ${id}...`);
    
    const promoCode = await PromoCodeModel.findById(id);
    
    if (!promoCode) {
      return res.status(404).json({ error: "Promo code not found" });
    }
    
    const deletedCode = promoCode.code;
    await PromoCodeModel.findByIdAndDelete(id);
    
    console.log(`✅ Admin: Promo code ${deletedCode} deleted successfully`);
    res.json({
      success: true,
      message: `Promo code "${deletedCode}" deleted successfully`
    });
    
  } catch (error) {
    console.error("❌ Admin: Error deleting promo code:", error);
    res.status(500).json({ 
      error: "Failed to delete promo code", 
      details: error.message 
    });
  }
});

module.exports = { AdminRoutes };