const mongoose = require('mongoose');
const Room = require('../models/Room');

async function createRoom(req, res) {
  const room = await Room.create(req.body);
  res.status(201).json({
    success: true,
    data: room,
  });
}

async function getRooms(req, res) {
  const rooms = await Room.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: rooms.length,
    data: rooms,
  });
}

async function getRoomById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid room ID.',
    });
  }

  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found.',
    });
  }

  return res.status(200).json({
    success: true,
    data: room,
  });
}

async function updateRoom(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid room ID.',
    });
  }

  const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
    context: 'query',
  });

  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found.',
    });
  }

  return res.status(200).json({
    success: true,
    data: room,
  });
}

async function deleteRoom(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid room ID.',
    });
  }

  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Room deleted successfully.',
    data: room,
  });
}

module.exports = {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
};
