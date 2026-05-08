const mongoose = require('mongoose');

const SOSRequestSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    danger_type: {
      type: String,
      required: true,
      enum: [
        'Rescue 1122',
        'Pakistan Police (15)',
        'Fire Brigade (16)',
        'Edhi Foundation (115)',
        'Chhipa Welfare Association (1020)',
        'Motorway Police (130)',
        'Pakistan Railway Police (1333)',
      ],
    },
    description: { type: String },
    city: { type: String },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String },
    phone_number: { type: String, required: true },
    photo_url: { type: String },
    video_url: { type: String },
    status: { type: String, enum: ['pending', 'in_progress', 'rescued', 'cancelled'], default: 'pending' },
    assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'high' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('SOSRequest', SOSRequestSchema);
