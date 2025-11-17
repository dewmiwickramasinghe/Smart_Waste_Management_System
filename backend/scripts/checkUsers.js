const mongoose = require('mongoose');
const User = require('../models/User');
const BinTag = require('../models/BinTag');
require('dotenv').config();

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');
    console.log('📊 All Users Status:\n');
    
    const users = await User.find({}).select('email tagId');
    
    for (const user of users) {
      console.log(`  ${user.email}:`);
      console.log(`    tagId: ${user.tagId || 'None'}`);
      console.log(`    Has device: ${!!user.tagId ? 'Yes' : 'No'}`);
      console.log('');
    }
    
    console.log('📦 All BinTags:\n');
    const binTags = await BinTag.find({}).select('tagCode assignedTo');
    
    if (binTags.length === 0) {
      console.log('  No BinTags found\n');
    } else {
      for (const tag of binTags) {
        console.log(`  ${tag.tagCode} → assigned to: ${tag.assignedTo}`);
      }
      console.log('');
    }
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkUsers();

