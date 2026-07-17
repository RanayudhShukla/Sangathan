const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

const initSockets = (server, corsOptions) => {
  io = new Server(server, {
    cors: corsOptions,
  });

  // Socket authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const orgId = socket.user.organizationId;
    const roomName = `organization:${orgId}`;

    socket.join(roomName);
    console.log(`User ${socket.user.name} (${socket.user.id}) joined Socket Room: ${roomName}`);

    socket.on('disconnect', () => {
      console.log(`User ${socket.user.name} (${socket.user.id}) disconnected from room: ${roomName}`);
    });
  });

  return io;
};

const emitToOrganization = (orgId, event, data) => {
  if (io) {
    const roomName = `organization:${orgId}`;
    io.to(roomName).emit(event, data);
    console.log(`Socket broadcast to ${roomName} - Event: ${event}`);
  } else {
    console.warn('Socket.io server not initialized; event not emitted');
  }
};

module.exports = {
  initSockets,
  emitToOrganization,
};
