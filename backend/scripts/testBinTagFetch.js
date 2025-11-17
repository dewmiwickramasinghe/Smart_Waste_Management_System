const mongoose = require('mongoose');
const BinTag = require('../models/BinTag');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✓ Connected to MongoDB\n');
    
    const tagCode = 'MY-BIN-001';
    console.log(`Testing fetch for tagCode: ${tagCode}\n`);
    
    const binTag = await BinTag.findOne({ tagCode });
    
    if (binTag) {
      console.log('✅ BinTag found!');
      console.log('  tagCode:', binTag.tagCode);
      console.log('  assignedTo:', binTag.assignedTo);
      console.log('  status:', binTag.status);
      console.log('  currentVolume:', binTag.currentVolume);
      console.log('  batteryLevel:', binTag.batteryLevel);
      console.log('  qrCodeImage length:', binTag.qrCodeImage?.length || 0);
      console.log('\n✅ Data looks good!\n');
    } else {
      console.log('❌ BinTag NOT found\n');
    }
    
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
