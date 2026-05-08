const User = require('./models/User');
const DisasterAlert = require('./models/DisasterAlert');
const RescueCenter = require('./models/RescueCenter');
const bcrypt = require('bcryptjs');

async function seedIfEmpty() {
  const userCount = await User.countDocuments({});
  if (userCount === 0) {
    const adminPass = await bcrypt.hash('admin123', 10);
    await User.create({
      email: 'admin@example.com',
      passwordHash: adminPass,
      fullName: 'Admin',
      role: 'admin',
      phoneNumber: '0000000000',
    });
  }

  const alertCount = await DisasterAlert.countDocuments({});
  if (alertCount > 0) {
    await DisasterAlert.deleteMany({
      $or: [
        { city: { $exists: false } },
        { city: '' },
        { city: { $nin: ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'] } },
      ],
    });
  }

  const centerCount = await RescueCenter.countDocuments({});
  const pakistanCenters = [
    // Karachi
    {
      name: 'Karachi Rescue 1122 Center',
      type: 'shelter',
      city: 'Karachi',
      latitude: 24.8607,
      longitude: 67.0011,
      address: 'Karachi, Sindh',
      phone_number: '1122',
      capacity: 600,
      current_occupancy: 120,
      status: 'operational',
    },
    {
      name: 'Karachi General Hospital',
      type: 'hospital',
      city: 'Karachi',
      latitude: 24.8730,
      longitude: 67.0330,
      address: 'Karachi, Sindh',
      phone_number: '115',
      capacity: 800,
      current_occupancy: 260,
      status: 'operational',
    },
    {
      name: 'Karachi Central Police Station',
      type: 'police_station',
      city: 'Karachi',
      latitude: 24.8660,
      longitude: 67.0200,
      address: 'Karachi, Sindh',
      phone_number: '15',
      capacity: 120,
      current_occupancy: 40,
      status: 'operational',
    },
    {
      name: 'Karachi Fire Brigade',
      type: 'fire_station',
      city: 'Karachi',
      latitude: 24.8550,
      longitude: 67.0100,
      address: 'Karachi, Sindh',
      phone_number: '16',
      capacity: 60,
      current_occupancy: 20,
      status: 'operational',
    },

    // Hyderabad
    {
      name: 'Hyderabad Rescue 1122 Center',
      type: 'shelter',
      city: 'Hyderabad',
      latitude: 25.3960,
      longitude: 68.3578,
      address: 'Hyderabad, Sindh',
      phone_number: '1122',
      capacity: 450,
      current_occupancy: 90,
      status: 'operational',
    },
    {
      name: 'Hyderabad City Hospital',
      type: 'hospital',
      city: 'Hyderabad',
      latitude: 25.3920,
      longitude: 68.3670,
      address: 'Hyderabad, Sindh',
      phone_number: '115',
      capacity: 500,
      current_occupancy: 170,
      status: 'operational',
    },
    {
      name: 'Hyderabad Police Station',
      type: 'police_station',
      city: 'Hyderabad',
      latitude: 25.4020,
      longitude: 68.3600,
      address: 'Hyderabad, Sindh',
      phone_number: '15',
      capacity: 90,
      current_occupancy: 30,
      status: 'operational',
    },
    {
      name: 'Hyderabad Fire Brigade',
      type: 'fire_station',
      city: 'Hyderabad',
      latitude: 25.3990,
      longitude: 68.3500,
      address: 'Hyderabad, Sindh',
      phone_number: '16',
      capacity: 50,
      current_occupancy: 15,
      status: 'operational',
    },

    // Lahore
    {
      name: 'Lahore Rescue 1122 Center',
      type: 'shelter',
      city: 'Lahore',
      latitude: 31.5204,
      longitude: 74.3587,
      address: 'Lahore, Punjab',
      phone_number: '1122',
      capacity: 700,
      current_occupancy: 140,
      status: 'operational',
    },
    {
      name: 'Lahore City Hospital',
      type: 'hospital',
      city: 'Lahore',
      latitude: 31.5280,
      longitude: 74.3500,
      address: 'Lahore, Punjab',
      phone_number: '115',
      capacity: 900,
      current_occupancy: 320,
      status: 'operational',
    },
    {
      name: 'Lahore Central Police Station',
      type: 'police_station',
      city: 'Lahore',
      latitude: 31.5160,
      longitude: 74.3400,
      address: 'Lahore, Punjab',
      phone_number: '15',
      capacity: 140,
      current_occupancy: 55,
      status: 'operational',
    },
    {
      name: 'Lahore Fire Brigade',
      type: 'fire_station',
      city: 'Lahore',
      latitude: 31.5100,
      longitude: 74.3650,
      address: 'Lahore, Punjab',
      phone_number: '16',
      capacity: 65,
      current_occupancy: 25,
      status: 'operational',
    },

    // Islamabad
    {
      name: 'Islamabad Emergency Shelter',
      type: 'shelter',
      city: 'Islamabad',
      latitude: 33.6844,
      longitude: 73.0479,
      address: 'Islamabad, ICT',
      phone_number: '1122',
      capacity: 500,
      current_occupancy: 80,
      status: 'operational',
    },
    {
      name: 'Islamabad City Hospital',
      type: 'hospital',
      city: 'Islamabad',
      latitude: 33.6990,
      longitude: 73.0400,
      address: 'Islamabad, ICT',
      phone_number: '115',
      capacity: 650,
      current_occupancy: 200,
      status: 'operational',
    },
    {
      name: 'Islamabad Police Station',
      type: 'police_station',
      city: 'Islamabad',
      latitude: 33.6900,
      longitude: 73.0600,
      address: 'Islamabad, ICT',
      phone_number: '15',
      capacity: 110,
      current_occupancy: 35,
      status: 'operational',
    },
    {
      name: 'Islamabad Fire Station',
      type: 'fire_station',
      city: 'Islamabad',
      latitude: 33.6730,
      longitude: 73.0500,
      address: 'Islamabad, ICT',
      phone_number: '16',
      capacity: 55,
      current_occupancy: 18,
      status: 'operational',
    },
  ];

  if (centerCount === 0) {
    await RescueCenter.insertMany(pakistanCenters);
  } else {
    await RescueCenter.deleteMany({
      $or: [
        { city: { $exists: false } },
        { city: '' },
        { phone_number: /^\+91/ },
        { address: /delhi/i },
        { latitude: { $lt: 23 } },
        { latitude: { $gt: 37.5 } },
        { longitude: { $lt: 60 } },
        { longitude: { $gt: 77.5 } },
      ],
    });

    const pkCount = await RescueCenter.countDocuments({
      city: { $in: ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'] },
      longitude: { $gte: 60, $lte: 77.5 },
      latitude: { $gte: 23, $lte: 37.5 },
    });

    if (pkCount === 0) {
      await RescueCenter.insertMany(pakistanCenters);
    }
  }

  for (const c of pakistanCenters) {
    await RescueCenter.updateOne(
      { name: c.name, city: c.city, type: c.type },
      { $set: c },
      { upsert: true }
    );
  }

  console.log('Seed complete');
}

module.exports = { seedIfEmpty };
