const CollectionRequest = require('../models/CollectionRequest');
const BinTag = require('../models/BinTag');
const Bill = require('../models/Bill');
const Notification = require('../models/Notification');

// @desc    Create new collection request
// @route   POST /api/collections
// @access  Private
exports.createCollectionRequest = async (req, res, next) => {
  try {
    const { wasteType, quantity, unit, preferredDate, preferredTimeSlot, notes } = req.body;

    // Check if user has a bin tag
    const binTag = await BinTag.findOne({ assignedTo: req.user.id });
    if (!binTag) {
      return res.status(400).json({
        success: false,
        message: 'No bin tag found. Please register for a bin tag first.'
      });
    }

    // Check if preferred date is in the future
    const preferredDateObj = new Date(preferredDate);
    if (preferredDateObj <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Preferred date must be in the future'
      });
    }

    // Create collection request
    const collectionRequest = await CollectionRequest.create({
      userId: req.user.id,
      binTagId: binTag._id,
      wasteType,
      quantity,
      unit,
      preferredDate: preferredDateObj,
      preferredTimeSlot,
      notes
    });

    // Create bill for the collection
    const bill = await Bill.create({
      userId: req.user.id,
      amount: collectionRequest.collectionFee,
      dueDate: new Date(preferredDateObj.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from collection date
      description: `Collection fee for ${wasteType} waste`,
      items: [{
        description: `${wasteType} waste collection`,
        quantity,
        rate: collectionRequest.collectionFee / quantity,
        amount: collectionRequest.collectionFee
      }],
      collectionRequests: [collectionRequest._id],
      totalAmount: collectionRequest.collectionFee
    });

    res.status(201).json({
      success: true,
      message: 'Collection request created successfully',
      data: {
        collectionRequest,
        bill
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all collection requests for a user
// @route   GET /api/collections/my-requests
// @access  Private
exports.getMyCollectionRequests = async (req, res, next) => {
  try {
    const collectionRequests = await CollectionRequest.find({ userId: req.user.id })
      .populate('binTagId', 'tagCode location')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: collectionRequests.length,
      data: collectionRequests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single collection request
// @route   GET /api/collections/:id
// @access  Private
exports.getCollectionRequest = async (req, res, next) => {
  try {
    const collectionRequest = await CollectionRequest.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('binTagId', 'tagCode location')
      .populate('assignedDriver', 'name phone');

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Check if user owns this request or is admin/authority
    if (collectionRequest.userId._id.toString() !== req.user.id && 
        !['admin', 'authority'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this collection request'
      });
    }

    res.status(200).json({
      success: true,
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update collection request
// @route   PUT /api/collections/:id
// @access  Private
exports.updateCollectionRequest = async (req, res, next) => {
  try {
    let collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Check if user owns this request or is admin/authority
    if (collectionRequest.userId.toString() !== req.user.id && 
        !['admin', 'authority'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this collection request'
      });
    }

    // Only allow updates if status is pending or confirmed
    if (!['pending', 'confirmed'].includes(collectionRequest.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update collection request with current status'
      });
    }

    collectionRequest = await CollectionRequest.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('binTagId', 'tagCode location');

    res.status(200).json({
      success: true,
      message: 'Collection request updated successfully',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel collection request
// @route   PUT /api/collections/:id/cancel
// @access  Private
exports.cancelCollectionRequest = async (req, res, next) => {
  try {
    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Check if user owns this request
    if (collectionRequest.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this collection request'
      });
    }

    // Only allow cancellation if status is pending or confirmed
    if (!['pending', 'confirmed'].includes(collectionRequest.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel collection request with current status'
      });
    }

    collectionRequest.status = 'cancelled';
    await collectionRequest.save();

    res.status(200).json({
      success: true,
      message: 'Collection request cancelled successfully',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all collection requests (Admin/Authority)
// @route   GET /api/collections
// @access  Private (Admin/Authority)
exports.getAllCollectionRequests = async (req, res, next) => {
  try {
    const { status, wasteType, dateFrom, dateTo, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (wasteType && wasteType !== 'all') filter.wasteType = wasteType;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const skip = (page - 1) * limit;

    const collectionRequests = await CollectionRequest.find(filter)
      .populate('userId', 'name email phone address')
      .populate('binTagId', 'tagCode location')
      .populate('assignedDriver', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await CollectionRequest.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: collectionRequests.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: collectionRequests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign driver to collection request
// @route   PUT /api/collections/:id/assign
// @access  Private (Admin/Authority)
exports.assignDriver = async (req, res, next) => {
  try {
    const { assignedDriver, assignedVehicle, actualDate, actualTimeSlot } = req.body;

    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    collectionRequest.assignedDriver = assignedDriver;
    collectionRequest.assignedVehicle = assignedVehicle;
    collectionRequest.actualDate = actualDate;
    collectionRequest.actualTimeSlot = actualTimeSlot;
    collectionRequest.status = 'confirmed';

    await collectionRequest.save();

    res.status(200).json({
      success: true,
      message: 'Driver assigned successfully',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete collection request
// @route   DELETE /api/collections/:id
// @access  Private
exports.deleteCollectionRequest = async (req, res, next) => {
  try {
    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Check if user owns this request or is admin/authority
    if (collectionRequest.userId.toString() !== req.user.id && 
        !['admin', 'authority'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this collection request'
      });
    }

    // Only allow deletion if status is pending or confirmed
    if (!['pending', 'confirmed'].includes(collectionRequest.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete collection request with current status. Only pending or confirmed requests can be deleted.'
      });
    }

    // Delete associated bill if exists
    try {
      await Bill.deleteMany({ collectionRequests: collectionRequest._id });
    } catch (error) {
      console.log('Error deleting associated bill:', error);
    }

    // Delete the collection request
    await CollectionRequest.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Collection request deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept collection request (Authority)
// @route   PUT /api/collections/:id/accept
// @access  Private (Admin/Authority)
exports.acceptCollectionRequest = async (req, res, next) => {
  try {
    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Only allow accepting if status is pending
    if (collectionRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending requests can be accepted'
      });
    }

    collectionRequest.status = 'confirmed';
    await collectionRequest.save();

    // Create notification for user
    await Notification.create({
      userId: collectionRequest.userId,
      type: 'collection_accepted',
      title: 'Collection Request Accepted',
      message: `Your collection request for ${collectionRequest.wasteType} waste has been accepted by the authority.`,
      relatedId: collectionRequest._id,
      relatedModel: 'CollectionRequest',
      priority: 'high'
    });

    res.status(200).json({
      success: true,
      message: 'Collection request accepted successfully',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Decline collection request (Authority)
// @route   PUT /api/collections/:id/decline
// @access  Private (Admin/Authority)
exports.declineCollectionRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Only allow declining if status is pending
    if (collectionRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending requests can be declined'
      });
    }

    collectionRequest.status = 'cancelled';
    if (reason) {
      collectionRequest.notes = collectionRequest.notes 
        ? `${collectionRequest.notes}\n\nDecline Reason: ${reason}` 
        : `Decline Reason: ${reason}`;
    }
    await collectionRequest.save();

    // Create notification for user
    await Notification.create({
      userId: collectionRequest.userId,
      type: 'collection_declined',
      title: 'Collection Request Declined',
      message: `Your collection request for ${collectionRequest.wasteType} waste has been declined.${reason ? ` Reason: ${reason}` : ''}`,
      relatedId: collectionRequest._id,
      relatedModel: 'CollectionRequest',
      priority: 'medium'
    });

    res.status(200).json({
      success: true,
      message: 'Collection request declined successfully',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// BIN TAG MANAGEMENT (IoT Device Functions)
// ============================================

// @desc    Get bin tag details
// @route   GET /api/collections/bin-tag/:tagCode
// @access  Private
exports.getBinTag = async (req, res, next) => {
  try {
    const binTag = await BinTag.findOne({ tagCode: req.params.tagCode });
    
    if (!binTag) {
      return res.status(404).json({
        success: false,
        message: 'Bin tag not found'
      });
    }

    // Check if user owns this bin tag
    if (binTag.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this bin tag'
      });
    }

    res.status(200).json({
      success: true,
      data: binTag
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bin volume
// @route   PUT /api/collections/bin-tag/:tagCode/volume
// @access  Private
exports.updateBinVolume = async (req, res, next) => {
  // Extra protection: wrap everything in try-catch
  try {
    const { volume } = req.body;

    if (volume === undefined || volume === null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide volume value'
      });
    }

    // Find bin tag with error handling
    let binTag;
    try {
      binTag = await BinTag.findOne({ tagCode: req.params.tagCode });
    } catch (dbError) {
      console.error('❌ Database error finding bin tag:', dbError);
      return res.status(500).json({
        success: false,
        message: 'Database error while finding bin tag'
      });
    }
    
    if (!binTag) {
      return res.status(404).json({
        success: false,
        message: 'Bin tag not found'
      });
    }

    // Check if user owns this bin tag
    if (binTag.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bin tag'
      });
    }

    // Store previous volume to check if threshold crossed
    const previousVolume = binTag.currentVolume;
    const threshold = binTag.settings?.alertThreshold || 80;

    // Update volume using the model method with error handling
    try {
      await binTag.updateVolume(volume, 'manual');
    } catch (updateError) {
      console.error('❌ Error updating volume:', updateError);
      return res.status(500).json({
        success: false,
        message: 'Error updating bin volume'
      });
    }

    // Check if volume crossed threshold (going up) - with error handling
    if (previousVolume < threshold && volume >= threshold) {
      try {
        // Create notification for user
        await Notification.create({
          userId: req.user.id,
          type: 'system',
          title: 'Bin Alert',
          message: `Your waste bin is ${volume}% full. Consider scheduling a collection soon.`,
          relatedId: binTag._id,
          relatedModel: 'BinTag',
          priority: 'high'
        });
        console.log(`📢 Notification sent: Bin ${volume}% full for user ${req.user.id}`);
      } catch (notifError) {
        console.error('❌ Error creating notification:', notifError);
        // Continue anyway - notification failure shouldn't break volume update
      }
    }

    res.status(200).json({
      success: true,
      message: 'Volume updated successfully',
      data: binTag
    });
  } catch (error) {
    console.error('❌ Critical error in updateBinVolume:', error);
    console.error('Stack:', error.stack);
    // Always send a response - never crash
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Internal server error updating volume'
      });
    }
  }
};

// @desc    Update bin settings
// @route   PUT /api/collections/bin-tag/:tagCode/settings
// @access  Private
exports.updateBinSettings = async (req, res, next) => {
  try {
    const { alertThreshold, autoCollectionRequest, notificationsEnabled } = req.body;

    const binTag = await BinTag.findOne({ tagCode: req.params.tagCode });
    
    if (!binTag) {
      return res.status(404).json({
        success: false,
        message: 'Bin tag not found'
      });
    }

    // Check if user owns this bin tag
    if (binTag.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bin tag'
      });
    }

    // Update settings
    if (alertThreshold !== undefined) binTag.settings.alertThreshold = alertThreshold;
    if (autoCollectionRequest !== undefined) binTag.settings.autoCollectionRequest = autoCollectionRequest;
    if (notificationsEnabled !== undefined) binTag.settings.notificationsEnabled = notificationsEnabled;

    await binTag.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: binTag
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resolve bin alert
// @route   PUT /api/collections/bin-tag/:tagCode/alerts/:alertId/resolve
// @access  Private
exports.resolveBinAlert = async (req, res, next) => {
  try {
    const { tagCode, alertId } = req.params;

    const binTag = await BinTag.findOne({ tagCode });
    
    if (!binTag) {
      return res.status(404).json({
        success: false,
        message: 'Bin tag not found'
      });
    }

    // Check if user owns this bin tag
    if (binTag.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bin tag'
      });
    }

    const alert = binTag.alerts.id(alertId);
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    alert.isResolved = true;
    alert.resolvedAt = new Date();
    await binTag.save();

    res.status(200).json({
      success: true,
      message: 'Alert resolved',
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create bin tag for user's QR code
// @route   POST /api/collections/create-bin-tag
// @access  Private
exports.createBinTag = async (req, res, next) => {
  try {
    const { tagCode } = req.body;
    
    const user = await User.findById(req.user.id);
    
    // Generate QR code image
    const QRCode = require('qrcode');
    const qrDataUrl = await QRCode.toDataURL(tagCode, {
      width: 200,
      margin: 2
    });
    
    const fullAddress = `${user.address.street}, ${user.address.city}`;
    
    // Create bin tag
    const binTag = await BinTag.create({
      tagCode,
      assignedTo: user._id,
      status: 'active',
      binType: 'regular',
      capacity: 50,
      location: fullAddress,
      qrCodeImage: qrDataUrl,
      currentVolume: 0,
      batteryLevel: 100,
      signalStrength: 100,
      settings: {
        alertThreshold: 80,
        autoCollectionRequest: false,
        notificationsEnabled: true
      }
    });
    
    res.status(201).json({
      success: true,
      data: binTag
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan user's QR code and get their accepted collections (Authority)
// @route   GET /api/collections/scan-user-qr/:qrCode
// @access  Private (Admin/Authority)
exports.scanUserQR = async (req, res, next) => {
  try {
    const { qrCode } = req.params;

    // Find user by tagId (QR code)
    const User = require('../models/User');
    const user = await User.findOne({ tagId: qrCode });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this QR code'
      });
    }

    // Get user's accepted/confirmed collection requests
    const collections = await CollectionRequest.find({
      userId: user._id,
      status: { $in: ['confirmed', 'in-progress'] }
    }).sort({ preferredDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          tagId: user.tagId
        },
        collections
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark collection as completed (Authority)
// @route   PUT /api/collections/:id/complete
// @access  Private (Admin/Authority)
exports.completeCollection = async (req, res, next) => {
  try {
    const collectionRequest = await CollectionRequest.findById(req.params.id);

    if (!collectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found'
      });
    }

    // Update status to completed
    collectionRequest.status = 'completed';
    collectionRequest.actualDate = new Date();
    await collectionRequest.save();

    // Reset user's bin volume to 0 (waste collected!)
    const User = require('../models/User');
    const user = await User.findById(collectionRequest.userId);
    
    if (user && user.tagId) {
      const binTag = await BinTag.findOne({ tagCode: user.tagId });
      if (binTag) {
        await binTag.updateVolume(0, 'system');
        console.log(`✓ Bin volume reset to 0% for user: ${user.email}`);
      }
    }

    // Create notification for user
    await Notification.create({
      userId: collectionRequest.userId,
      type: 'collection_completed',
      title: 'Collection Completed',
      message: `Your ${collectionRequest.wasteType} waste collection has been completed successfully. Your bin has been emptied.`,
      relatedId: collectionRequest._id,
      relatedModel: 'CollectionRequest',
      priority: 'high'
    });

    res.status(200).json({
      success: true,
      message: 'Collection completed, bin emptied, and user notified',
      data: collectionRequest
    });
  } catch (error) {
    next(error);
  }
};
