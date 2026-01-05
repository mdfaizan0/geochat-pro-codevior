
/**
 * REFERENCE FILE: This shows how the database would be structured 
 * as per the project requirements.
 */

/*
import mongoose, { Schema } from 'mongoose';

// User Schema
const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: false }, // Null for OAuth
  googleId: { type: String, required: false },
  avatar: String,
  createdAt: { type: Date, default: Date.now }
});

// ChatRoom Schema
const ChatRoomSchema = new Schema({
  name: { type: String, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat] for MongoDB Geospatial
  },
  areaName: String,
  radiusKm: { type: Number, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

// Message Schema
const MessageSchema = new Schema({
  roomId: { type: Schema.Types.ObjectId, ref: 'ChatRoom', index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  username: String,
  text: String,
  timestamp: { type: Date, default: Date.now, expires: 7200 } // Automatic expiry after 2 hours (TTL index)
});

export const User = mongoose.model('User', UserSchema);
export const ChatRoom = mongoose.model('ChatRoom', ChatRoomSchema);
export const Message = mongoose.model('Message', MessageSchema);
*/
