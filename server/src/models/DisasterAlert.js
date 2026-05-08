const mongoose = require('mongoose');

const DisasterAlertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    city: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['flood', 'earthquake', 'fire', 'accident', 'storm', 'other'],
      required: true,
    },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    radius_km: { type: Number, required: true },
    status: { type: String, enum: ['active', 'resolved', 'monitoring'], default: 'active' },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('DisasterAlert', DisasterAlertSchema);
