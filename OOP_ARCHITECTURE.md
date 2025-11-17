# 🏗️ Object-Oriented Programming (OOP) Architecture

## Overview

This document explains the OOP implementation in the Smart Waste Management System using the MERN stack.

---

## 📚 OOP Concepts Implemented

### 1. **Classes & Objects**
- Service classes (AuthService, EmailService, etc.)
- Repository classes (UserRepository, CollectionRepository)
- Model classes (User, Collection, Bill)
- Utility classes (EventManager, ServiceFactory)

### 2. **Encapsulation**
- Private fields using `#` syntax (ES2022)
- Protected methods using `_` prefix convention
- Getters and setters for controlled access
- Data hiding through closures

### 3. **Inheritance**
- `BaseService` → `AuthService`, `CollectionService`
- `BaseRepository` → `UserRepository`, `CollectionRepository`
- `PaymentStrategy` → `MockPaymentStrategy`, `StripePaymentStrategy`

### 4. **Polymorphism**
- Method overriding in child classes
- Strategy pattern allows different payment implementations
- Observer pattern with multiple observers

### 5. **Abstraction**
- Abstract base classes (BaseService, BaseRepository, PaymentStrategy)
- Service layer abstracts business logic from controllers
- Repository pattern abstracts data access

---

## 📁 Folder Structure

```
backend/
├── classes/
│   ├── base/
│   │   ├── BaseService.js          # Abstract base service
│   │   ├── BaseRepository.js       # Abstract base repository
│   │   └── BaseController.js       # Base controller (to be implemented)
│   ├── services/                   # Business logic layer
│   │   ├── AuthService.js          # Authentication logic
│   │   ├── EmailService.js         # Email operations
│   │   ├── CollectionService.js    # Collection logic (to be implemented)
│   │   ├── BillingService.js       # Billing logic (to be implemented)
│   │   └── NotificationService.js  # Notification logic (to be implemented)
│   ├── repositories/               # Data access layer
│   │   ├── UserRepository.js       # User data operations
│   │   ├── CollectionRepository.js # Collection data operations
│   │   ├── BillRepository.js       # Bill data operations (to be implemented)
│   │   └── NotificationRepository.js # Notification data operations (to be implemented)
│   ├── factories/                  # Factory pattern
│   │   ├── ModelFactory.js         # Model creation (to be implemented)
│   │   └── ServiceFactory.js       # Service creation
│   ├── strategies/                 # Strategy pattern
│   │   ├── PaymentStrategy.js      # Abstract payment strategy
│   │   └── MockPaymentStrategy.js  # Mock payment implementation
│   └── observers/                  # Observer pattern
│       ├── EventManager.js         # Event management
│       └── NotificationObserver.js # Notification observer
├── controllers/
│   └── authController.v2.js        # OOP-based controller
└── models/                         # Mongoose models (kept as-is)

frontend/
├── src/
│   └── classes/
│       ├── services/
│       │   ├── ApiService.js           # Base API service
│       │   ├── AuthServiceClient.js    # Auth operations
│       │   ├── CollectionService.js    # Collection operations (to be implemented)
│       │   └── NotificationService.js  # Notification operations (to be implemented)
│       └── models/
│           ├── User.js                 # User model class
│           ├── Collection.js           # Collection model (to be implemented)
│           └── Bill.js                 # Bill model (to be implemented)
```

---

## 🎯 Design Patterns

### 1. **Singleton Pattern**
- **Purpose**: Ensure only one instance exists
- **Implementation**:
  ```javascript
  class EmailService {
    // Class implementation
  }
  module.exports = new EmailService(); // Export single instance
  ```
- **Used in**:
  - All services (AuthService, EmailService, etc.)
  - All repositories (UserRepository, CollectionRepository, etc.)
  - EventManager
  - ServiceFactory

### 2. **Repository Pattern**
- **Purpose**: Separate data access logic from business logic
- **Implementation**:
  ```javascript
  class UserRepository extends BaseRepository {
    async findByEmail(email) {
      return await this.findOne({ email });
    }
  }
  ```
- **Benefits**:
  - Easy to test (can mock repository)
  - Centralized data access logic
  - Easy to switch databases

### 3. **Service Layer Pattern**
- **Purpose**: Encapsulate business logic
- **Implementation**:
  ```javascript
  class AuthService extends BaseService {
    async register(userData) {
      // Business logic here
      const user = await this.userRepository.createUser(userData);
      await this.emailService.sendVerificationEmail(...);
      return this._successResponse(user);
    }
  }
  ```
- **Benefits**:
  - Controllers are thin (just call services)
  - Business logic is reusable
  - Easy to test

### 4. **Observer Pattern**
- **Purpose**: Notify multiple objects when an event occurs
- **Implementation**:
  ```javascript
  // Subscribe
  EventManager.subscribe('COLLECTION_ACCEPTED', NotificationObserver);
  
  // Notify
  await EventManager.notify('COLLECTION_ACCEPTED', { userId, collection });
  ```
- **Benefits**:
  - Loose coupling
  - Easy to add new observers
  - Event-driven architecture

### 5. **Strategy Pattern**
- **Purpose**: Define a family of algorithms, encapsulate each one, and make them interchangeable
- **Implementation**:
  ```javascript
  class PaymentStrategy {
    async processPayment(data) {
      throw new Error('Must be implemented');
    }
  }
  
  class MockPaymentStrategy extends PaymentStrategy {
    async processPayment(data) {
      // Mock payment logic
    }
  }
  
  class StripePaymentStrategy extends PaymentStrategy {
    async processPayment(data) {
      // Stripe payment logic
    }
  }
  ```
- **Benefits**:
  - Easy to add new payment methods
  - Switch payment methods at runtime
  - Open/Closed principle

### 6. **Factory Pattern**
- **Purpose**: Create objects without specifying exact class
- **Implementation**:
  ```javascript
  class ServiceFactory {
    getService(serviceName) {
      switch (serviceName) {
        case 'AuthService':
          return require('../services/AuthService');
        // ...
      }
    }
  }
  ```
- **Benefits**:
  - Centralized object creation
  - Easy to add new services
  - Dependency injection

---

## 🔄 Architecture Layers

### Backend Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CONTROLLERS                      │
│  (Thin layer - just calls services)                │
│  • authController.v2.js                            │
│  • collectionController.v2.js (to be implemented)  │
└──────────────────┬──────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│                 SERVICE LAYER                       │
│  (Business logic)                                   │
│  • AuthService                                      │
│  • EmailService                                     │
│  • CollectionService (to be implemented)           │
│  • BillingService (to be implemented)              │
└──────────────────┬──────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│              REPOSITORY LAYER                       │
│  (Data access)                                      │
│  • UserRepository                                   │
│  • CollectionRepository                             │
│  • BillRepository (to be implemented)              │
└──────────────────┬──────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│               MONGOOSE MODELS                       │
│  (Database schema)                                  │
│  • User                                             │
│  • CollectionRequest                                │
│  • Bill                                             │
└─────────────────────────────────────────────────────┘
```

### Event Flow with Observer Pattern

```
┌─────────────────────────────────────────────────────┐
│              CONTROLLER/SERVICE                     │
│  await EventManager.notify('COLLECTION_ACCEPTED')  │
└──────────────────┬──────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│                EVENT MANAGER                        │
│  (Notifies all subscribed observers)               │
└────┬──────────┬──────────┬──────────────────────────┘
     │          │          │
     ↓          ↓          ↓
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Observer │ │ Observer │ │ Observer │
│    1     │ │    2     │ │    3     │
└──────────┘ └──────────┘ └──────────┘
```

---

## 💡 Code Examples

### Example 1: Using Service in Controller

**Before (Procedural):**
```javascript
exports.register = async (req, res) => {
  const user = await User.create(req.body);
  const code = generateVerificationCode();
  await sendEmail(user.email, code);
  res.json({ user });
};
```

**After (OOP):**
```javascript
exports.register = async (req, res) => {
  const result = await AuthService.register(req.body);
  res.status(result.success ? 201 : 400).json(result);
};
```

### Example 2: Using Repository

**Before (Direct Mongoose calls):**
```javascript
const user = await User.findOne({ email: 'test@example.com' });
```

**After (Repository pattern):**
```javascript
const user = await UserRepository.findByEmail('test@example.com');
```

### Example 3: Using Observer Pattern

**Before (Tightly coupled):**
```javascript
const collection = await Collection.create(data);
await Notification.create({ userId, message: 'Accepted' });
await sendEmail(user.email, 'Accepted');
```

**After (Observer pattern):**
```javascript
const collection = await CollectionRepository.create(data);
await EventManager.notify('COLLECTION_ACCEPTED', { userId, collection });
// NotificationObserver handles notification and email automatically
```

### Example 4: Using Strategy Pattern

**Usage:**
```javascript
// In BillingService
class BillingService {
  constructor() {
    this.paymentStrategy = new MockPaymentStrategy(); // Can be changed dynamically
  }

  async processPayment(paymentData) {
    return await this.paymentStrategy.processPayment(paymentData);
  }

  setPaymentStrategy(strategy) {
    this.paymentStrategy = strategy;
  }
}

// Switch payment methods
billingService.setPaymentStrategy(new StripePaymentStrategy());
```

---

## 🧪 Testing OOP Architecture

### Testing Services

```javascript
// Mock repository
const mockUserRepository = {
  findByEmail: jest.fn().mockResolvedValue({ email: 'test@example.com' })
};

// Test AuthService
const authService = new AuthService();
authService.userRepository = mockUserRepository;

const result = await authService.login('test@example.com', 'password123');
expect(result.success).toBe(true);
```

### Testing Repositories

```javascript
// UserRepository test
const user = await UserRepository.findByEmail('test@example.com');
expect(user).toBeDefined();
expect(user.email).toBe('test@example.com');
```

### Testing Observer Pattern

```javascript
// Create test observer
const testObserver = {
  update: jest.fn()
};

EventManager.subscribe('TEST_EVENT', testObserver);
await EventManager.notify('TEST_EVENT', { data: 'test' });

expect(testObserver.update).toHaveBeenCalledWith('TEST_EVENT', { data: 'test' });
```

---

## 🚀 How to Use

### Backend

1. **Use OOP-based controller:**
   ```javascript
   // In routes/auth.js
   const authController = require('../controllers/authController.v2');
   router.post('/register', authController.register);
   ```

2. **Subscribe to events:**
   ```javascript
   // In server.js or service initialization
   const EventManager = require('./classes/observers/EventManager');
   const NotificationObserver = require('./classes/observers/NotificationObserver');
   
   EventManager.subscribe('COLLECTION_ACCEPTED', NotificationObserver);
   EventManager.subscribe('BIN_ALERT', NotificationObserver);
   ```

3. **Use services directly:**
   ```javascript
   const AuthService = require('./classes/services/AuthService');
   const result = await AuthService.register(userData);
   ```

### Frontend

1. **Initialize service:**
   ```javascript
   // In App.jsx or main.jsx
   import AuthServiceClient from './classes/services/AuthServiceClient';
   
   AuthServiceClient.initialize();
   ```

2. **Use in components:**
   ```javascript
   import AuthServiceClient from '../classes/services/AuthServiceClient';
   
   const handleLogin = async () => {
     const result = await AuthServiceClient.login(email, password);
     if (result.success) {
       navigate('/dashboard');
     }
   };
   ```

3. **Use model classes:**
   ```javascript
   import User from '../classes/models/User';
   
   const user = User.fromAPI(apiResponse);
   console.log(user.getInitials()); // Get user initials
   console.log(user.isAdmin()); // Check if admin
   ```

---

## 📊 Benefits of OOP Architecture

### 1. **Maintainability**
- Clear separation of concerns
- Easy to locate and fix bugs
- Consistent code structure

### 2. **Reusability**
- Services can be reused across controllers
- Repositories eliminate duplicate data access code
- Base classes provide common functionality

### 3. **Testability**
- Easy to mock dependencies
- Unit test services independently
- Integration test with real repositories

### 4. **Scalability**
- Easy to add new features
- Extend base classes for new functionality
- Plugin architecture with observers

### 5. **Type Safety** (with TypeScript)
- Interfaces define contracts
- Compile-time error checking
- Better IDE autocomplete

---

## 🔮 Future Enhancements

1. **Convert to TypeScript**
   - Add interfaces for all services
   - Type-safe dependency injection
   - Better IDE support

2. **Add More Services**
   - CollectionService
   - BillingService
   - NotificationService
   - AnalyticsService

3. **Add More Repositories**
   - BillRepository
   - NotificationRepository
   - BinTagRepository

4. **Add More Strategies**
   - StripePaymentStrategy
   - PayPalPaymentStrategy
   - CryptoPaymentStrategy

5. **Add Dependency Injection**
   - Use InversifyJS or similar
   - Automatic dependency resolution
   - Better testing support

6. **Add Caching Layer**
   - CacheService (Singleton)
   - Redis integration
   - Reduce database calls

---

## 📖 Learning Resources

- **OOP in JavaScript**: [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Object-oriented_programming)
- **Design Patterns**: [Refactoring Guru](https://refactoring.guru/design-patterns)
- **SOLID Principles**: [Uncle Bob's Blog](https://blog.cleancoder.com/)
- **Clean Architecture**: [The Clean Code Blog](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

---

## ✅ Status

**Implemented:**
- ✅ Base classes (BaseService, BaseRepository)
- ✅ Repositories (UserRepository, CollectionRepository)
- ✅ Services (AuthService, EmailService)
- ✅ Observers (EventManager, NotificationObserver)
- ✅ Strategies (PaymentStrategy, MockPaymentStrategy)
- ✅ Factories (ServiceFactory)
- ✅ Frontend services (ApiService, AuthServiceClient)
- ✅ Frontend models (User)

**To Be Implemented:**
- ⏳ CollectionService
- ⏳ BillingService
- ⏳ NotificationService
- ⏳ More repositories
- ⏳ More frontend services
- ⏳ More frontend models
- ⏳ TypeScript conversion

---

**Note**: This is a coexisting architecture. Both old (procedural) and new (OOP) code work together. Gradually migrate endpoints to use OOP services.

