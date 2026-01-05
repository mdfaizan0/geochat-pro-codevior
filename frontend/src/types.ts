export interface User {
  id: string;
  username: string;
  email?: string;
  avatar: string;
}

export interface Location {
  lat: number;
  lng: number;
  name?: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  location: Location;
  radiusKm: number;
  createdBy: string;
  createdAt: number;
}

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
}

export enum AuthMethod {
  CREDENTIALS = 'credentials',
  GOOGLE = 'google'
}