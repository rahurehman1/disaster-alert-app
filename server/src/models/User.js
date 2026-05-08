const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true },
    phoneNumber: { type: String },
    role: { type: String, enum: ['public_user', 'rescue_team', 'admin'], default: 'public_user' },
    avatarUrl: { type: String },
    city: { type: String },
    headquarters: { type: String },
    baseLatitude: { type: Number },
    baseLongitude: { type: Number },
    serviceTypes: {
      type: [String],
      default: [],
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
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('User', UserSchema);
