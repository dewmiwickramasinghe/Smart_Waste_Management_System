/**
 * ServiceFactory - Factory Pattern for creating service instances
 * Demonstrates: Factory Pattern, Singleton Pattern
 */
class ServiceFactory {
  #services; // Private field

  constructor() {
    this.#services = new Map();
    this.#registerServices();
  }

  /**
   * Register all available services
   * Demonstrates: Factory Pattern initialization
   */
  #registerServices() {
    // Services are registered lazily to avoid circular dependencies
    console.log('✅ Service Factory initialized');
  }

  /**
   * Get or create service instance
   * Demonstrates: Factory Pattern, Singleton Pattern
   */
  getService(serviceName) {
    // Check if service is already instantiated
    if (this.#services.has(serviceName)) {
      return this.#services.get(serviceName);
    }

    // Create new service instance
    let service;
    
    switch (serviceName) {
      case 'AuthService':
        service = require('../services/AuthService');
        break;
      
      case 'EmailService':
        service = require('../services/EmailService');
        break;
      
      case 'CollectionService':
        // To be implemented
        throw new Error('CollectionService not yet implemented in OOP architecture');
      
      case 'BillingService':
        // To be implemented
        throw new Error('BillingService not yet implemented in OOP architecture');
      
      case 'NotificationService':
        // To be implemented
        throw new Error('NotificationService not yet implemented in OOP architecture');
      
      default:
        throw new Error(`Unknown service: ${serviceName}`);
    }

    // Cache the service instance
    this.#services.set(serviceName, service);
    console.log(`✅ Service created: ${serviceName}`);
    
    return service;
  }

  /**
   * Check if service is registered
   */
  hasService(serviceName) {
    return this.#services.has(serviceName);
  }

  /**
   * Get all registered service names
   */
  getRegisteredServices() {
    return Array.from(this.#services.keys());
  }

  /**
   * Clear service cache (for testing)
   */
  clearCache() {
    this.#services.clear();
    console.log('✅ Service cache cleared');
  }
}

// Singleton pattern
module.exports = new ServiceFactory();

