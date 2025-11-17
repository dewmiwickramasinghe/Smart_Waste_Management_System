const Notification = require('../../models/Notification');
const EmailService = require('../services/EmailService');
const UserRepository = require('../repositories/UserRepository');

/**
 * NotificationObserver - Observer for notification events
 * Demonstrates: Observer Pattern
 */
class NotificationObserver {
  constructor() {
    this.name = 'NotificationObserver';
  }

  /**
   * Update method called when event is triggered
   * Demonstrates: Observer Pattern interface
   */
  async update(eventType, data) {
    console.log(`[${this.name}] Received event: ${eventType}`);

    switch (eventType) {
      case 'COLLECTION_ACCEPTED':
        await this.#handleCollectionAccepted(data);
        break;
      
      case 'COLLECTION_DECLINED':
        await this.#handleCollectionDeclined(data);
        break;
      
      case 'COLLECTION_COMPLETED':
        await this.#handleCollectionCompleted(data);
        break;
      
      case 'BIN_ALERT':
        await this.#handleBinAlert(data);
        break;
      
      case 'EMAIL_VERIFICATION':
        await this.#handleEmailVerification(data);
        break;
      
      default:
        console.log(`[${this.name}] Unknown event type: ${eventType}`);
    }
  }

  /**
   * Private method - Handle collection accepted
   * Demonstrates: Encapsulation
   */
  async #handleCollectionAccepted(data) {
    try {
      const { userId, collection } = data;

      // Create in-app notification
      await Notification.create({
        userId,
        type: 'collection_accepted',
        title: 'Collection Request Accepted',
        message: `Your ${collection.wasteType} waste collection request has been accepted by the authority.`,
        relatedId: collection._id,
        relatedModel: 'CollectionRequest',
        priority: 'high'
      });

      // Send email notification
      try {
        const user = await UserRepository.findById(userId);
        if (user) {
          await EmailService.sendCollectionNotification(
            user.email,
            user.name,
            {
              status: 'accepted',
              wasteType: collection.wasteType,
              date: new Date(collection.preferredDate).toLocaleDateString()
            }
          );
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
      }

      console.log(`✅ Collection accepted notification sent to user ${userId}`);
    } catch (error) {
      console.error('Error handling collection accepted:', error);
    }
  }

  /**
   * Private method - Handle collection declined
   */
  async #handleCollectionDeclined(data) {
    try {
      const { userId, collection, reason } = data;

      await Notification.create({
        userId,
        type: 'collection_declined',
        title: 'Collection Request Declined',
        message: `Your ${collection.wasteType} waste collection request was declined. ${reason ? `Reason: ${reason}` : ''}`,
        relatedId: collection._id,
        relatedModel: 'CollectionRequest',
        priority: 'medium'
      });

      console.log(`✅ Collection declined notification sent to user ${userId}`);
    } catch (error) {
      console.error('Error handling collection declined:', error);
    }
  }

  /**
   * Private method - Handle collection completed
   */
  async #handleCollectionCompleted(data) {
    try {
      const { userId, collection } = data;

      await Notification.create({
        userId,
        type: 'collection_completed',
        title: 'Collection Completed',
        message: `Your ${collection.wasteType} waste collection has been completed successfully. Your bin has been emptied.`,
        relatedId: collection._id,
        relatedModel: 'CollectionRequest',
        priority: 'high'
      });

      console.log(`✅ Collection completed notification sent to user ${userId}`);
    } catch (error) {
      console.error('Error handling collection completed:', error);
    }
  }

  /**
   * Private method - Handle bin alert
   */
  async #handleBinAlert(data) {
    try {
      const { userId, binTag, volume } = data;

      await Notification.create({
        userId,
        type: 'bin_alert',
        title: 'Bin Alert',
        message: `Your waste bin is ${volume}% full. Consider scheduling a collection soon.`,
        relatedId: binTag._id,
        relatedModel: 'BinTag',
        priority: 'high'
      });

      // Send email alert
      try {
        const user = await UserRepository.findById(userId);
        if (user) {
          await EmailService.sendBinAlertEmail(
            user.email,
            user.name,
            { volume }
          );
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
      }

      console.log(`✅ Bin alert notification sent to user ${userId}`);
    } catch (error) {
      console.error('Error handling bin alert:', error);
    }
  }

  /**
   * Private method - Handle email verification
   */
  async #handleEmailVerification(data) {
    try {
      const { userId, user, code } = data;

      console.log(`✅ Email verification event for user ${userId}`);
      // Email is already sent in AuthService, this is just for logging
    } catch (error) {
      console.error('Error handling email verification:', error);
    }
  }
}

// Export as singleton
module.exports = new NotificationObserver();

