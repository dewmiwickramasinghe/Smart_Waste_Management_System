const BaseService = require('../base/BaseService');
const UserRepository = require('../repositories/UserRepository');
const EmailService = require('./EmailService');
const generateToken = require('../../utils/generateToken');
const generateVerificationCode = require('../../utils/generateVerificationCode');

/**
 * AuthService - Authentication business logic
 * Demonstrates: Inheritance, Encapsulation, Service Pattern
 */
class AuthService extends BaseService {
  constructor() {
    super('AuthService');
    this.userRepository = UserRepository;
    this.emailService = EmailService;
  }

  /**
   * Register new user
   * Demonstrates: Business logic encapsulation
   */
  async register(userData) {
    try {
      this._log('Registering new user', { email: userData.email });

      // Validate required fields
      this._validateRequired(userData, ['name', 'email', 'password', 'phone']);

      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Generate verification code
      const verificationCode = generateVerificationCode();
      const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Create user
      const user = await this.userRepository.createUser({
        ...userData,
        emailVerificationCode: verificationCode,
        emailVerificationExpire: verificationExpiry
      });

      // Send verification email
      try {
        await this.emailService.sendVerificationEmail(
          user.email,
          user.name,
          verificationCode
        );
        this._log('Verification email sent successfully');
      } catch (emailError) {
        this._logError('Failed to send verification email', emailError);
        
        // In development, log the code
        if (process.env.NODE_ENV === 'development') {
          console.log(`\n🔐 Verification Code for ${user.email}: ${verificationCode}\n`);
        }
      }

      return this._successResponse(
        {
          userId: user._id,
          email: user.email,
          requiresVerification: true
        },
        'Registration successful. Please check your email for verification code.'
      );
    } catch (error) {
      return this._handleError(error, 'register');
    }
  }

  /**
   * Verify user email
   */
  async verifyEmail(email, code) {
    try {
      this._log('Verifying email', { email });

      // Find user
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if already verified
      if (user.isEmailVerified) {
        throw new Error('Email already verified');
      }

      // Verify code
      if (user.emailVerificationCode !== code) {
        throw new Error('Invalid verification code');
      }

      // Check expiry
      if (new Date() > user.emailVerificationExpire) {
        throw new Error('Verification code has expired');
      }

      // Update user
      await this.userRepository.verifyEmail(user._id);

      // Generate token
      const token = generateToken(user._id);

      this._log('Email verified successfully', { userId: user._id });

      return this._successResponse(
        {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
          },
          requiresDeviceBinding: !user.tagId
        },
        'Email verified successfully'
      );
    } catch (error) {
      return this._handleError(error, 'verifyEmail');
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      this._log('User login attempt', { email });

      // Validate
      if (!email || !password) {
        throw new Error('Please provide email and password');
      }

      // Find user
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check password (plain text comparison as per user request)
      if (user.password !== password) {
        throw new Error('Invalid email or password');
      }

      // Generate token
      const token = generateToken(user._id);

      this._log('Login successful', { userId: user._id });

      return this._successResponse(
        {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            tagId: user.tagId
          }
        },
        'Login successful'
      );
    } catch (error) {
      return this._handleError(error, 'login');
    }
  }

  /**
   * Resend verification code
   */
  async resendVerification(email) {
    try {
      this._log('Resending verification code', { email });

      // Find user
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if already verified
      if (user.isEmailVerified) {
        throw new Error('Email already verified');
      }

      // Generate new code
      const verificationCode = generateVerificationCode();
      const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000);

      // Update user
      await this.userRepository.updateVerificationCode(
        user._id,
        verificationCode,
        verificationExpiry
      );

      // Send email
      try {
        await this.emailService.sendVerificationEmail(
          user.email,
          user.name,
          verificationCode
        );
      } catch (emailError) {
        if (process.env.NODE_ENV === 'development') {
          console.log(`\n🔐 Verification Code for ${user.email}: ${verificationCode}\n`);
        }
      }

      return this._successResponse(
        null,
        'Verification code sent successfully'
      );
    } catch (error) {
      return this._handleError(error, 'resendVerification');
    }
  }

  /**
   * Get user profile
   */
  async getProfile(userId) {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      return this._successResponse({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          role: user.role,
          tagId: user.tagId,
          isEmailVerified: user.isEmailVerified
        }
      });
    } catch (error) {
      return this._handleError(error, 'getProfile');
    }
  }
}

// Singleton pattern
module.exports = new AuthService();

