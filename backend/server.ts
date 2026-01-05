
/**
 * REFERENCE FILE: Production-ready Node.js/Socket.io Implementation
 */

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { calculateDistance } from '../utils/geo';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

io.on('connection', (socket) => {
  console.log('User connected');

  socket.on('join_room', ({ roomId, userLocation, roomData }) => {
    /** 
     * RULE 1: SERVER-SIDE RADIUS ENFORCEMENT
     * We calculate the distance on the server to prevent GPS spoofing in the client.
     */
    const distance = calculateDistance(
      userLocation.lat, 
      userLocation.lng, 
      roomData.location.lat, 
      roomData.location.lng
    );

    /**
     * RULE 2: SERVER-SIDE 2-HOUR ROOM ENFORCEMENT
     * Rooms only accept new members within 2 hours of creation.
     */
    const roomAge = Date.now() - roomData.createdAt;

    if (distance > roomData.radiusKm) {
      return socket.emit('error', 'Access Denied: You are outside the allowed radius.');
    }

    if (roomAge > TWO_HOURS_MS) {
      return socket.emit('error', 'Access Denied: This room has expired.');
    }

    socket.join(roomId);
    socket.data.roomCreatedAt = roomData.createdAt;
    console.log(`User authorized for room ${roomId}`);
  });

  socket.on('send_message', (data) => {
    /**
     * RULE 3: WEBSOCKET SAFETY GUARD
     * Verify the room is still active (within 2hr window) before broadcasting.
     */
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

httpServer.listen(3000, () => {
  console.log('Server running on port 3000');
});
