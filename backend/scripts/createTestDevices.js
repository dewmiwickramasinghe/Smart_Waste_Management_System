const mongoose = require('mongoose');
const IoTDevice = require('../models/IoTDevice');
require('dotenv').config();

const createTestDevices = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');
    
    const devices = [
      {
        deviceId: 'WB-001',
        qrCode: 'WASTE-BIN-WB-001-1234567890',
        deviceName: 'Test Bin 001',
        maxCapacity: 100
      },
      {
        deviceId: 'WB-002',
        qrCode: 'WASTE-BIN-WB-002-1234567891',
        deviceName: 'Test Bin 002',
        maxCapacity: 100
      },
      {
        deviceId: 'WB-003',
        qrCode: 'WASTE-BIN-WB-003-1234567892',
        deviceName: 'Test Bin 003',
        maxCapacity: 100
      }
    ];
    
    console.log('\n📦 Creating test IoT devices...\n');
    
    for (const deviceData of devices) {
      const existing = await IoTDevice.findOne({ deviceId: deviceData.deviceId });
      if (!existing) {
        await IoTDevice.create(deviceData);
        console.log(`✓ Created device: ${deviceData.deviceId}`);
        console.log(`  QR Code: ${deviceData.qrCode}`);
        console.log(`  Device Name: ${deviceData.deviceName}\n`);
      } else {
        console.log(`- Device already exists: ${deviceData.deviceId}`);
        console.log(`  QR Code: ${existing.qrCode}`);
        console.log(`  Is Bound: ${existing.isBound ? 'Yes' : 'No'}\n`);
      }
    }
    
    console.log('✅ Test devices setup complete!\n');
    console.log('You can now use these QR codes in the device setup page:');
    console.log('  - WASTE-BIN-WB-001-1234567890');
    console.log('  - WASTE-BIN-WB-002-1234567891');
    console.log('  - WASTE-BIN-WB-003-1234567892\n');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createTestDevices();

