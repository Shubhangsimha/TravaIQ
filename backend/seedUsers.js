const mongoose = require('mongoose');
const { UserModel } = require('./models/User');
require('dotenv').config();

const mongodb_url = process.env.mongodb_url;

// Realistic test users data
const testUsers = [
  {
    email: 'shubhangsimha@gmail.com',
    name: 'Shubhang Simha',
    picture: 'https://ui-avatars.com/api/?name=Shubhang+Simha&background=random',
    credits: 25,
    totalCreditsUsed: 18,
    role: 'admin',
    isActive: true,
    tripCount: 6,
    preferences: {
      defaultBudget: 'Luxury',
      defaultTraveler: 'Solo'
    }
  },
  {
    email: 'sarah.wilson@gmail.com', 
    name: 'Sarah Wilson',
    picture: 'https://ui-avatars.com/api/?name=Sarah+Wilson&background=random',
    credits: 2,
    totalCreditsUsed: 8,
    role: 'user',
    isActive: true,
    tripCount: 4,
    preferences: {
      defaultBudget: 'Moderate',
      defaultTraveler: 'Family'
    }
  },
  {
    email: 'mike.johnson@gmail.com',
    name: 'Mike Johnson', 
    picture: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=random',
    credits: 15,
    totalCreditsUsed: 5,
    role: 'user',
    isActive: true,
    tripCount: 2,
    preferences: {
      defaultBudget: 'Economy',
      defaultTraveler: 'Couple'
    }
  },
  {
    email: 'emily.chen@gmail.com',
    name: 'Emily Chen',
    picture: 'https://ui-avatars.com/api/?name=Emily+Chen&background=random', 
    credits: 3,
    totalCreditsUsed: 12,
    role: 'user',
    isActive: true,
    tripCount: 5,
    preferences: {
      defaultBudget: 'Moderate',
      defaultTraveler: 'Friends'
    }
  },
  {
    email: 'alex.martinez@gmail.com',
    name: 'Alex Martinez',
    picture: 'https://ui-avatars.com/api/?name=Alex+Martinez&background=random',
    credits: 0,
    totalCreditsUsed: 16,
    role: 'user',
    isActive: true,
    tripCount: 8,
    preferences: {
      defaultBudget: 'Luxury',
      defaultTraveler: 'Solo'
    }
  },
  {
    email: 'john.doe@gmail.com',
    name: 'John Doe',
    picture: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
    credits: 8,
    totalCreditsUsed: 12,
    role: 'user', 
    isActive: true,
    tripCount: 4,
    preferences: {
      defaultBudget: 'Moderate',
      defaultTraveler: 'Family'
    }
  }
];

async function seedUsers() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(mongodb_url, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ Connected to MongoDB');

    console.log('🌱 Seeding users...');
    
    for (const userData of testUsers) {
      try {
        // Use upsert to create or update user
        const user = await UserModel.findOneAndUpdate(
          { email: userData.email },
          {
            $set: {
              name: userData.name,
              picture: userData.picture,
              credits: userData.credits,
              totalCreditsUsed: userData.totalCreditsUsed,
              role: userData.role,
              isActive: userData.isActive,
              tripCount: userData.tripCount,
              preferences: userData.preferences
            }
          },
          { 
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
          }
        );
        console.log(`✅ User created/updated: ${user.name} (${user.email})`);
      } catch (error) {
        console.error(`❌ Error seeding user ${userData.email}:`, error.message);
      }
    }

    console.log('🎉 User seeding completed!');
    
    // Verify the seeded data
    const totalUsers = await UserModel.countDocuments();
    console.log(`📊 Total users in database: ${totalUsers}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
}

seedUsers();