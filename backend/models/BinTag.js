const mongoose = require('mongoose');

const binTagSchema = new mongoose.Schema({
  tagCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'lost', 'damaged'],
    default: 'active'
  },
  binType: {
    type: String,
    enum: ['regular', 'recyclable', 'organic', 'e-waste'],
    default: 'regular'
  },
  capacity: {
    type: Number,
    default: 50 // in liters
  },
  location: {
    type: String,
    required: true
  },
  qrCodeImage: {
    type: String, // URL to QR code image
    required: true
  },
  // IoT Device Tracking Features
  currentVolume: {
    type: Number,
    default: 0,
    min: 0,
    max: 100 // Percentage (0-100%)
  },
  volumeHistory: [{
    volume: {
      type: Number,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    source: {
      type: String,
      enum: ['iot', 'manual', 'system'],
      default: 'manual'
    }
  }],
  alerts: [{
    type: {
      type: String,
      enum: ['full', 'near_full', 'low_battery', 'offline', 'maintenance'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    isResolved: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: {
      type: Date
    }
  }],
  settings: {
    alertThreshold: {
      type: Number,
      default: 80, // Alert when volume reaches 80%
      min: 0,
      max: 100
    },
    autoCollectionRequest: {
      type: Boolean,
      default: false
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    }
  },
  batteryLevel: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  signalStrength: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  lastSyncTime: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Update lastUpdated field before saving
binTagSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Method to update volume and add to history
binTagSchema.methods.updateVolume = function(newVolume, source = 'manual') {
  this.currentVolume = Math.max(0, Math.min(100, newVolume)); // Clamp between 0-100
  this.volumeHistory.push({
    volume: this.currentVolume,
    timestamp: new Date(),
    source
  });
  
  // Keep only last 100 records
  if (this.volumeHistory.length > 100) {
    this.volumeHistory = this.volumeHistory.slice(-100);
  }
  
  // Check if alert needs to be created
  if (this.currentVolume >= this.settings.alertThreshold) {
    const hasUnresolvedAlert = this.alerts.some(
      alert => !alert.isResolved && (alert.type === 'near_full' || alert.type === 'full')
    );
    
    if (!hasUnresolvedAlert) {
      this.alerts.push({
        type: this.currentVolume >= 90 ? 'full' : 'near_full',
        message: `Bin is ${this.currentVolume}% full`,
        severity: this.currentVolume >= 90 ? 'high' : 'medium'
      });
    }
  }
  
  this.lastSyncTime = new Date();
  return this.save();
};

module.exports = mongoose.model('BinTag', binTagSchema);
