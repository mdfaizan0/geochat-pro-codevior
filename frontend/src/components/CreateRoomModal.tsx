import React, { useState, useEffect } from 'react';
import { ChatRoom, Location as GeoLocation } from '../types';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (room: ChatRoom) => void;
  currentLocation: GeoLocation | null;
}

const CreateRoomModal: React.FC<CreateRoomModalProps> = ({ isOpen, onClose, onCreate, currentLocation }) => {
  const [name, setName] = useState('');
  const [radius, setRadius] = useState(5);
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [areaName, setAreaName] = useState('');

  useEffect(() => {
    if (currentLocation) {
      setLat(currentLocation.lat.toString());
      setLng(currentLocation.lng.toString());
      setAreaName(currentLocation.name || '');
    }
  }, [currentLocation, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRoom: ChatRoom = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      location: {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        name: areaName
      },
      radiusKm: radius,
      createdBy: 'user',
      createdAt: Date.now()
    };
    onCreate(newRoom);
    // Reset
    setName('');
    setRadius(5);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Create New Room</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Room Name</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
              placeholder="e.g. Local Surfers Meetup"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
              <input 
                required
                type="number" step="any"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
              <input 
                required
                type="number" step="any"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                value={lng}
                onChange={(e) => setLng(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Area Name (Optional)</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
              placeholder="e.g. Venice Beach"
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">Radius</label>
              <span className="text-indigo-600 font-bold">{radius} km</span>
            </div>
            <input 
              type="range" min="1" max="50" step="1"
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
            />
            <p className="text-xs text-gray-400 mt-2 text-center">People within this distance can join.</p>
          </div>

          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 mt-4">
            Create Chatroom
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomModal;