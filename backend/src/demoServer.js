require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('./app');
const connectDB = require('./config/db');
const { registerSocketHandlers } = require('./sockets/socketHandler');
const seedIfEmpty = require('./utils/seed');

const PORT = process.env.PORT || 5000;

const startDemo = async () => {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`Started local MongoDB instance at ${uri}`);

  await connectDB(uri);
  await seedIfEmpty();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  app.set('io', io);
  registerSocketHandlers(io);

  server.listen(PORT, () => {
    console.log(`SkyPulse Demo Backend listening on http://localhost:${PORT}`);
  });
};

startDemo().catch((err) => {
  console.error('Demo server failed:', err);
  process.exit(1);
});
