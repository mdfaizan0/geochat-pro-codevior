import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { calculateDistance } from './utils/geo';
import { connectDB } from './db';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

connectDB();

io.on('connection', (socket) => {
  socket.on('join_room', ({ roomId, userLocation, roomData }) => {
    const distance = calculateDistance(
      userLocation.lat, userLocation.lng, 
      roomData.location.lat, roomData.location.lng
    );

    const roomAge = Date.now() - roomData.createdAt;

    if (distance > roomData.radiusKm) {
      return socket.emit('error', 'Access Denied: You are outside the allowed radius.');
    }

    if (roomAge > TWO_HOURS_MS) {
      return socket.emit('error', 'Access Denied: This room has expired.');
    }

    socket.join(roomId);
    socket.data.roomCreatedAt = roomData.createdAt;
  });

  socket.on('send_message', (data) => {
    const roomAge = Date.now() - (socket.data.roomCreatedAt || 0);
    if (roomAge < TWO_HOURS_MS) {
      io.to(data.roomId).emit('new_message', {
        ...data,
        timestamp: Date.now()
      });
    } else {
      socket.emit('error', 'The messaging window for this room has closed.');
    }
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});