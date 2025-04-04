
const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema({
  parentName: {
    type: String,
    required: [true, 'Please add a parent name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number']
  },
  childName: {
    type: String,
    required: [true, 'Please add a child name'],
    trim: true
  },
  childAge: {
    type: String,
    required: [true, 'Please add a child age']
  },
  programId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Program',
    required: [true, 'Please add a program ID']
  },
  timeSlot: {
    type: String,
    required: [true, 'Please add a time slot'],
    enum: ['morning', 'afternoon', 'fullDay']
  },
  paymentMethod: {
    type: String,
    required: [true, 'Please add a payment method'],
    enum: ['card', 'mpesa']
  },
  paymentStatus: {
    type: String,
    required: [true, 'Please add a payment status'],
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentId: {
    type: String
  },
  amount: {
    type: Number,
    required: [true, 'Please add the payment amount']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Registration', RegistrationSchema);
