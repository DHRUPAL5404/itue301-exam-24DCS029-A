const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const seedHubs = [
  {
    name: 'CHARUSAT Changa Hub',
    city: 'Anand',
    pincode: '388421',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

const seedIfEmpty = async () => {
  const existingHubCount = await Hub.countDocuments();
  if (existingHubCount === 0) {
    await Hub.insertMany(seedHubs);
    console.log(`Seeded ${seedHubs.length} hubs (including 1 non-operational hub).`);
  }

  const demoUsers = [
    {
      name: 'Dhrupal Godhani',
      email: 'customer@swiftparcel.com',
      passwordPlain: 'Customer@123',
      phone: '9876543210',
      role: 'customer',
    },
    {
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.com',
      passwordPlain: 'Agent@123',
      phone: '9876500001',
      role: 'agent',
    },
  ];

  for (const user of demoUsers) {
    const existing = await Customer.findOne({ email: user.email });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(user.passwordPlain, 10);
      await Customer.create({
        name: user.name,
        email: user.email,
        password: hashedPassword,
        phone: user.phone,
        role: user.role,
      });
      console.log(`Seeded demo ${user.role}: ${user.email}`);
    }
  }
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedIfEmpty();
      console.log('Database seed completed.');
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedIfEmpty };
