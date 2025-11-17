const User = require('../models/User');
const BinTag = require('../models/BinTag');
const generateToken = require('../utils/generateToken');
const generateQRCode = require('../utils/generateQRCode');
const generateVerificationCode = require('../utils/generateVerificationCode');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const path = require('path');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, phone, address, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user (unverified)
    const user = await User.create({
      name,
      email,
      phone,
      address,
      password,
      role: role || 'resident',
      isEmailVerified: false
    });

    // Generate verification code
    const verificationCode = generateVerificationCode();
    user.emailVerificationCode = verificationCode;
    user.emailVerificationExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send verification email
    const message = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Welcome to Smart Waste Management System!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering with us. Please verify your email address to complete your registration.</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-size: 14px; color: #6b7280;">Your verification code is:</p>
          <h1 style="margin: 10px 0; font-size: 36px; color: #0ea5e9; letter-spacing: 5px;">${verificationCode}</h1>
          <p style="margin: 0; font-size: 12px; color: #6b7280;">This code will expire in 10 minutes</p>
        </div>
        <p>If you didn't create an account, please ignore this email.</p>
        <p>Best regards,<br>Smart Waste Management Team</p>
      </div>
    `;

    const emailResult = await sendEmail({
      email: user.email,
      subject: 'Email Verification - Smart Waste Management',
      message
    });

    // For development: if email fails, log the code
    if (!emailResult.success) {
      console.log('\n⚠️  EMAIL FAILED TO SEND');
      console.log('📧 Verification Code for', user.email, ':', verificationCode);
      console.log('⏰ Expires at:', new Date(user.emailVerificationExpire).toLocaleString());
      console.log('💡 Configure email in .env or use this code for testing\n');
    }

    // Don't generate QR tag yet - wait for verification
    // Generate unique tag ID for later
    const tagCode = `TAG${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    user.tagId = tagCode;
    await user.save();

    // Don't generate QR code yet - only after verification
    // Return response asking for verification
    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email for verification code.',
      requiresVerification: true,
      data: {
        userId: user._id,
        email: user.email,
        message: 'A 6-digit verification code has been sent to your email',
        // Only include in development if email failed
        ...(process.env.NODE_ENV === 'development' && !emailResult.success ? {
          devNote: 'Email failed to send. Check backend console for verification code.',
          verificationCode: verificationCode
        } : {})
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if password matches (plain text comparison)
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Email verification is optional for login (can be enabled later)
    // if (!user.isEmailVerified) {
    //   return res.status(401).json({
    //     success: false,
    //     message: 'Please verify your email before logging in',
    //     requiresVerification: true,
    //     email: user.email
    //   });
    // }

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          role: user.role,
          tagId: user.tagId
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify email with code
// @route   POST /api/auth/verify-email
// @access  Public
exports.verifyEmail = async (req, res, next) => {
  try {
    const { email, verificationCode } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already verified
    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified'
      });
    }

    // Check if code matches and hasn't expired
    if (user.emailVerificationCode !== verificationCode) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code'
      });
    }

    if (Date.now() > user.emailVerificationExpire) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.'
      });
    }

    // Verify the user
    user.isEmailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    // Generate JWT token (don't create bin tag yet - user will enter their own QR code)
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Please bind your device.',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          role: user.role,
          tagId: user.tagId,
          isEmailVerified: user.isEmailVerified
        },
        requiresDeviceBinding: !user.tagId // True if user hasn't bound device yet
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend verification code
// @route   POST /api/auth/resend-verification
// @access  Public
exports.resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already verified
    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified'
      });
    }

    // Generate new verification code
    const verificationCode = generateVerificationCode();
    user.emailVerificationCode = verificationCode;
    user.emailVerificationExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send verification email
    const message = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Email Verification</h2>
        <p>Hi ${user.name},</p>
        <p>Here's your new verification code:</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-size: 14px; color: #6b7280;">Your verification code is:</p>
          <h1 style="margin: 10px 0; font-size: 36px; color: #0ea5e9; letter-spacing: 5px;">${verificationCode}</h1>
          <p style="margin: 0; font-size: 12px; color: #6b7280;">This code will expire in 10 minutes</p>
        </div>
        <p>Best regards,<br>Smart Waste Management Team</p>
      </div>
    `;

    const emailResult = await sendEmail({
      email: user.email,
      subject: 'Email Verification Code - Smart Waste Management',
      message
    });

    // For development: if email fails, log the code
    if (!emailResult.success) {
      console.log('\n⚠️  EMAIL FAILED TO SEND');
      console.log('📧 Verification Code for', user.email, ':', verificationCode);
      console.log('⏰ Expires at:', new Date(user.emailVerificationExpire).toLocaleString());
      console.log('💡 Configure email in .env or use this code for testing\n');
    }

    res.status(200).json({
      success: true,
      message: 'Verification code sent successfully',
      // Only include in development if email failed
      ...(process.env.NODE_ENV === 'development' && !emailResult.success ? {
        devNote: 'Email failed to send. Check backend console for verification code.',
        verificationCode: verificationCode
      } : {})
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get user's bin tag
    const binTag = await BinTag.findOne({ assignedTo: user._id });

    res.status(200).json({
      success: true,
      data: {
        user,
        binTag
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'User details updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.matchPassword(req.body.currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = req.body.newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bind device to user account
// @route   POST /api/auth/bind-device
// @access  Private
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
    const QRCode = require('qrcode');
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

// @desc    Unbind device from user account
// @route   POST /api/auth/unbind-device
// @access  Private
exports.unbindDevice = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.tagId) {
      return res.status(400).json({
        success: false,
        message: 'No device bound to your account'
      });
    }

    // Delete the bin tag
    await BinTag.findOneAndDelete({ tagCode: user.tagId });

    // Remove tag from user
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
