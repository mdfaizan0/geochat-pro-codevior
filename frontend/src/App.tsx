import React, { useState, useEffect, useCallback } from 'react';
import { User, ChatRoom, Location as GeoLocation } from './types';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import ChatRoomView from './components/ChatRoomView';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentLocation, setCurrentLocation] = useState<GeoLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const requestLocation = useCallback((highAccuracy: boolean = true) => {
    if (!("geolocation" in navigator)) {
      setLocationError("Your browser doesn't support location services.");
      return;
    }

    setIsLocating(true);
    const options: PositionOptions = {
      enableHighAccuracy: highAccuracy,
      timeout: highAccuracy ? 5000 : 8000,
      maximumAge: 60000 
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          name: highAccuracy ? "GPS Location" : "Network Location"
        });
        setLocationError(null);
        setIsLocating(false);
      },
      (error: GeolocationPositionError) => {
        if (highAccuracy && (error.code === error.POSITION_UNAVAILABLE || error.code === error.TIMEOUT)) {
          requestLocation(false);
          return;
        }

        let errorMessage = "";
        let isHardwareIssue = false;

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permissions are disabled. Please check browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "GPS hardware unavailable. Switched to Discovery Mode.";
            isHardwareIssue = true;
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out. Using fallback.";
            isHardwareIssue = true;
            break;
          default:
            errorMessage = "Geolocation unavailable. Using fallback.";
            break;
        }
        
        setIsLocating(false);
        
        if (!currentLocation || isHardwareIssue) {
          setCurrentLocation(prev => prev || { 
            lat: 40.7128, 
            lng: -74.0060, 
            name: "Discovery Mode (NYC)" 
          });
          setLocationError(errorMessage);
        }
      },
      options
    );
  }, [currentLocation]);

  useEffect(() => {
    requestLocation(true);
  }, []);

  const handleLogin = (userData: User) => setUser(userData);
  const handleLogout = () => {
    setUser(null);
    setActiveRoom(null);
  };

  const handleJoinRoom = (room: ChatRoom) => setActiveRoom(room);
  const handleLeaveRoom = () => setActiveRoom(null);

  const handleManualLocationUpdate = (loc: GeoLocation) => {
    setCurrentLocation(loc);
    setLocationError(null); 
  };

  const clearLocationError = () => setLocationError(null);

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {activeRoom ? (
        <ChatRoomView 
          user={user} 
          room={activeRoom} 
          userLocation={currentLocation!} 
          onLeave={handleLeaveRoom}
        />
      ) : (
        <Dashboard 
          user={user} 
          userLocation={currentLocation} 
          locationError={locationError}
          isLocating={isLocating}
          onUpdateLocation={handleManualLocationUpdate}
          onRefreshLocation={() => requestLocation(true)}
          onJoinRoom={handleJoinRoom}
          onLogout={handleLogout}
          onDismissError={clearLocationError}
        />
      )}
    </div>
  );
};

export default App;