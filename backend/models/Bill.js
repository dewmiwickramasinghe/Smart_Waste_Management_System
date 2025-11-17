const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  billNumber: {
    type: String,
    unique: true,
    sparse: true // Allows the field to be unique but not required initially (will be set by pre-save)
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'cancelled'],
    default: 'pending'
  },
  dueDate: {
    type: Date,
    required: true
  },
  paidDate: {
    type: Date
  },
  billType: {
    type: String,
    enum: ['collection', 'monthly', 'penalty', 'special'],
    default: 'collection'
  },
  description: {
    type: String,
    required: true
  },
  items: [{
    description: String,
    quantity: Number,
    rate: Number,
    amount: Number
  }],
  collectionRequests: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CollectionRequest'
  }],
  paymentMethod: {
    type: String,
    enum: ['card', 'bank_transfer', 'cash', 'wallet'],
    default: 'card'
  },
  transactionId: {
    type: String,
    sparse: true
  },
  stripePaymentIntentId: {
    type: String,
    sparse: true
  },
  lateFee: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt field before saving
billSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Calculate total amount before saving
billSchema.pre('save', function(next) {
  this.totalAmount = this.amount + this.lateFee + this.tax - this.discount;
  next();
});

// Generate bill number before saving
billSchema.pre('save', async function(next) {
  if (!this.billNumber) {
    const count = await this.constructor.countDocuments();
    this.billNumber = `SWM${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Bill', billSchema);
