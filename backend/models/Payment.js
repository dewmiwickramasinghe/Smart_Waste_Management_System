const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  billId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bill',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  method: {
    type: String,
    enum: ['card', 'bank_transfer', 'cash', 'wallet', 'stripe'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  stripePaymentIntentId: {
    type: String,
    sparse: true
  },
  stripeChargeId: {
    type: String,
    sparse: true
  },
  paymentDetails: {
    cardLast4: String,
    cardBrand: String,
    bankName: String,
    accountLast4: String
  },
  receipt: {
    receiptNumber: String,
    receiptUrl: String,
    receiptPdfUrl: String
  },
  notes: {
    type: String,
    maxlength: 500
  },
  processedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate transaction ID before saving
paymentSchema.pre('save', async function(next) {
  if (!this.transactionId) {
    const count = await this.constructor.countDocuments();
    this.transactionId = `TXN${String(count + 1).padStart(8, '0')}`;
  }
  
  // Initialize receipt object if not exists
  if (!this.receipt) {
    this.receipt = {};
  }
  
  if (!this.receipt.receiptNumber) {
    const count = await this.constructor.countDocuments();
    this.receipt.receiptNumber = `RCP${String(count + 1).padStart(6, '0')}`;
  }
  
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
