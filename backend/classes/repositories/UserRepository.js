const BaseRepository = require('../base/BaseRepository');
const User = require('../../models/User');

/**
 * UserRepository - User data access layer
 * Demonstrates: Inheritance, Polymorphism, Repository Pattern
 */
class UserRepository extends BaseRepository {
  constructor() {
    super(User, 'User');
  }

  /**
   * Find user by email
   * Demonstrates: Method extension
   */
  async findByEmail(email) {
    return await this.findOne({ email });
  }

  /**
   * Find user by QR tag
   */
  async findByTagId(tagId) {
    return await this.findOne({ tagId });
  }

  /**
   * Find users by role
   */
  async findByRole(role) {
    return await this.findAll({ role });
  }

  /**
   * Create user with email verification
   * Demonstrates: Method override/extension
   */
  async createUser(userData) {
    // Add default values
    const userDataWithDefaults = {
      ...userData,
      isEmailVerified: false,
      role: userData.role || 'user'
    };

    return await this.create(userDataWithDefaults);
  }

  /**
   * Update user verification status
   */
  async verifyEmail(userId) {
    return await this.updateById(userId, {
      isEmailVerified: true,
      emailVerificationCode: undefined,
      emailVerificationExpire: undefined
    });
  }

  /**
   * Update verification code
   */
  async updateVerificationCode(userId, code, expiry) {
    return await this.updateById(userId, {
      emailVerificationCode: code,
      emailVerificationExpire: expiry
    });
  }

  /**
   * Bind device to user
   */
  async bindDevice(userId, tagId) {
    return await this.updateById(userId, { tagId });
  }

  /**
   * Unbind device from user
   */
  async unbindDevice(userId) {
    return await this.updateById(userId, { tagId: null });
  }

  /**
   * Find users with devices
   */
  async findUsersWithDevices() {
    return await this.findAll({ tagId: { $ne: null } });
  }

  /**
   * Check if email exists
   */
  async emailExists(email) {
    return await this.exists({ email });
  }

  /**
   * Get user statistics
   * Demonstrates: Custom business logic in repository
   */
  async getStatistics() {
    const pipeline = [
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ];

    const stats = await this.aggregate(pipeline);
    
    return {
      total: await this.count(),
      byRole: stats.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };
  }
}

// Singleton pattern - export single instance
module.exports = new UserRepository();

