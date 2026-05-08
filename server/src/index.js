const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const { connectDb } = require('./db');
const { seedIfEmpty } = require('./seed');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const alertsRoutes = require('./routes/alerts');
const rescueCentersRoutes = require('./routes/rescueCenters');
const sosRoutes = require('./routes/sos');
const volunteersRoutes = require('./routes/volunteers');
const analyticsRoutes = require('./routes/analytics');
const trackingRoutes = require('./routes/tracking');
const chatRoutes = require('./routes/chat');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/alerts', alertsRoutes);
app.use('/rescue-centers', rescueCentersRoutes);
app.use('/sos', sosRoutes);
app.use('/volunteers', volunteersRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/tracking', trackingRoutes);
app.use('/chat', chatRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

async function start() {
  const port = Number(process.env.PORT || 4000);
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is required');
  }

  await connectDb(mongoUri);

  if (String(process.env.SEED_ON_START || 'true').toLowerCase() === 'true') {
    await seedIfEmpty();
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((e) => {
  console.error('Failed to start server:', e);
  process.exit(1);
});
