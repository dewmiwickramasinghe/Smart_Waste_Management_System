const PaymentStrategy = require('./PaymentStrategy');

/**
 * MockPaymentStrategy - Mock payment implementation
 * Demonstrates: Strategy Pattern, Inheritance, Polymorphism
 */
class MockPaymentStrategy extends PaymentStrategy {
  constructor() {
    super('MockPaymentStrategy');
  }

  /**
   * Process mock payment
   * Demonstrates: Method override (Polymorphism)
   */
  async processPayment(paymentData) {
    this._logPayment('Processing mock payment', {
      billId: paymentData.billId,
      amount: paymentData.amount
    });

    // Validate payment data
    this.validatePaymentData(paymentData);

    // Simulate payment processing delay
    await this.#simulateProcessing();

    // Generate mock transaction ID
    const transactionId = this.generateTransactionId();

    // Simulate success (90% success rate)
    const success = Math.random() > 0.1;

    if (!success) {
      throw new Error('Mock payment failed');
    }

    this._logPayment('Mock payment successful', { transactionId });

    return {
      success: true,
      transactionId,
      processor: 'mock',
      processedAt: new Date(),
      amount: paymentData.amount,
      currency: 'LKR'
    };
  }

  /**
   * Validate payment data
   * Demonstrates: Method override
   */
  validatePaymentData(paymentData) {
    if (!paymentData.billId) {
      throw new Error('Bill ID is required');
    }

    if (!paymentData.amount || paymentData.amount <= 0) {
      throw new Error('Valid amount is required');
    }

    if (!paymentData.cardNumber || paymentData.cardNumber.length < 13) {
      throw new Error('Valid card number is required');
    }

    if (!paymentData.cardHolder) {
      throw new Error('Card holder name is required');
    }

    if (!paymentData.expiryDate) {
      throw new Error('Expiry date is required');
    }

    if (!paymentData.cvv || paymentData.cvv.length < 3) {
      throw new Error('Valid CVV is required');
    }

    return true;
  }

  /**
   * Generate mock transaction ID
   * Demonstrates: Method override
   */
  generateTransactionId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `MOCK-${timestamp}-${random}`;
  }

  /**
   * Private method - Simulate processing delay
   * Demonstrates: Encapsulation
   */
  async #simulateProcessing() {
    const delay = Math.random() * 1000 + 500; // 500-1500ms
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Get payment method details
   */
  getPaymentMethodDetails() {
    return {
      name: 'Mock Payment',
      type: 'card',
      acceptedCards: ['Visa', 'Mastercard', 'American Express'],
      currency: 'LKR',
      processingTime: '1-2 seconds'
    };
  }
}

module.exports = MockPaymentStrategy;

