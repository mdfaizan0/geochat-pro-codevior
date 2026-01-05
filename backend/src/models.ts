import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  avatar: String,
  createdAt: { type: Date, default: Date.now }
});

const ChatRoomSchema = new Schema({
  name: { type: String, required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } 
  },
  radiusKm: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

ChatRoomSchema.index({ location: '2dsphere' });

const MessageSchema = new Schema({
  roomId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  username: String,
  text: String,
  timestamp: { 
    type: Date, 
    default: Date.now, 
    expires: 7200 // Automatic 2-hour deletion
  } 
});

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const ChatRoom = mongoose.models.ChatRoom || mongoose.model('ChatRoom', ChatRoomSchema);
export const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);