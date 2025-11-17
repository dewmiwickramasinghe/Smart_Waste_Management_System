/**
 * User - User model class
 * Demonstrates: Encapsulation, Data modeling
 */
class User {
  #id; // Private field
  #email;
  #name;
  #role;
  #phone;
  #address;
  #tagId;
  #isEmailVerified;

  constructor(data = {}) {
    this.#id = data.id || data._id;
    this.#email = data.email;
    this.#name = data.name;
    this.#role = data.role || 'user';
    this.#phone = data.phone;
    this.#address = data.address || {};
    this.#tagId = data.tagId;
    this.#isEmailVerified = data.isEmailVerified || false;
  }

  /**
   * Getters - Demonstrates: Encapsulation
   */
  get id() {
    return this.#id;
  }

  get email() {
    return this.#email;
  }

  get name() {
    return this.#name;
  }

  get role() {
    return this.#role;
  }

  get phone() {
    return this.#phone;
  }

  get address() {
    return { ...this.#address }; // Return copy to prevent mutation
  }

  get tagId() {
    return this.#tagId;
  }

  get isEmailVerified() {
    return this.#isEmailVerified;
  }

  /**
   * Setters - Demonstrates: Encapsulation with validation
   */
  set name(value) {
    if (!value || value.trim().length < 2) {
      throw new Error('Name must be at least 2 characters');
    }
    this.#name = value.trim();
  }

  set phone(value) {
    if (!value || value.trim().length < 10) {
      throw new Error('Invalid phone number');
    }
    this.#phone = value.trim();
  }

  set address(value) {
    if (typeof value !== 'object') {
      throw new Error('Address must be an object');
    }
    this.#address = { ...value };
  }

  set tagId(value) {
    this.#tagId = value;
  }

  /**
   * Check if user is admin
   * Demonstrates: Business logic in model
   */
  isAdmin() {
    return this.#role === 'admin';
  }

  /**
   * Check if user is authority
   */
  isAuthority() {
    return this.#role === 'admin' || this.#role === 'authority';
  }

  /**
   * Check if user has bound device
   */
  hasDevice() {
    return !!this.#tagId;
  }

  /**
   * Get full address string
   */
  getFullAddress() {
    const { street, city, zip } = this.#address;
    return [street, city, zip].filter(Boolean).join(', ');
  }

  /**
   * Get user initials
   */
  getInitials() {
    return this.#name
      ? this.#name
          .split(' ')
          .map(part => part[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : '??';
  }

  /**
   * Convert to plain object
   */
  toJSON() {
    return {
      id: this.#id,
      email: this.#email,
      name: this.#name,
      role: this.#role,
      phone: this.#phone,
      address: this.#address,
      tagId: this.#tagId,
      isEmailVerified: this.#isEmailVerified
    };
  }

  /**
   * Convert to string
   */
  toString() {
    return `User(${this.#name}, ${this.#email})`;
  }

  /**
   * Create User instance from API response
   * Demonstrates: Factory method
   */
  static fromAPI(data) {
    return new User(data);
  }

  /**
   * Validate user data
   * Demonstrates: Validation logic
   */
  static validate(data) {
    const errors = [];

    if (!data.name || data.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters');
    }

    if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) {
      errors.push('Valid email is required');
    }

    if (!data.phone || data.phone.trim().length < 10) {
      errors.push('Valid phone number is required');
    }

    if (!data.password || data.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    if (!data.address || !data.address.street || !data.address.city) {
      errors.push('Complete address is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default User;

