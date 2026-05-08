const mongoose = require('mongoose');

const RescueCenterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['hospital', 'fire_station', 'police_station', 'shelter'], required: true },
    city: { type: String, required: true, index: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, required: true },
    phone_number: { type: String, required: true },
    capacity: { type: Number, required: true },
    current_occupancy: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['operational', 'full', 'closed'], default: 'operational' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('RescueCenter', RescueCenterSchema);
