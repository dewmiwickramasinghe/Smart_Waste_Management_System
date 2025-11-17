const BaseRepository = require('../base/BaseRepository');
const CollectionRequest = require('../../models/CollectionRequest');

/**
 * CollectionRepository - Collection request data access layer
 * Demonstrates: Inheritance, Repository Pattern
 */
class CollectionRepository extends BaseRepository {
  constructor() {
    super(CollectionRequest, 'CollectionRequest');
  }

  /**
   * Find collections by user
   */
  async findByUser(userId, options = {}) {
    return await this.findAll({ userId }, options);
  }

  /**
   * Find collections by status
   */
  async findByStatus(status, options = {}) {
    return await this.findAll({ status }, options);
  }

  /**
   * Find pending collections
   */
  async findPending(options = {}) {
    return await this.findByStatus('pending', options);
  }

  /**
   * Find confirmed collections
   */
  async findConfirmed(options = {}) {
    return await this.findByStatus('confirmed', options);
  }

  /**
   * Find user's collections with populated data
   */
  async findUserCollectionsWithDetails(userId) {
    return await this.findAll(
      { userId },
      { populate: ['binTagId', 'driverId'] }
    );
  }

  /**
   * Update collection status
   */
  async updateStatus(collectionId, status, additionalData = {}) {
    return await this.updateById(collectionId, {
      status,
      ...additionalData
    });
  }

  /**
   * Assign driver to collection
   */
  async assignDriver(collectionId, driverId) {
    return await this.updateById(collectionId, {
      driverId,
      status: 'confirmed'
    });
  }

  /**
   * Complete collection
   */
  async complete(collectionId) {
    return await this.updateById(collectionId, {
      status: 'completed',
      actualDate: new Date()
    });
  }

  /**
   * Cancel collection
   */
  async cancel(collectionId, reason = '') {
    return await this.updateById(collectionId, {
      status: 'cancelled',
      notes: reason
    });
  }

  /**
   * Get collection statistics
   */
  async getStatistics(filter = {}) {
    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalFees: { $sum: '$collectionFee' }
        }
      }
    ];

    const stats = await this.aggregate(pipeline);
    
    return {
      total: await this.count(filter),
      byStatus: stats.reduce((acc, item) => {
        acc[item._id] = {
          count: item.count,
          totalFees: item.totalFees
        };
        return acc;
      }, {})
    };
  }

  /**
   * Get waste type distribution
   */
  async getWasteTypeDistribution(filter = {}) {
    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: '$wasteType',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ];

    return await this.aggregate(pipeline);
  }

  /**
   * Get collections for date range
   */
  async findByDateRange(startDate, endDate, options = {}) {
    return await this.findAll({
      preferredDate: {
        $gte: startDate,
        $lte: endDate
      }
    }, options);
  }
}

// Singleton pattern
module.exports = new CollectionRepository();

