const IoTDevice = require('../models/IoTDevice');
const User = require('../models/User');
const QRCode = require('qrcode');

// @desc    Get all available (unbound) devices
// @route   GET /api/devices/available
// @access  Private
exports.getAvailableDevices = async (req, res, next) => {
  try {
    const devices = await IoTDevice.find({ 
      isBound: false,
      isActive: true 
    }).select('deviceId qrCode deviceName createdAt');

    res.status(200).json({
      success: true,
      count: devices.length,
      data: devices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's linked device
// @route   GET /api/devices/my-device
// @access  Private
exports.getMyDevice = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No device linked'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    res.status(200).json({
      success: true,
      data: device
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bind device to user by QR code
// @route   POST /api/devices/bind
// @access  Private
exports.bindDevice = async (req, res, next) => {
  try {
    const { qrCode, deviceName } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide device QR code'
      });
    }

    // Check if user already has a device
    const user = await User.findById(req.user.id);
    if (user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'You already have a device linked. Please unbind it first.'
      });
    }

    // Find device by QR code
    const device = await IoTDevice.findOne({ qrCode });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found. Please check the QR code.'
      });
    }

    if (!device.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This device is not active'
      });
    }

    if (device.isBound) {
      return res.status(400).json({
        success: false,
        message: 'This device is already bound to another user'
      });
    }

    // Bind device to user
    await device.bindToUser(req.user.id);
    
    // Update device name if provided
    if (deviceName) {
      device.deviceName = deviceName;
      await device.save();
    }

    // Update user
    user.linkedDeviceId = device._id;
    user.deviceSetupCompleted = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device successfully linked',
      data: device
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bind device to user by device ID (manual entry)
// @route   POST /api/devices/bind-manual
// @access  Private
exports.bindDeviceManual = async (req, res, next) => {
  try {
    const { deviceId, deviceName } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide device ID'
      });
    }

    // Check if user already has a device
    const user = await User.findById(req.user.id);
    if (user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'You already have a device linked. Please unbind it first.'
      });
    }

    // Find device by device ID
    const device = await IoTDevice.findOne({ deviceId });
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found. Please check the device ID.'
      });
    }

    if (!device.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This device is not active'
      });
    }

    if (device.isBound) {
      return res.status(400).json({
        success: false,
        message: 'This device is already bound to another user'
      });
    }

    // Bind device to user
    await device.bindToUser(req.user.id);
    
    // Update device name if provided
    if (deviceName) {
      device.deviceName = deviceName;
      await device.save();
    }

    // Update user
    user.linkedDeviceId = device._id;
    user.deviceSetupCompleted = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device successfully linked',
      data: device
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unbind device from user
// @route   POST /api/devices/unbind
// @access  Private
exports.unbindDevice = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'No device linked to your account'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (device) {
      await device.unbindFromUser();
    }

    // Update user
    user.linkedDeviceId = null;
    user.deviceSetupCompleted = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device successfully unlinked'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update device volume (manual mock)
// @route   PUT /api/devices/volume
// @access  Private
exports.updateVolume = async (req, res, next) => {
  try {
    const { volume } = req.body;

    if (volume === undefined || volume === null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide volume value'
      });
    }

    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'No device linked to your account'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    // Update volume
    await device.updateVolume(volume, 'manual');

    res.status(200).json({
      success: true,
      message: 'Volume updated successfully',
      data: {
        currentVolume: device.currentVolume,
        alerts: device.alerts.filter(alert => !alert.isResolved)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update device settings
// @route   PUT /api/devices/settings
// @access  Private
exports.updateSettings = async (req, res, next) => {
  try {
    const { deviceName, alertThreshold, autoCollectionRequest, notificationsEnabled } = req.body;

    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'No device linked to your account'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    // Update settings
    if (deviceName !== undefined) device.deviceName = deviceName;
    if (alertThreshold !== undefined) device.settings.alertThreshold = alertThreshold;
    if (autoCollectionRequest !== undefined) device.settings.autoCollectionRequest = autoCollectionRequest;
    if (notificationsEnabled !== undefined) device.settings.notificationsEnabled = notificationsEnabled;

    await device.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: device
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get device volume history
// @route   GET /api/devices/history
// @access  Private
exports.getVolumeHistory = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'No device linked to your account'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    res.status(200).json({
      success: true,
      data: device.volumeHistory.slice(-50).reverse() // Last 50 records, newest first
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve device alert
// @route   PUT /api/devices/alerts/:alertId/resolve
// @access  Private
exports.resolveAlert = async (req, res, next) => {
  try {
    const { alertId } = req.params;

    const user = await User.findById(req.user.id);
    
    if (!user.linkedDeviceId) {
      return res.status(400).json({
        success: false,
        message: 'No device linked to your account'
      });
    }

    const device = await IoTDevice.findById(user.linkedDeviceId);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    const alert = device.alerts.id(alertId);
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    alert.isResolved = true;
    alert.resolvedAt = new Date();
    await device.save();

    res.status(200).json({
      success: true,
      message: 'Alert resolved',
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Skip device setup (for later)
// @route   POST /api/devices/skip-setup
// @access  Private
exports.skipSetup = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Just mark that user acknowledged the setup (can do it later)
    user.deviceSetupCompleted = false; // They can set it up later
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device setup skipped. You can set it up later from your profile.'
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ADMIN FUNCTIONS
// ============================================

// @desc    Create new IoT device (Admin only)
// @route   POST /api/devices/admin/create
// @access  Private (Admin)
exports.createDevice = async (req, res, next) => {
  try {
    const { deviceId, maxCapacity, deviceName } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide device ID'
      });
    }

    // Check if device already exists
    const existingDevice = await IoTDevice.findOne({ deviceId });
    if (existingDevice) {
      return res.status(400).json({
        success: false,
        message: 'Device with this ID already exists'
      });
    }

    // Generate QR code
    const qrCodeData = `WASTE-BIN-${deviceId}-${Date.now()}`;
    const qrCodeImage = await QRCode.toDataURL(qrCodeData);

    // Create device
    const device = await IoTDevice.create({
      deviceId,
      qrCode: qrCodeData,
      maxCapacity: maxCapacity || 100,
      deviceName: deviceName || `Device ${deviceId}`
    });

    res.status(201).json({
      success: true,
      message: 'Device created successfully',
      data: {
        ...device.toObject(),
        qrCodeImage
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all devices (Admin only)
// @route   GET /api/devices/admin/all
// @access  Private (Admin)
exports.getAllDevices = async (req, res, next) => {
  try {
    const devices = await IoTDevice.find()
      .populate('userId', 'name email phone')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: devices.length,
      data: devices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete device (Admin only)
// @route   DELETE /api/devices/admin/:id
// @access  Private (Admin)
exports.deleteDevice = async (req, res, next) => {
  try {
    const device = await IoTDevice.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    // If device is bound, unbind it first
    if (device.isBound && device.userId) {
      const user = await User.findById(device.userId);
      if (user) {
        user.linkedDeviceId = null;
        user.deviceSetupCompleted = false;
        await user.save();
      }
    }

    await device.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Device deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

