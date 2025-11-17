/**
 * AuthController V2 - OOP-based controller using services
 * Demonstrates: Service Layer Pattern, Separation of Concerns
 * 
 * This is the refactored version using OOP principles.
 * The original authController.js is kept for backward compatibility.
 */

const AuthService = require('../classes/services/AuthService');
const EventManager = require('../classes/observers/EventManager');
const NotificationObserver = require('../classes/observers/NotificationObserver');
const QRCode = require('qrcode');
const User = require('../models/User');
const BinTag = require('../models/BinTag');

// Register observers
EventManager.subscribe('EMAIL_VERIFICATION', NotificationObserver);

/**
 * Register new user
 * Demonstrates: Using service layer
 */
exports.register = async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);
    
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Verify email
 * Demonstrates: Using service layer and observer pattern
 */
exports.verifyEmail = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    
    const result = await AuthService.verifyEmail(email, code);
    
    if (result.success) {
      // Notify observers of successful verification
      await EventManager.notify('EMAIL_VERIFICATION', {
        userId: result.data.user.id,
        user: result.data.user,
        code
      });
      
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * Demonstrates: Using service layer
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    const result = await AuthService.login(email, password);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(401).json(result);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Resend verification code
 * Demonstrates: Using service layer
 */
exports.resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    const result = await AuthService.resendVerification(email);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get user profile
 * Demonstrates: Using service layer
 */
exports.getMe = async (req, res, next) => {
  try {
    const result = await AuthService.getProfile(req.user.id);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Bind device
 * Note: This remains as-is for now, will be refactored to DeviceService later
 */
exports.bindDevice = async (req, res, next) => {
  try {
    const { qrCode } = req.body;

    if (!qrCode || !qrCode.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a QR code'
      });
    }

    const user = await User.findById(req.user.id);
    const userQrCode = qrCode.trim();

    // Generate QR code image
    const qrDataUrl = await QRCode.toDataURL(userQrCode, {
      width: 200,
      margin: 2
    });

    const fullAddress = `${user.address.street}, ${user.address.city}`;

    // Check if BinTag already exists for this QR code
    let binTag = await BinTag.findOne({ tagCode: userQrCode });
    
    if (!binTag) {
      // Create new BinTag with user's QR code
      binTag = await BinTag.create({
        tagCode: userQrCode,
        assignedTo: user._id,
        status: 'active',
        binType: 'regular',
        capacity: 50,
        location: fullAddress,
        qrCodeImage: qrDataUrl,
        currentVolume: 0,
        batteryLevel: 100,
        signalStrength: 100,
        settings: {
          alertThreshold: 80,
          autoCollectionRequest: false,
          notificationsEnabled: true
        }
      });
    }

    // Save QR code to user
    user.tagId = userQrCode;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device bound successfully',
      data: {
        binTag,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          tagId: user.tagId
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Unbind device
 */
exports.unbindDevice = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.tagId) {
      return res.status(400).json({
        success: false,
        message: 'No device bound to this account'
      });
    }

    user.tagId = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Device unbound successfully'
    });
  } catch (error) {
    next(error);
  }
};

