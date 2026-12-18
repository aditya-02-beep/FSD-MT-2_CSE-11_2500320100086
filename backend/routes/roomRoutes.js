const express = require('express');
const {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');

const router = express.Router();

router.route('/').post(createRoom).get(getRooms);
router.route('/:id').get(getRoomById).put(updateRoom).delete(deleteRoom);

module.exports = router;
