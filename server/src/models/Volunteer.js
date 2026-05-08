const mongoose = require('mongoose');

const VolunteerSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    skills: {
      type: [String],
      default: [],
      enum: ['medical', 'fire_support', 'evacuation', 'food_distribution'],
    },
    availability: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Volunteer', VolunteerSchema);
