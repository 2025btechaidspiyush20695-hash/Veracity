import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import University from './models/universityModel.js';
import connectDB from './config/db.js';

dotenv.config();

connectDB();

const updateProducts = async () => {
  try {
    const universities = await University.find();
    if (universities.length === 0) {
      console.log('No universities found. Run seedUniversities.js first.');
      process.exit();
    }
    const uniIds = universities.map(u => u._id.toString());
    
    const productsPath = path.resolve('../Veracity/src/data/products.js');
    let content = fs.readFileSync(productsPath, 'utf8');
    
    const arrayMatch = content.match(/const products = (\[[\s\S]*\]);?\s*export default products;/);
    if (arrayMatch && arrayMatch[1]) {
      let productsArray = eval(arrayMatch[1]);
      
      productsArray = productsArray.map(p => {
        if (!p.university) {
          p.university = uniIds[Math.floor(Math.random() * uniIds.length)];
        }
        return p;
      });
      
      const newContent = `const products = ${JSON.stringify(productsArray, null, 2)};\n\nexport default products;\n`;
      fs.writeFileSync(productsPath, newContent, 'utf8');
      console.log('✅ Updated products.js with university fields!');
    } else {
      console.log('Could not parse products.js');
    }
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

updateProducts();
