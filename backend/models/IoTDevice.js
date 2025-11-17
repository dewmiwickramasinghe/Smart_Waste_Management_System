const mongoose = require('mongoose');

const ioTDeviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  qrCode: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isBound: {
    type: Boolean,
    default: false
  },
  deviceName: {
    type: String,
    default: 'My Waste Bin'
  },
  // Waste volume tracking
  currentVolume: {
    type: Number,
    default: 0,
    min: 0,
    max: 100 // Percentage (0-100%)
  },
  maxCapacity: {
    type: Number,
    default: 100, // Liters
    min: 1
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
  // Device status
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
  // Alerts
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
  // Device settings
  settings: {
    alertThreshold: {
      type: Number,
      default: 80, // Alert when volume reaches 80%
      min: 0,
      max: 100
    },
    autoCollectionRequest: {
      type: Boolean,
      default: false // Automatically create collection request when threshold reached
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    }
  },
  // Location (optional, can be different from user address)
  location: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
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

// Update updatedAt before saving
ioTDeviceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Method to update volume and add to history
ioTDeviceSchema.methods.updateVolume = function(newVolume, source = 'manual') {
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
      alert => !alert.isResolved && alert.type === 'near_full'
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

// Method to bind device to user
ioTDeviceSchema.methods.bindToUser = function(userId) {
  this.userId = userId;
  this.isBound = true;
  return this.save();
};

// Method to unbind device from user
ioTDeviceSchema.methods.unbindFromUser = function() {
  this.userId = null;
  this.isBound = false;
  return this.save();
};

module.exports = mongoose.model('IoTDevice', ioTDeviceSchema);

