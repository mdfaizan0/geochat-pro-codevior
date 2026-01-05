import { Message, ChatRoom, Location } from '../types';
import { calculateDistance } from '../utils/geo';

type Callback = (data: any) => void;

class MockSocket {
  private events: { [key: string]: Callback[] } = {};

  on(event: string, callback: Callback) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(callback);
  }

  off(event: string, callback: Callback) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }

  emit(event: string, data: any) {
    if (event === 'join_room') {
      this.handleServerJoinRoom(data);
    } else if (event === 'send_message') {
      this.handleServerSendMessage(data);
    } else {
      setTimeout(() => {
        if (this.events[event]) {
          this.events[event].forEach(cb => cb(data));
        }
      }, 50);
    }
  }

  private handleServerJoinRoom({ room, userLocation }: { room: ChatRoom, userLocation: Location }) {
    const distance = calculateDistance(userLocation.lat, userLocation.lng, room.location.lat, room.location.lng);
    if (distance > room.radiusKm) {
      this.triggerError('Access Denied: You are outside the chatroom radius.');
      return;
    }

    const roomAge = Date.now() - room.createdAt;
    if (roomAge > 2 * 60 * 60 * 1000) {
      this.triggerError('Access Denied: This chatroom has expired (2-hour limit).');
      return;
    }
  }

  private handleServerSendMessage(data: Message) {
    const ROOM_EXPIRY_MS = 2 * 60 * 60 * 1000;
    if (Date.now() - data.timestamp > ROOM_EXPIRY_MS) {
      this.triggerError('Message Rejected: The 2-hour window for this room has closed.');
      return;
    }
    this.broadcastMessage(data);
  }

  private triggerError(message: string) {
    setTimeout(() => {
      if (this.events['error']) {
        this.events['error'].forEach(cb => cb(message));
      }
    }, 50);
  }

  broadcastMessage(message: Message) {
    setTimeout(() => {
      if (this.events['new_message']) {
        this.events['new_message'].forEach(cb => cb(message));
      }
    }, 50);
  }
}

export const socket = new MockSocket();