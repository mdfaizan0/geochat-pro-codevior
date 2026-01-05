# GeoChat Pro Monorepo

Hyper-local real-time chat powered by geographic fencing and strict temporal rules.

## Project Structure

This project follows a strict monorepo structure with exactly three items at the root:
- `frontend/`: React application, UI components, and client-side logic.
- `backend/`: Node.js Express server, MongoDB models, and WebSocket logic.
- `README.md`: This documentation.

## Setup & Running

1. **Install Dependencies**:
   Navigate into both `frontend` and `backend` directories and run:
   ```bash
   npm install
   ```

2. **Run Backend**:
   From the `backend` directory:
   ```bash
   npm start
   ```

3. **Run Frontend**:
   From the `frontend` directory:
   ```bash
   npm start
   ```

## Optional MongoDB Persistence

This application supports persistent storage via **MongoDB Atlas**. Persistence is optional; if no database is connected, the app functions using in-memory state.

### Configuration
Set the environment variable in your deployment or a `.env` in `backend/`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/geochat?retryWrites=true&w=majority
```

## Key Enforcement Rules

### 1. Server-Side Radius Enforcement
Access is governed by the Haversine Formula. The server validates every `join_room` request to prevent client-side GPS spoofing.

### 2. 2-Hour Messaging Rule
Messaging is strictly limited to 2 hours post-room creation.
- **Frontend**: Shows a countdown timer and disables inputs.
- **Backend**: Socket event listeners reject messages for expired rooms.
- **Database**: TTL indexes ensure automatic cleanup of expired data.

### 3. WebSocket Security
Socket.io sessions are room-locked and validated against location and timing during the handshake.