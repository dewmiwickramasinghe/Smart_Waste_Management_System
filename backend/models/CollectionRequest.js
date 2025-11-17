const mongoose = require('mongoose');

const collectionRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  binTagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BinTag',
    required: true
  },
  wasteType: {
    type: String,
    enum: ['regular', 'bulky', 'e-waste', 'hazardous', 'organic'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    max: 1000
  },
  unit: {
    type: String,
    enum: ['bags', 'kg', 'liters', 'pieces'],
    default: 'bags'
  },
  preferredDate: {
    type: Date,
    required: true
  },
  preferredTimeSlot: {
    type: String,
    enum: ['morning', 'afternoon', 'evening'],
    required: true
  },
  actualDate: {
    type: Date
  },
  actualTimeSlot: {
    type: String,
    enum: ['morning', 'afternoon', 'evening']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedVehicle: {
    type: String
  },
  notes: {
    type: String,
    maxlength: 500
  },
  collectionFee: {
    type: Number,
    default: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'waived'],
    default: 'pending'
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
collectionRequestSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Calculate collection fee based on waste type and quantity
collectionRequestSchema.pre('save', function(next) {
  const feeRates = {
    'regular': 5,
    'bulky': 15,
    'e-waste': 10,
    'hazardous': 25,
    'organic': 3
  };
  
  this.collectionFee = feeRates[this.wasteType] * this.quantity;
  next();
});

module.exports = mongoose.model('CollectionRequest', collectionRequestSchema);
