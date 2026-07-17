require('dotenv').config();
const http = require('http');
const { app, corsOptions } = require('./app');
const connectDB = require('./config/db');
const { initSockets } = require('./sockets/socketManager');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Initialize WebSockets
initSockets(server, corsOptions);

// Start server
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
