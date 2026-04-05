import mongoose from 'mongoose';
import dotenv from 'dotenv';
import University from './models/universityModel.js';
import connectDB from './config/db.js';

dotenv.config();

connectDB();

const seedUniversities = async () => {
  try {
    await University.deleteMany();

    const universities = [
      { name: 'Delhi University', location: { lat: 28.6896, lng: 77.2045 } },
      { name: 'Indian Institute of Technology (IIT) Bombay', location: { lat: 19.1334, lng: 72.9133 } },
      { name: 'Stanford University', location: { lat: 37.4275, lng: -122.1697 } },
      { name: 'Massachusetts Institute of Technology (MIT)', location: { lat: 42.3601, lng: -71.0942 } }
    ];

    const inserted = await University.insertMany(universities);
    console.log('✅ Universities seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error with script: ${error.message}`);
    process.exit(1);
  }
};

seedUniversities();
