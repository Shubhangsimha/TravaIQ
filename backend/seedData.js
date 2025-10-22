const mongoose = require("mongoose");
const { UserModel } = require("./models/User");
const { PromoCodeModel } = require("./models/PromoCode");
require("dotenv").config();

// MongoDB connection
const connectDB = async () => {
  const mongoUrls = [
    process.env.mongodb_url,
    "mongodb://127.0.0.1:27017/tripmaven",
    "mongodb://localhost:27017/tripmaven"
  ].filter(Boolean);

  for (const url of mongoUrls) {
    try {
      console.log(`🔗 Attempting to connect to MongoDB...`);
      await mongoose.connect(url, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      console.log(`✅ Connected to MongoDB: ${url.includes('mongodb+srv') ? 'Atlas' : 'Local'}`);
      return true;
    } catch (e) {
      console.log(`❌ Failed to connect to ${url.includes('mongodb+srv') ? 'Atlas' : 'Local'}: ${e.message}`);
      continue;
    }
  }
  throw new Error("Could not connect to any MongoDB instance");
};

// Seed Users
const seedUsers = async () => {
  console.log("\n👥 Seeding Users...");
  
  const users = [
    {
      email: "shubhangsimha@gmail.com",
      name: "Shubhang Simha",
      picture: "https://lh3.googleusercontent.com/a/default-user=s96-c",
      credits: 25,
      totalCreditsUsed: 15,
      tripCount: 3,
      role: "admin",
      isActive: true,
      lastLoginAt: new Date('2024-10-20T10:30:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-01-15T08:00:00')
        },
        {
          action: 'used',
          amount: -1,
          description: 'Trip generation - Tokyo, Japan',
          timestamp: new Date('2024-02-01T14:20:00')
        },
        {
          action: 'promo_redeemed',
          amount: 10,
          description: 'WELCOME10 promo code',
          promoCode: 'WELCOME10',
          timestamp: new Date('2024-02-05T16:45:00')
        },
        {
          action: 'admin_adjustment',
          amount: 15,
          description: 'Admin bonus for testing',
          adminEmail: 'admin@travaiq.com',
          timestamp: new Date('2024-03-01T12:00:00')
        },
        {
          action: 'used',
          amount: -2,
          description: 'Trip generation - Paris, France',
          timestamp: new Date('2024-03-15T09:30:00')
        }
      ]
    },
    {
      email: "john.doe@gmail.com",
      name: "John Doe",
      picture: "https://ui-avatars.com/api/?name=John+Doe&background=random",
      credits: 8,
      totalCreditsUsed: 12,
      tripCount: 4,
      role: "user",
      isActive: true,
      lastLoginAt: new Date('2024-10-19T15:45:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-03-10T12:30:00')
        },
        {
          action: 'used',
          amount: -1,
          description: 'Trip generation - Paris, France',
          timestamp: new Date('2024-03-15T10:15:00')
        },
        {
          action: 'promo_redeemed',
          amount: 5,
          description: 'BONUS5 promo code',
          promoCode: 'BONUS5',
          timestamp: new Date('2024-04-01T14:20:00')
        },
        {
          action: 'used',
          amount: -3,
          description: 'Multiple trip generations',
          timestamp: new Date('2024-04-15T11:30:00')
        }
      ]
    },
    {
      email: "sarah.wilson@gmail.com", 
      name: "Sarah Wilson",
      picture: "https://ui-avatars.com/api/?name=Sarah+Wilson&background=random",
      credits: 2,
      totalCreditsUsed: 8,
      tripCount: 2,
      role: "user",
      isActive: true,
      lastLoginAt: new Date('2024-10-18T09:20:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-05-22T14:15:00')
        },
        {
          action: 'promo_redeemed',
          amount: 5,
          description: 'BONUS5 promo code',
          promoCode: 'BONUS5',
          timestamp: new Date('2024-06-01T11:30:00')
        },
        {
          action: 'used',
          amount: -2,
          description: 'Trip generations',
          timestamp: new Date('2024-06-15T16:45:00')
        }
      ]
    },
    {
      email: "mike.johnson@gmail.com",
      name: "Mike Johnson", 
      picture: "https://ui-avatars.com/api/?name=Mike+Johnson&background=random",
      credits: 15,
      totalCreditsUsed: 5,
      tripCount: 1,
      role: "user",
      isActive: false, // Inactive user
      lastLoginAt: new Date('2024-09-28T13:10:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-07-08T16:45:00')
        },
        {
          action: 'admin_adjustment',
          amount: 17,
          description: 'Admin credit bonus for beta testing',
          adminEmail: 'shubhangsimha@gmail.com',
          timestamp: new Date('2024-07-10T10:00:00')
        },
        {
          action: 'used',
          amount: -1,
          description: 'Trip generation - London, UK',
          timestamp: new Date('2024-07-20T14:30:00')
        }
      ]
    },
    {
      email: "emily.chen@gmail.com",
      name: "Emily Chen",
      picture: "https://ui-avatars.com/api/?name=Emily+Chen&background=random", 
      credits: 3,
      totalCreditsUsed: 0,
      tripCount: 0,
      role: "user",
      isActive: true,
      lastLoginAt: new Date('2024-10-20T08:00:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-10-20T08:00:00')
        }
      ]
    },
    {
      email: "alex.martinez@gmail.com",
      name: "Alex Martinez",
      picture: "https://ui-avatars.com/api/?name=Alex+Martinez&background=random",
      credits: 0,
      totalCreditsUsed: 15,
      tripCount: 5,
      role: "user",
      isActive: true,
      lastLoginAt: new Date('2024-10-17T20:15:00'),
      creditHistory: [
        {
          action: 'added',
          amount: 3,
          description: 'Initial signup bonus',
          timestamp: new Date('2024-02-10T09:00:00')
        },
        {
          action: 'promo_redeemed',
          amount: 10,
          description: 'WELCOME10 promo code',
          promoCode: 'WELCOME10',
          timestamp: new Date('2024-02-12T11:30:00')
        },
        {
          action: 'used',
          amount: -5,
          description: 'Multiple trip generations',
          timestamp: new Date('2024-03-01T15:45:00')
        }
      ]
    }
  ];

  try {
    // Clear existing users first
    await UserModel.deleteMany({});
    console.log("🗑️ Cleared existing users");
    
    // Insert new users
    const createdUsers = await UserModel.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users successfully`);
    
    createdUsers.forEach(user => {
      console.log(`   📧 ${user.email} - ${user.name} (${user.role})`);
    });
    
  } catch (error) {
    console.error("❌ Error seeding users:", error);
  }
};

// Seed Promo Codes
const seedPromoCodes = async () => {
  console.log("\n🎟️ Seeding Promo Codes...");
  
  const promoCodes = [
    {
      code: "WELCOME10",
      name: "Welcome Bonus",
      description: "Welcome new users with 10 free credits",
      credits: 10,
      maxUses: null, // Unlimited
      currentUses: 47,
      isActive: true,
      expiresAt: new Date('2025-12-31T23:59:59'),
      createdBy: "admin@travaiq.com",
      campaign: "New User Onboarding",
      usageHistory: [
        {
          userEmail: "shubhangsimha@gmail.com",
          redeemedAt: new Date('2024-02-05T16:45:00'),
          creditsGranted: 10
        },
        {
          userEmail: "alex.martinez@gmail.com", 
          redeemedAt: new Date('2024-02-12T11:30:00'),
          creditsGranted: 10
        }
      ]
    },
    {
      code: "BONUS5",
      name: "Bonus Package",
      description: "5 bonus credits for existing users",
      credits: 5,
      maxUses: 500,
      currentUses: 123,
      isActive: true,
      expiresAt: new Date('2025-06-30T23:59:59'),
      createdBy: "admin@travaiq.com",
      campaign: "User Retention",
      usageHistory: [
        {
          userEmail: "john.doe@gmail.com",
          redeemedAt: new Date('2024-04-01T14:20:00'),
          creditsGranted: 5
        },
        {
          userEmail: "sarah.wilson@gmail.com",
          redeemedAt: new Date('2024-06-01T11:30:00'),
          creditsGranted: 5
        }
      ]
    },
    {
      code: "TESTCODE",
      name: "Test Code",
      description: "Testing promo code functionality", 
      credits: 1,
      maxUses: 1000,
      currentUses: 856,
      isActive: true,
      expiresAt: null, // Never expires
      createdBy: "shubhangsimha@gmail.com",
      campaign: "Development Testing",
      usageHistory: []
    },
    {
      code: "HOLIDAY25",
      name: "Holiday Special",
      description: "Special holiday promotion with 25 credits",
      credits: 25,
      maxUses: 100,
      currentUses: 23,
      isActive: true,
      expiresAt: new Date('2024-12-31T23:59:59'),
      createdBy: "admin@travaiq.com",
      campaign: "Holiday 2024",
      usageHistory: []
    },
    {
      code: "EXPIRED",
      name: "Expired Code",
      description: "This code has expired (for testing)",
      credits: 15,
      maxUses: 50,
      currentUses: 12,
      isActive: false,
      expiresAt: new Date('2024-01-01T00:00:00'), // Expired
      createdBy: "admin@travaiq.com", 
      campaign: "Past Campaign",
      usageHistory: []
    }
  ];

  try {
    // Clear existing promo codes first
    await PromoCodeModel.deleteMany({});
    console.log("🗑️ Cleared existing promo codes");
    
    // Insert new promo codes
    const createdPromoCodes = await PromoCodeModel.insertMany(promoCodes);
    console.log(`✅ Created ${createdPromoCodes.length} promo codes successfully`);
    
    createdPromoCodes.forEach(promo => {
      console.log(`   🎟️ ${promo.code} - ${promo.name} (${promo.credits} credits, ${promo.isActive ? 'active' : 'inactive'})`);
    });
    
  } catch (error) {
    console.error("❌ Error seeding promo codes:", error);
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log("🌱 =======================================");
    console.log("   TRAVAIQ Database Seeding Started");
    console.log("=======================================");
    
    await connectDB();
    await seedUsers();
    await seedPromoCodes();
    
    console.log("\n✅ =======================================");
    console.log("   Database Seeding Completed!");
    console.log("=======================================");
    console.log("📊 Summary:");
    console.log("   - Users: 6 total (1 admin, 5 users, 1 inactive)");
    console.log("   - Promo Codes: 5 total (4 active, 1 expired)");
    console.log("   - Ready for frontend integration!");
    console.log("=======================================\n");
    
  } catch (error) {
    console.error("❌ Database seeding failed:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");
    process.exit(0);
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };