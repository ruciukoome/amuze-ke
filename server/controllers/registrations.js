
const Registration = require('../models/Registration');
const Program = require('../models/Program');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const sendEmail = require('../utils/sendEmail');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private
exports.getRegistrations = asyncHandler(async (req, res, next) => {
  const registrations = await Registration.find()
    .populate('programId', 'title startDate')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations
  });
});

// @desc    Get single registration
// @route   GET /api/registrations/:id
// @access  Private
exports.getRegistration = asyncHandler(async (req, res, next) => {
  const registration = await Registration.findById(req.params.id)
    .populate('programId', 'title startDate duration rates');

  if (!registration) {
    return next(new ErrorResponse(`Registration not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: registration
  });
});

// @desc    Create registration
// @route   POST /api/registrations
// @access  Public
exports.createRegistration = asyncHandler(async (req, res, next) => {
  // Check if program exists
  const program = await Program.findById(req.body.programId);
  if (!program) {
    return next(new ErrorResponse(`Program not found with id of ${req.body.programId}`, 404));
  }

  // Calculate amount based on program and time slot
  let amount = 0;
  switch (req.body.timeSlot) {
    case 'morning':
      amount = program.rates.halfDayMorning;
      break;
    case 'afternoon':
      amount = program.rates.halfDayAfternoon;
      break;
    case 'fullDay':
      amount = program.rates.fullDay;
      break;
    default:
      amount = program.rates.fullDay;
  }

  // Check if phone is already registered with a different email
  const existingRegistration = await Registration.findOne({
    phone: req.body.phone,
    email: { $ne: req.body.email }
  });

  if (existingRegistration) {
    return next(new ErrorResponse('This phone number is already registered with another email address', 400));
  }

  // Create registration with amount
  const registration = await Registration.create({
    ...req.body,
    amount
  });

  // Send confirmation email
  try {
    await sendEmail({
      email: registration.email,
      subject: 'Forest Camp Registration Confirmation',
      html: `
        <h1>Registration Confirmation</h1>
        <p>Dear ${registration.parentName},</p>
        <p>Thank you for registering ${registration.childName} for the ${program.title} program.</p>
        <p><strong>Program Details:</strong><br>
        Start Date: ${program.startDate}<br>
        Duration: ${program.duration}<br>
        Time Slot: ${registration.timeSlot === 'morning' ? 'Morning (9am - 12:30pm)' : registration.timeSlot === 'afternoon' ? 'Afternoon (12pm - 3pm)' : 'Full Day (9am - 3pm)'}</p>
        <p><strong>Payment Status:</strong> ${registration.paymentStatus}</p>
        <p>If you have any questions, please contact us.</p>
        <p>Best regards,<br>Forest Camp Team</p>
      `
    });
  } catch (error) {
    console.log('Email could not be sent:', error);
    // Don't return an error, just continue
  }

  res.status(201).json({
    success: true,
    data: registration
  });
});

// @desc    Update registration
// @route   PUT /api/registrations/:id
// @access  Private
exports.updateRegistration = asyncHandler(async (req, res, next) => {
  let registration = await Registration.findById(req.params.id);

  if (!registration) {
    return next(new ErrorResponse(`Registration not found with id of ${req.params.id}`, 404));
  }

  registration = await Registration.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: registration
  });
});

// @desc    Delete registration
// @route   DELETE /api/registrations/:id
// @access  Private
exports.deleteRegistration = asyncHandler(async (req, res, next) => {
  const registration = await Registration.findById(req.params.id);

  if (!registration) {
    return next(new ErrorResponse(`Registration not found with id of ${req.params.id}`, 404));
  }

  await registration.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});
