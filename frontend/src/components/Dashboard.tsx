
import React, { useState, useEffect } from 'react';
import { User, ChatRoom, Location as GeoLocation } from '../types';
import { calculateDistance } from '../utils/geo';
import CreateRoomModal from './CreateRoomModal';

interface DashboardProps {
  user: User;
  userLocation: GeoLocation | null;
  locationError?: string | null;
  isLocating?: boolean;
  onUpdateLocation: (loc: GeoLocation) => void;
  onRefreshLocation: () => void;
  onJoinRoom: (room: ChatRoom) => void;
  onLogout: () => void;
  onDismissError: () => void;
}

const PRESET_CITIES: GeoLocation[] = [
  { lat: 40.7128, lng: -74.0060, name: "New York" },
  { lat: 34.0522, lng: -118.2437, name: "Los Angeles" },
  { lat: 51.5074, lng: -0.1278, name: "London" },
  { lat: 35.6762, lng: 139.6503, name: "Tokyo" }
];

const INITIAL_ROOMS: ChatRoom[] = [
  { id: '1', name: 'Manhattan Dev Loft', location: { lat: 40.7128, lng: -74.0060, name: 'New York' }, radiusKm: 10, createdBy: 'system', createdAt: Date.now() },
  { id: '2', name: 'Silicon Valley Hackers', location: { lat: 37.7749, lng: -122.4194, name: 'San Francisco' }, radiusKm: 25, createdBy: 'system', createdAt: Date.now() }
];

const Dashboard: React.FC<DashboardProps> = ({ 
  user, userLocation, locationError, isLocating, onUpdateLocation, onRefreshLocation, onJoinRoom, onLogout, onDismissError 
}) => {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('geochat_rooms');
    setRooms(stored ? JSON.parse(stored) : INITIAL_ROOMS);
  }, []);

  const handleCreateRoom = (room: ChatRoom) => {
    const updated = [room, ...rooms];
    setRooms(updated);
    localStorage.setItem('geochat_rooms', JSON.stringify(updated));
    setIsModalOpen(false);
  };

  const handleManualLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualLat && manualLng) {
      onUpdateLocation({ lat: parseFloat(manualLat), lng: parseFloat(manualLng), name: 'Manual Location' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div><h1 className="text-4xl font-black text-gray-900 tracking-tight">GeoChat <span className="text-indigo-600">Pro</span></h1><p className="text-gray-500 font-medium">Connect with local rooms near you.</p></div>
        <div className="flex gap-3 w-full md:w-auto"><button onClick={() => setIsModalOpen(true)} className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-200">Create Room</button><button onClick={onLogout} className="flex-1 md:flex-none border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 px-8 py-3 rounded-2xl font-bold transition-all">Log Out</button></div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 ring-1 ring-black/5">
            <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-extrabold text-gray-800 flex items-center gap-2"><span className="w-2 h-8 bg-indigo-600 rounded-full"></span>Location</h2><button onClick={onRefreshLocation} disabled={isLocating} className="p-2.5 text-indigo-600 hover:bg-indigo-50 rounded-xl disabled:opacity-50 transition-all"><svg className={`w-5 h-5 ${isLocating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg></button></div>
            {locationError && <div className="mb-6 bg-indigo-50 p-4 rounded-2xl border border-indigo-100 relative"><button onClick={onDismissError} className="absolute top-2 right-2 text-indigo-300 hover:text-indigo-600 transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button><div className="text-indigo-800 font-black text-[10px] uppercase tracking-widest mb-1">Discovery Mode</div><div className="text-indigo-600/80 text-[11px] font-semibold leading-relaxed">Hardware location unavailable. Using fallback.</div></div>}
            {userLocation ? <div className="space-y-4 mb-8"><div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs flex justify-between"><div><span className="text-slate-400 uppercase tracking-widest font-black block text-[8px]">Lat</span><strong>{userLocation.lat.toFixed(4)}</strong></div><div><span className="text-slate-400 uppercase tracking-widest font-black block text-[8px]">Lng</span><strong>{userLocation.lng.toFixed(4)}</strong></div></div><div className="flex items-center gap-2 px-1"><div className={`w-2 h-2 rounded-full ${locationError ? 'bg-amber-400' : 'bg-emerald-500 animate-pulse'}`}></div><span className="text-sm font-extrabold text-indigo-900">{userLocation.name}</span></div></div> : <div className="py-10 text-center"><div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div><span className="text-xs text-gray-400">Syncing...</span></div>}
            <div className="mb-8"><h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Quick Jump</h3><div className="grid grid-cols-2 gap-2">{PRESET_CITIES.map(city => <button key={city.name} onClick={() => onUpdateLocation({ ...city, name: `${city.name} (Preset)` })} className="px-3 py-2 text-xs font-bold border border-gray-100 hover:border-indigo-300 hover:bg-indigo-50 text-gray-600 rounded-xl transition-all">{city.name}</button>)}</div></div>
            <form onSubmit={handleManualLocation} className="space-y-4 pt-6 border-t border-gray-100"><div className="grid grid-cols-2 gap-3"><input type="number" step="any" placeholder="Lat" className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm font-bold outline-none" value={manualLat} onChange={(e) => setManualLat(e.target.value)} /><input type="number" step="any" placeholder="Lng" className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm font-bold outline-none" value={manualLng} onChange={(e) => setManualLng(e.target.value)} /></div><button className="w-full text-xs bg-slate-900 hover:bg-black text-white py-3 rounded-xl font-black uppercase tracking-widest transition-all">Update Position</button></form>
          </div>
        </aside>

        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-8"><h2 className="text-3xl font-black text-gray-900">Nearby Rooms</h2></div>
          {rooms.length === 0 ? <div className="bg-white p-24 text-center rounded-[40px] border-2 border-dashed border-gray-100">No active hubs.</div> : <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{rooms.map(room => {
                const dist = userLocation ? calculateDistance(userLocation.lat, userLocation.lng, room.location.lat, room.location.lng) : Infinity;
                const canJoin = dist <= room.radiusKm;
                return <div key={room.id} className={`bg-white p-8 rounded-[32px] border border-gray-100 transition-all hover:border-indigo-400 ${!canJoin ? 'opacity-50' : ''}`}><div className="flex justify-between items-start mb-6"><div><h3 className="font-black text-gray-900 text-xl tracking-tight">{room.name}</h3><span className="text-[10px] text-gray-400 font-bold uppercase">{room.location.name}</span></div><span className="bg-slate-100 px-3 py-1 rounded-lg text-[9px] font-black uppercase">{room.radiusKm}KM</span></div><div className="flex items-end justify-between mt-8"><span className={`text-sm font-black ${canJoin ? 'text-emerald-600' : 'text-rose-500'}`}>{dist.toFixed(1)} km away</span><button disabled={!canJoin} onClick={() => onJoinRoom(room)} className={`px-8 py-3 rounded-2xl text-xs font-black uppercase transition-all ${canJoin ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-200 text-gray-400'}`}>{canJoin ? 'Join Chat' : 'Too Far'}</button></div></div>;
              })}</div>}
        </div>
      </div>
      <CreateRoomModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreate={handleCreateRoom} currentLocation={userLocation} />
    </div>
  );
};

export default Dashboard;
