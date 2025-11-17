/**
 * BaseService - Abstract base class for all services
 * Demonstrates: Abstraction, Encapsulation, Inheritance
 */
class BaseService {
  constructor(name) {
    if (new.target === BaseService) {
      throw new TypeError('Cannot construct BaseService instances directly');
    }
    this.serviceName = name;
    this._logger = console; // Private-like property
  }

  /**
   * Protected method - Log info
   * Encapsulation: Internal logging method
   */
  _log(message, data = null) {
    const timestamp = new Date().toISOString();
    this._logger.log(`[${timestamp}] [${this.serviceName}] ${message}`, data || '');
  }

  /**
   * Protected method - Log error
   */
  _logError(message, error) {
    const timestamp = new Date().toISOString();
    this._logger.error(`[${timestamp}] [${this.serviceName}] ❌ ${message}`, error);
  }

  /**
   * Protected method - Validate required fields
   */
  _validateRequired(data, requiredFields) {
    const missing = [];
    for (const field of requiredFields) {
      if (!data[field]) {
        missing.push(field);
      }
    }
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
  }

  /**
   * Protected method - Handle service errors
   */
  _handleError(error, context = '') {
    this._logError(`Error in ${context}:`, error);
    
    // Create standardized error response
    return {
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    };
  }

  /**
   * Protected method - Create success response
   */
  _successResponse(data, message = 'Operation successful') {
    return {
      success: true,
      message,
      data
    };
  }

  /**
   * Abstract method - Must be implemented by child classes
   * Demonstrates: Abstraction
   */
  async execute() {
    throw new Error('execute() must be implemented by child class');
  }

  /**
   * Template method pattern
   * Demonstrates: Polymorphism
   */
  async run(operation, ...args) {
    try {
      this._log(`Starting operation: ${operation}`);
      const result = await this[operation](...args);
      this._log(`Completed operation: ${operation}`);
      return result;
    } catch (error) {
      return this._handleError(error, operation);
    }
  }

  /**
   * Getter for service name
   * Demonstrates: Encapsulation
   */
  get name() {
    return this.serviceName;
  }
}

module.exports = BaseService;

