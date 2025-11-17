const mongoose = require('mongoose');
const User = require('../models/User');
const BinTag = require('../models/BinTag');
require('dotenv').config();

const clearDeviceBindings = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');
    
    console.log('🧹 Clearing all device bindings...\n');
    
    // Delete all BinTags
    const deletedBinTags = await BinTag.deleteMany({});
    console.log(`✓ Deleted ${deletedBinTags.deletedCount} BinTag(s)`);
    
    // Clear tagId from all users (using $unset to remove the field completely)
    const updatedUsers = await User.updateMany(
      { tagId: { $exists: true, $ne: null } },
      { $unset: { tagId: "" } }
    );
    console.log(`✓ Cleared tagId from ${updatedUsers.modifiedCount} user(s)\n`);
    
    console.log('✅ All device bindings cleared!');
    console.log('   Users can now bind their own devices with their own QR codes.\n');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

clearDeviceBindings();

