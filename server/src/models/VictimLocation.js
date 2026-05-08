const mongoose = require('mongoose');

const VictimLocationSchema = new mongoose.Schema(
  {
    sos_request_id: { type: mongoose.Schema.Types.ObjectId, ref: 'SOSRequest', required: true, unique: true, index: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    accuracy: { type: Number },
    heading: { type: Number },
    speed: { type: Number },
    updated_at: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('VictimLocation', VictimLocationSchema);
