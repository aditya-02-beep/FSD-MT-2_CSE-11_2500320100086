const mongoose = require('mongoose');
const Customer = require('../models/Customer');

// Keep customer validation and uniqueness errors readable for API clients.
function sendControllerError(error, res) {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A customer with this email already exists.',
      data: null,
    });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: errors.join(' '),
      data: null,
    });
  }

  if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoServerError'
  ) {
    console.error('Customer database error:', error.message);
    return res.status(503).json({
      success: false,
      message: 'The database is currently unavailable. Please try again later.',
      data: null,
    });
  }

  console.error('Customer request error:', error);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    data: null,
  });
}

async function createCustomer(req, res) {
  try {
    const customer = await Customer.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully.',
      data: customer,
    });
  } catch (error) {
    return sendControllerError(error, res);
  }
}

async function getAllCustomers(req, res) {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      message: 'Customers retrieved successfully.',
      data: customers,
    });
  } catch (error) {
    return sendControllerError(error, res);
  }
}

async function getCustomerById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.',
        data: null,
      });
    }

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer retrieved successfully.',
      data: customer,
    });
  } catch (error) {
    return sendControllerError(error, res);
  }
}

async function updateCustomer(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.',
        data: null,
      });
    }

    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully.',
      data: customer,
    });
  } catch (error) {
    return sendControllerError(error, res);
  }
}

async function deleteCustomer(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid customer ID.',
        data: null,
      });
    }

    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer deleted successfully.',
      data: customer,
    });
  } catch (error) {
    return sendControllerError(error, res);
  }
}

module.exports = {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
};
