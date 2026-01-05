import React, { useState, useEffect, useRef } from 'react';
import { User, ChatRoom, Message, Location as GeoLocation } from '../types';
import { socket } from '../services/mockSocket';

interface ChatRoomViewProps {
  user: User;
  room: ChatRoom;
  userLocation: GeoLocation;
  onLeave: () => void;
}

const MESSAGE_LIMIT_MS = 2 * 60 * 60 * 1000; // 2 Hours

const ChatRoomView: React.FC<ChatRoomViewProps> = ({ user, room, userLocation, onLeave }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(MESSAGE_LIMIT_MS - (Date.now() - room.createdAt));
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Emit join event to "Server" for validation
    socket.emit('join_room', { room, userLocation });

    const historyKey = `messages_${room.id}`;
    const storedHistory = localStorage.getItem(historyKey);
    if (storedHistory) {
      const parsed: Message[] = JSON.parse(storedHistory);
      const recent = parsed.filter(m => Date.now() - m.timestamp < MESSAGE_LIMIT_MS);
      setMessages(recent);
    }

    const handleNewMessage = (msg: Message) => {
      if (msg.roomId === room.id) {
        setMessages(prev => {
          const updated = [...prev, msg];
          localStorage.setItem(historyKey, JSON.stringify(updated.slice(-100)));
          return updated;
        });
      }
    };

    const handleServerError = (errorMsg: string) => {
      setServerError(errorMsg);
    };

    socket.on('new_message', handleNewMessage);
    socket.on('error', handleServerError);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('error', handleServerError);
    };
  }, [room.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = MESSAGE_LIMIT_MS - (Date.now() - room.createdAt);
      setTimeLeft(Math.max(0, remaining));
      if (remaining <= 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [room.createdAt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || timeLeft <= 0 || serverError) return;

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      roomId: room.id,
      userId: user.id,
      username: user.username,
      text: inputText,
      timestamp: Date.now()
    };

    socket.emit('send_message', newMessage);
    setInputText('');
  };

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <header className="flex items-center justify-between px-6 py-4 border-b shadow-sm z-10 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={onLeave} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">{room.name}</h1>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <span>{room.radiusKm}km radius</span>
            </div>
          </div>
        </div>
        
        <div className={`px-4 py-2 rounded-xl text-xs font-black tracking-widest uppercase border ${timeLeft < 300000 ? 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
          {timeLeft > 0 ? `Expires: ${formatTime(timeLeft)}` : 'Chat Closed'}
        </div>
      </header>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 bg-slate-50">
        <div className="max-w-3xl mx-auto space-y-6">
          {serverError && (
            <div className="sticky top-0 z-20 bg-rose-600 text-white p-4 rounded-2xl shadow-xl flex items-center justify-between animate-bounce">
              <span className="font-bold text-sm">{serverError}</span>
              <button onClick={onLeave} className="text-xs bg-white/20 px-3 py-1 rounded-lg font-black hover:bg-white/30">EXIT ROOM</button>
            </div>
          )}

          <div className="text-center">
            <span className="px-3 py-1 bg-white border border-gray-200 text-gray-400 text-[10px] uppercase font-bold tracking-widest rounded-full">
              Room created {new Date(room.createdAt).toLocaleTimeString()} • 2-hour window
            </span>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.userId === user.id ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex flex-col max-w-[75%] ${msg.userId === user.id ? 'items-end' : 'items-start'}`}>
                {msg.userId !== user.id && <span className="text-[10px] font-black text-gray-400 ml-2 mb-1 uppercase tracking-tighter">{msg.username}</span>}
                <div className={`px-4 py-3 rounded-2xl shadow-sm font-medium ${msg.userId === user.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="p-4 border-t bg-white">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-2">
          {timeLeft > 0 && !serverError ? (
            <>
              <input 
                type="text"
                placeholder="Message your neighbors..."
                className="flex-grow px-5 py-3.5 bg-slate-100 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!inputText.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
              </button>
            </>
          ) : (
            <div className="w-full text-center py-4 bg-rose-50 text-rose-600 font-black text-sm rounded-2xl border border-rose-100 tracking-tight">
              {serverError ? serverError : "THE 2-HOUR MESSAGING WINDOW HAS CLOSED."}
            </div>
          )}
        </form>
      </footer>
    </div>
  );
};

export default ChatRoomView;