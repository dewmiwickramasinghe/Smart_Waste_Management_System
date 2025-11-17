const nodemailer = require('nodemailer');

/**
 * EmailService - Email operations
 * Demonstrates: Singleton Pattern, Encapsulation
 */
class EmailService {
  #transporter; // Private field (ES2022 syntax)
  
  constructor() {
    this.#initializeTransporter();
  }

  /**
   * Private method to initialize email transporter
   * Demonstrates: Encapsulation
   */
  #initializeTransporter() {
    this.#transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(to, name, code) {
    try {
      const mailOptions = {
        from: `Smart Waste Management <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Email Verification Code',
        html: this.#getVerificationEmailTemplate(name, code)
      };

      const info = await this.#transporter.sendMail(mailOptions);
      console.log(`✉️  Verification email sent to ${to}`);
      
      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error('Email error:', error);
      throw error;
    }
  }

  /**
   * Send collection notification email
   */
  async sendCollectionNotification(to, name, collectionDetails) {
    try {
      const mailOptions = {
        from: `Smart Waste Management <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Collection Request Update',
        html: this.#getCollectionEmailTemplate(name, collectionDetails)
      };

      await this.#transporter.sendMail(mailOptions);
      console.log(`✉️  Collection notification sent to ${to}`);
      
      return { success: true };
    } catch (error) {
      console.error('Email error:', error);
      throw error;
    }
  }

  /**
   * Send bin alert email
   */
  async sendBinAlertEmail(to, name, binStatus) {
    try {
      const mailOptions = {
        from: `Smart Waste Management <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Waste Bin Alert',
        html: this.#getBinAlertEmailTemplate(name, binStatus)
      };

      await this.#transporter.sendMail(mailOptions);
      console.log(`✉️  Bin alert sent to ${to}`);
      
      return { success: true };
    } catch (error) {
      console.error('Email error:', error);
      throw error;
    }
  }

  /**
   * Private method - Get verification email template
   * Demonstrates: Encapsulation
   */
  #getVerificationEmailTemplate(name, code) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9fafb; }
          .code { font-size: 32px; font-weight: bold; color: #2563eb; text-align: center; padding: 20px; background: white; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Email Verification</h1>
          </div>
          <div class="content">
            <p>Hello ${name},</p>
            <p>Thank you for registering with Smart Waste Management System.</p>
            <p>Your verification code is:</p>
            <div class="code">${code}</div>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 Smart Waste Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Private method - Get collection email template
   */
  #getCollectionEmailTemplate(name, details) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9fafb; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Collection Request ${details.status}</h1>
          </div>
          <div class="content">
            <p>Hello ${name},</p>
            <p>Your collection request has been ${details.status}.</p>
            <div class="details">
              <p><strong>Waste Type:</strong> ${details.wasteType}</p>
              <p><strong>Date:</strong> ${details.date}</p>
              <p><strong>Status:</strong> ${details.status}</p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Smart Waste Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Private method - Get bin alert email template
   */
  #getBinAlertEmailTemplate(name, binStatus) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background: #f9fafb; }
          .alert { background: #fee2e2; border-left: 4px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Waste Bin Alert</h1>
          </div>
          <div class="content">
            <p>Hello ${name},</p>
            <div class="alert">
              <p><strong>Your waste bin is ${binStatus.volume}% full!</strong></p>
              <p>Please consider scheduling a collection soon.</p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 Smart Waste Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

// Singleton pattern - export single instance
module.exports = new EmailService();

