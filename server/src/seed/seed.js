import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import { ENV } from '../config/env.js';
import { seedData } from './seedData.js';

const runSeed = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(ENV.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

    await seedData({ force: true });

    console.log('\n======================================================');
    console.log('Database seeding completed successfully!');
    console.log('------------------------------------------------------');
    console.log('DEMO ACCOUNTS READY:');
    console.log('• Admin:    admin@campuscare.edu     / Admin@123');
    console.log('• Staff:    warden@campuscare.edu    / Staff@123  (Hostel)');
    console.log('• Staff:    itadmin@campuscare.edu   / Staff@123  (IT/Network)');
    console.log('• Staff:    safety@campuscare.edu    / Staff@123  (Safety & Discipline)');
    console.log('• Student:  dharshan@student.edu     / Student@123');
    console.log('• Student:  ananya@student.edu       / Student@123');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error during seeding:', error);
    process.exit(1);
  }
};

runSeed();
