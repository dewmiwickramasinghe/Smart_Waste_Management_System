const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Get user's bills
// @route   GET /api/bills/my-bills
// @access  Private
exports.getMyBills = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const bills = await Bill.find(filter)
      .populate('collectionRequests', 'wasteType quantity preferredDate status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Filter bills to only show those with confirmed/in-progress/completed collection requests
    const filteredBills = bills.filter(bill => {
      if (!bill.collectionRequests || bill.collectionRequests.length === 0) {
        return false;
      }
      // Only show bills where at least one collection request is confirmed, in-progress, or completed
      return bill.collectionRequests.some(cr => 
        ['confirmed', 'in-progress', 'completed'].includes(cr.status)
      );
    });

    res.status(200).json({
      success: true,
      count: filteredBills.length,
      total: filteredBills.length,
      page: parseInt(page),
      pages: Math.ceil(filteredBills.length / limit),
      data: filteredBills
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single bill
// @route   GET /api/bills/:id
// @access  Private
exports.getBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('userId', 'name email phone address')
      .populate('collectionRequests', 'wasteType quantity preferredDate status');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    // Check if user owns this bill or is admin/authority
    if (bill.userId._id.toString() !== req.user.id && 
        !['admin', 'authority'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this bill'
      });
    }

    res.status(200).json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create payment intent
// @route   POST /api/bills/:id/payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (bill.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay this bill'
      });
    }

    if (bill.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Bill is already paid'
      });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(bill.totalAmount * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        billId: bill._id.toString(),
        userId: req.user.id.toString()
      }
    });

    // Update bill with payment intent ID
    bill.stripePaymentIntentId = paymentIntent.id;
    await bill.save();

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount: bill.totalAmount,
        billNumber: bill.billNumber
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm payment
// @route   POST /api/bills/:id/confirm-payment
// @access  Private
exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentIntentId, paymentMethod } = req.body;

    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (bill.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to confirm payment for this bill'
      });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not successful'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      billId: bill._id,
      userId: req.user.id,
      amount: bill.totalAmount,
      method: paymentMethod || 'card',
      status: 'completed',
      transactionId: paymentIntent.id,
      stripePaymentIntentId: paymentIntent.id,
      stripeChargeId: paymentIntent.charges.data[0].id,
      paymentDetails: {
        cardLast4: paymentIntent.charges.data[0].payment_method_details.card.last4,
        cardBrand: paymentIntent.charges.data[0].payment_method_details.card.brand
      },
      processedAt: new Date()
    });

    // Update bill status
    bill.status = 'paid';
    bill.paidDate = new Date();
    bill.transactionId = paymentIntent.id;
    await bill.save();

    // Update related collection requests payment status
    if (bill.collectionRequests && bill.collectionRequests.length > 0) {
      const CollectionRequest = require('../models/CollectionRequest');
      await CollectionRequest.updateMany(
        { _id: { $in: bill.collectionRequests } },
        { paymentStatus: 'paid' }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Payment confirmed successfully',
      data: {
        payment,
        bill: {
          ...bill.toObject(),
          status: 'paid',
          paidDate: new Date()
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/bills/payment-history
// @access  Private
exports.getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ userId: req.user.id })
      .populate('billId', 'billNumber description amount dueDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments({ userId: req.user.id });

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bills (Admin/Authority)
// @route   GET /api/bills
// @access  Private (Admin/Authority)
exports.getAllBills = async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const skip = (page - 1) * limit;

    const bills = await Bill.find(filter)
      .populate('userId', 'name email phone address')
      .populate('collectionRequests', 'wasteType quantity preferredDate status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Bill.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: bills.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: bills
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate receipt
// @route   GET /api/bills/:id/receipt
// @access  Private
exports.generateReceipt = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('userId', 'name email phone address')
      .populate('collectionRequests', 'wasteType quantity preferredDate');

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (bill.userId._id.toString() !== req.user.id && 
        !['admin', 'authority'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this receipt'
      });
    }

    if (bill.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot generate receipt for unpaid bill'
      });
    }

    // Find payment record
    const payment = await Payment.findOne({ billId: bill._id });

    res.status(200).json({
      success: true,
      data: {
        bill,
        payment,
        receipt: {
          receiptNumber: payment.receipt.receiptNumber,
          issuedDate: payment.processedAt,
          totalAmount: bill.totalAmount,
          paymentMethod: payment.method
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create payment record
// @route   POST /api/bills/payment
// @access  Private
exports.createPayment = async (req, res, next) => {
  try {
    const { billId, amount, method, paymentDetails, notes } = req.body;

    // Verify the bill exists and belongs to the user
    const bill = await Bill.findById(billId);
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    if (bill.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay this bill'
      });
    }

    // Check if bill is already paid
    if (bill.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Bill is already paid'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      billId,
      userId: req.user.id,
      amount,
      method,
      status: 'completed',
      paymentDetails,
      notes,
      processedAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark bill as paid
// @route   PUT /api/bills/:id/mark-paid
// @access  Private
exports.markBillAsPaid = async (req, res, next) => {
  try {
    const { paymentId } = req.body;

    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }

    // Check if user owns this bill
    if (bill.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bill'
      });
    }

    // Update bill status
    bill.status = 'paid';
    bill.paidDate = new Date();
    if (paymentId) {
      bill.transactionId = paymentId;
    }
    await bill.save();

    res.status(200).json({
      success: true,
      message: 'Bill marked as paid successfully',
      data: bill
    });
  } catch (error) {
    next(error);
  }
};
