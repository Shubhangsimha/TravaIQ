const express = require("express");
const { UserModel } = require("../models/User");
const { PromoCodeModel } = require("../models/PromoCode");

const PromoRoutes = express.Router();

// Redeem promo code
PromoRoutes.post("/redeem", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { email, promoCode } = req.body;
    
    if (!email || !promoCode) {
      return res.status(400).json({ 
        error: "Email and promo code are required",
        message: "Please provide both email and promo code"
      });
    }
    
    console.log(`🎟️ User: Attempting to redeem promo code "${promoCode}" for ${email}...`);
    
    // Find the user
    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        error: "User not found",
        message: "Please ensure you're logged in with a valid account"
      });
    }
    
    // Find the promo code
    const promo = await PromoCodeModel.findByCode(promoCode);
    if (!promo) {
      return res.status(404).json({ 
        error: "Invalid promo code",
        message: "The promo code you entered does not exist or is inactive"
      });
    }
    
    // Validate promo code can be used
    const validation = promo.canBeUsed();
    if (!validation.valid) {
      return res.status(400).json({ 
        error: "Promo code cannot be used",
        message: validation.reason
      });
    }
    
    // Check if user has already used this code
    if (promo.hasBeenUsedBy(email)) {
      return res.status(400).json({ 
        error: "Promo code already used",
        message: "You have already redeemed this promo code"
      });
    }
    
    // Get the current user's credit balance before redemption
    const creditsBefore = user.credits;
    
    // Add credits to user
    await user.addCredits(promo.credits, `Promo code redemption: ${promo.code}`, promo.code);
    
    // Update promo code usage
    await promo.useCode(email, promo.credits);
    
    const creditsAfter = user.credits;
    
    console.log(`✅ User: Promo code "${promo.code}" redeemed successfully for ${email}`);
    console.log(`💰 Credits: ${creditsBefore} -> ${creditsAfter} (+${promo.credits})`);
    
    res.json({
      success: true,
      message: `Promo code "${promo.code}" redeemed successfully!`,
      promoCode: promo.code,
      creditsAdded: promo.credits,
      creditsBefore: creditsBefore,
      newCredits: creditsAfter,
      promoDetails: {
        name: promo.name,
        description: promo.description,
        campaign: promo.campaign
      },
      redemptionTimestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ User: Error redeeming promo code:", error);
    
    // Handle specific error cases
    if (error.message.includes('already used')) {
      return res.status(400).json({ 
        error: "Promo code already used",
        message: error.message
      });
    }
    
    if (error.message.includes('expired') || error.message.includes('inactive')) {
      return res.status(400).json({ 
        error: "Invalid promo code",
        message: error.message
      });
    }
    
    res.status(500).json({ 
      error: "Failed to redeem promo code", 
      message: "An unexpected error occurred. Please try again later.",
      details: error.message 
    });
  }
});

// Get available promo codes (public - for display purposes)
PromoRoutes.get("/available", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    console.log("🎟️ Public: Fetching available promo codes...");
    
    // Get active promo codes (without usage history for privacy)
    const promoCodes = await PromoCodeModel.find({
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    })
    .select('code name description credits maxUses currentUses expiresAt campaign')
    .sort({ createdAt: -1 });
    
    // Filter out codes that have reached their usage limit
    const availableCodes = promoCodes.filter(code => {
      if (code.maxUses === null) return true;
      return code.currentUses < code.maxUses;
    });
    
    console.log(`✅ Public: Found ${availableCodes.length} available promo codes`);
    
    res.json({
      promoCodes: availableCodes,
      total: availableCodes.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ Public: Error fetching available promo codes:", error);
    res.status(500).json({ 
      error: "Failed to fetch promo codes", 
      details: error.message 
    });
  }
});

// Validate promo code (without redeeming)
PromoRoutes.post("/validate", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  try {
    const { promoCode, email } = req.body;
    
    if (!promoCode) {
      return res.status(400).json({ 
        error: "Promo code is required"
      });
    }
    
    console.log(`🔍 User: Validating promo code "${promoCode}"${email ? ` for ${email}` : ''}...`);
    
    // Find the promo code
    const promo = await PromoCodeModel.findByCode(promoCode);
    if (!promo) {
      return res.status(404).json({ 
        valid: false,
        error: "Invalid promo code",
        message: "The promo code you entered does not exist or is inactive"
      });
    }
    
    // Validate promo code can be used
    const validation = promo.canBeUsed();
    if (!validation.valid) {
      return res.status(400).json({ 
        valid: false,
        error: "Promo code cannot be used",
        message: validation.reason
      });
    }
    
    // If email provided, check if user has already used this code
    if (email && promo.hasBeenUsedBy(email)) {
      return res.status(400).json({ 
        valid: false,
        error: "Promo code already used",
        message: "You have already redeemed this promo code"
      });
    }
    
    console.log(`✅ User: Promo code "${promo.code}" is valid`);
    
    res.json({
      valid: true,
      promoCode: {
        code: promo.code,
        name: promo.name,
        description: promo.description,
        credits: promo.credits,
        campaign: promo.campaign
      },
      message: `Promo code "${promo.code}" is valid and will grant ${promo.credits} credits`
    });
    
  } catch (error) {
    console.error("❌ User: Error validating promo code:", error);
    res.status(500).json({ 
      valid: false,
      error: "Failed to validate promo code", 
      details: error.message 
    });
  }
});

module.exports = { PromoRoutes };