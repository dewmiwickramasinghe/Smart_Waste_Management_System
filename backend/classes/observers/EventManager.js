/**
 * EventManager - Observer Pattern implementation
 * Demonstrates: Observer Pattern, Singleton Pattern
 */
class EventManager {
  #observers; // Private field

  constructor() {
    this.#observers = new Map();
  }

  /**
   * Subscribe to an event
   * Demonstrates: Observer Pattern
   */
  subscribe(eventType, observer) {
    if (!this.#observers.has(eventType)) {
      this.#observers.set(eventType, []);
    }

    this.#observers.get(eventType).push(observer);
    console.log(`✅ Observer subscribed to event: ${eventType}`);
  }

  /**
   * Unsubscribe from an event
   */
  unsubscribe(eventType, observer) {
    if (!this.#observers.has(eventType)) {
      return;
    }

    const observers = this.#observers.get(eventType);
    const index = observers.indexOf(observer);
    
    if (index > -1) {
      observers.splice(index, 1);
      console.log(`✅ Observer unsubscribed from event: ${eventType}`);
    }
  }

  /**
   * Notify all observers of an event
   * Demonstrates: Observer Pattern
   */
  async notify(eventType, data) {
    if (!this.#observers.has(eventType)) {
      return;
    }

    console.log(`📢 Notifying observers of event: ${eventType}`);
    
    const observers = this.#observers.get(eventType);
    const promises = observers.map(observer => {
      try {
        return observer.update(eventType, data);
      } catch (error) {
        console.error(`Error in observer for ${eventType}:`, error);
        return Promise.resolve();
      }
    });

    await Promise.all(promises);
  }

  /**
   * Get observer count for an event
   */
  getObserverCount(eventType) {
    return this.#observers.get(eventType)?.length || 0;
  }

  /**
   * Clear all observers for an event
   */
  clearObservers(eventType) {
    if (this.#observers.has(eventType)) {
      this.#observers.delete(eventType);
      console.log(`✅ Cleared all observers for event: ${eventType}`);
    }
  }

  /**
   * Clear all observers
   */
  clearAll() {
    this.#observers.clear();
    console.log(`✅ Cleared all observers`);
  }

  /**
   * Get all event types
   */
  getEventTypes() {
    return Array.from(this.#observers.keys());
  }
}

// Singleton pattern - single instance for entire app
module.exports = new EventManager();

