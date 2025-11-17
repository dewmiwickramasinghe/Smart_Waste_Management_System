/**
 * PaymentStrategy - Abstract payment strategy interface
 * Demonstrates: Strategy Pattern, Abstraction
 */
class PaymentStrategy {
  constructor(name) {
    if (new.target === PaymentStrategy) {
      throw new TypeError('Cannot construct PaymentStrategy instances directly');
    }
    this.strategyName = name;
  }

  /**
   * Abstract method - Process payment
   * Must be implemented by concrete strategies
   */
  async processPayment(paymentData) {
    throw new Error('processPayment() must be implemented by concrete strategy');
  }

  /**
   * Abstract method - Validate payment data
   */
  validatePaymentData(paymentData) {
    throw new Error('validatePaymentData() must be implemented by concrete strategy');
  }

  /**
   * Abstract method - Generate transaction ID
   */
  generateTransactionId() {
    throw new Error('generateTransactionId() must be implemented by concrete strategy');
  }

  /**
   * Common method - Log payment
   */
  _logPayment(message, data) {
    console.log(`[${this.strategyName}] ${message}`, data || '');
  }

  /**
   * Get strategy name
   */
  get name() {
    return this.strategyName;
  }
}

module.exports = PaymentStrategy;

