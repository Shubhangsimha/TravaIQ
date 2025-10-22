const mongoose = require("mongoose");
const { Schema } = mongoose;

// Promo Code Schema
const PromoCodeSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
      minlength: 3,
      maxlength: 20,
      match: /^[A-Z0-9]+$/,
      description: "Unique promotional code"
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      description: "Human-readable name for the promo code"
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
      description: "Description of what the promo code offers"
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      description: "Number of credits this promo code grants"
    },
    maxUses: {
      type: Number,
      default: null, // null means unlimited
      min: 1,
      description: "Maximum number of times this code can be used (null = unlimited)"
    },
    currentUses: {
      type: Number,
      default: 0,
      min: 0,
      description: "Current number of times this code has been used"
    },
    isActive: {
      type: Boolean,
      default: true,
      description: "Whether the promo code is currently active"
    },
    expiresAt: {
      type: Date,
      default: null, // null means never expires
      description: "Expiration date of the promo code (null = never expires)"
    },
    createdBy: {
      type: String,
      required: true,
      description: "Email of admin who created this promo code"
    },
    usageHistory: [{
      userEmail: {
        type: String,
        required: true,
        lowercase: true
      },
      redeemedAt: {
        type: Date,
        default: Date.now
      },
      creditsGranted: {
        type: Number,
        required: true
      }
    }],
    // Campaign tracking (optional)
    campaign: {
      type: String,
      default: null,
      description: "Campaign or source this promo code belongs to"
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }]
  },
  {
    timestamps: true,
    collection: "travaiq-promocodes"
  }
);

// Compound indexes
PromoCodeSchema.index({ code: 1, isActive: 1 });
PromoCodeSchema.index({ isActive: 1, expiresAt: 1 });
PromoCodeSchema.index({ createdBy: 1, createdAt: -1 });

// Virtual for remaining uses
PromoCodeSchema.virtual('remainingUses').get(function() {
  if (this.maxUses === null) return 'Unlimited';
  return Math.max(0, this.maxUses - this.currentUses);
});

// Instance methods
PromoCodeSchema.methods.canBeUsed = function() {
  // Check if code is active
  if (!this.isActive) {
    return { valid: false, reason: 'Promo code is inactive' };
  }
  
  // Check expiration
  if (this.expiresAt && new Date() > this.expiresAt) {
    return { valid: false, reason: 'Promo code has expired' };
  }
  
  // Check usage limits
  if (this.maxUses !== null && this.currentUses >= this.maxUses) {
    return { valid: false, reason: 'Promo code usage limit reached' };
  }
  
  return { valid: true };
};

PromoCodeSchema.methods.hasBeenUsedBy = function(userEmail) {
  return this.usageHistory.some(usage => 
    usage.userEmail.toLowerCase() === userEmail.toLowerCase()
  );
};

PromoCodeSchema.methods.useCode = function(userEmail, creditsGranted = null) {
  const validation = this.canBeUsed();
  if (!validation.valid) {
    throw new Error(validation.reason);
  }
  
  if (this.hasBeenUsedBy(userEmail)) {
    throw new Error('Promo code already used by this user');
  }
  
  this.currentUses += 1;
  this.usageHistory.push({
    userEmail: userEmail.toLowerCase(),
    creditsGranted: creditsGranted || this.credits
  });
  
  return this.save();
};

PromoCodeSchema.methods.getUsageStats = function() {
  return {
    totalUses: this.currentUses,
    maxUses: this.maxUses,
    remainingUses: this.maxUses ? Math.max(0, this.maxUses - this.currentUses) : 'Unlimited',
    usageRate: this.maxUses ? (this.currentUses / this.maxUses * 100).toFixed(1) + '%' : 'N/A',
    uniqueUsers: this.usageHistory.length,
    isExpired: this.expiresAt ? new Date() > this.expiresAt : false
  };
};

// Static methods
PromoCodeSchema.statics.findByCode = function(code) {
  return this.findOne({ 
    code: code.toUpperCase().trim(),
    isActive: true 
  });
};

PromoCodeSchema.statics.getActivePromoCodes = function() {
  return this.find({
    isActive: true,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  }).sort({ createdAt: -1 });
};

PromoCodeSchema.statics.getPromoCodeStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalCodes: { $sum: 1 },
        activeCodes: { $sum: { $cond: ['$isActive', 1, 0] } },
        totalUses: { $sum: '$currentUses' },
        totalCreditsDistributed: { 
          $sum: { $multiply: ['$currentUses', '$credits'] }
        },
        averageUsesPerCode: { $avg: '$currentUses' }
      }
    }
  ]);
};

PromoCodeSchema.statics.generateUniqueCode = async function(prefix = '', length = 8) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    let code = prefix;
    for (let i = code.length; i < length; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    const existing = await this.findOne({ code });
    if (!existing) return code;
    
    attempts++;
  }
  
  throw new Error('Unable to generate unique promo code');
};

const PromoCodeModel = mongoose.model("TravaIQ-PromoCode", PromoCodeSchema);
module.exports = { PromoCodeModel };