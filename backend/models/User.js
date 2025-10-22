const mongoose = require("mongoose");
const { Schema } = mongoose;

// TRIPMAVEN User Schema with Credit System
const UserSchema = new Schema(
  {
    email: { 
      type: String, 
      required: true, 
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      description: "User's email address (primary identifier)"
    },
    name: { 
      type: String, 
      required: true,
      trim: true,
      description: "User's display name"
    },
    picture: { 
      type: String,
      description: "User's profile picture URL"
    },
    
    // Credit System
    credits: {
      type: Number,
      default: 3, // Default 3 free trip generations
      min: 0,
      description: "Available trip generation credits"
    },
    totalCreditsUsed: {
      type: Number,
      default: 0,
      min: 0,
      description: "Total credits used by user"
    },
    
    // User Management
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      description: "User role for authorization"
    },
    isActive: {
      type: Boolean,
      default: true,
      description: "Whether user account is active"
    },
    lastLoginAt: {
      type: Date,
      default: Date.now,
      description: "Last login timestamp"
    },
    
    // Credit History for auditing
    creditHistory: [{
      action: {
        type: String,
        enum: ['used', 'added', 'promo_redeemed', 'admin_adjustment'],
        required: true
      },
      amount: {
        type: Number,
        required: true
      },
      description: {
        type: String,
        required: true
      },
      promoCode: {
        type: String,
        default: null
      },
      adminEmail: {
        type: String,
        default: null
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    
    // Legacy fields (keeping for backward compatibility)
    preferences: {
      defaultBudget: { 
        type: String,
        enum: ['Economy', 'Moderate', 'Luxury', ''],
        default: '',
        description: "User's preferred budget category"
      },
      defaultTraveler: { 
        type: String,
        enum: ['Solo', 'Couple', 'Family', 'Friends', ''],
        default: '',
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

// Indexes for efficient querying
// UserSchema.index({ email: 1 }); // Already defined in schema with index: true
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ credits: 1 });
UserSchema.index({ createdAt: -1 });

// Instance methods for credit management
UserSchema.methods.useCredit = function(description = 'Trip generation') {
  if (this.credits <= 0) {
    throw new Error('Insufficient credits');
  }
  
  this.credits -= 1;
  this.totalCreditsUsed += 1;
  this.tripCount += 1;
  this.creditHistory.push({
    action: 'used',
    amount: -1,
    description
  });
  
  return this.save();
};

UserSchema.methods.addCredits = function(amount, description, promoCode = null, adminEmail = null) {
  this.credits += amount;
  
  const historyEntry = {
    action: promoCode ? 'promo_redeemed' : (adminEmail ? 'admin_adjustment' : 'added'),
    amount,
    description
  };
  
  if (promoCode) historyEntry.promoCode = promoCode;
  if (adminEmail) historyEntry.adminEmail = adminEmail;
  
  this.creditHistory.push(historyEntry);
  
  return this.save();
};

UserSchema.methods.hasCredits = function() {
  return this.credits > 0;
};

UserSchema.methods.getCreditSummary = function() {
  return {
    current: this.credits,
    used: this.totalCreditsUsed,
    history: this.creditHistory.slice(-10) // Last 10 transactions
  };
};

// Static methods
UserSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

UserSchema.statics.getActiveUsers = function() {
  return this.find({ isActive: true }).sort({ createdAt: -1 });
};

UserSchema.statics.getUserStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
        totalCreditsInSystem: { $sum: '$credits' },
        totalCreditsUsed: { $sum: '$totalCreditsUsed' },
        averageCreditsPerUser: { $avg: '$credits' }
      }
    }
  ]);
};

const UserModel = mongoose.model("TravaIQ-User", UserSchema);
module.exports = { UserModel };
