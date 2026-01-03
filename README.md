# Music Player - MERN Stack Application

A full-stack web-based music player application built with MongoDB, Express, React, and Node.js. This application allows users to register, login, upload songs, create playlists, and play music with a beautiful, responsive user interface.

## Features

- **User Authentication**: Register and login with secure password hashing
- **Music Playback**: Play, pause, seek, and control volume
- **Playlist Management**: Add and remove songs from your personal playlist
- **Song Upload**: Upload your own audio files with metadata (title, artist, album)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Clean UI**: Modern and intuitive user interface

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- Bcrypt for password hashing

### Frontend
- React
- React Router for navigation
- Zustand for state management
- Axios for API calls
- Vite for build tooling

## Project Structure

```
music_player01/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Auth and upload middleware
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── utils/            # Utility functions
│   │   ├── app.js            # Express app setup
│   │   └── server.js         # Server entry point
│   ├── uploads/              # Uploaded audio files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   ├── store/            # Zustand stores
│   │   ├── styles/           # CSS styles
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # Entry point
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=music_player
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
PORT=5000
```

4. Create the uploads directory and pre-uploaded subdirectory:
```bash
mkdir uploads
mkdir uploads/pre-uploaded
```

5. (Optional) Seed pre-uploaded songs:
```bash
npm run seed
```
Note: You'll need to add actual audio files to `uploads/pre-uploaded/` directory. 
The seed script expects files named: `sample1.mp3`, `sample2.mp3`, `sample3.mp3`

6. Start the backend server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### Pre-uploaded Songs

The app supports pre-uploaded songs that come with the application. These songs:
- Cannot be deleted by users
- Are marked with a ⭐ badge in the UI
- Can still be added to playlists
- Are stored in `backend/uploads/pre-uploaded/`

To add pre-uploaded songs:
1. Place audio files in `backend/uploads/pre-uploaded/`
2. Run `npm run seed` to seed the database
3. Modify `src/scripts/seedSongs.js` to customize the songs

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

### Getting Started

1. Start MongoDB (if running locally)
2. Start the backend server (`npm run dev` in backend directory)
3. Start the frontend server (`npm run dev` in frontend directory)
4. Open `http://localhost:5173` in your browser

### User Flow

1. **Landing Page**: Visit the home page to see features and get started
2. **Register**: Create a new account with name, email, and password
3. **Login**: Sign in with your credentials
4. **Player Page**: 
   - View all available songs
   - Upload new songs (title, artist, album, audio file)
   - Add songs to your playlist
   - Play, pause, seek, and control volume
   - Switch between "All Songs" and "My Playlist" tabs

### Music Player Controls

- **Play/Pause**: Click the play/pause button or select a song
- **Previous/Next**: Use the navigation buttons to skip tracks
- **Seek**: Drag the progress bar to jump to any point in the song
- **Volume**: Adjust volume using the volume slider
- **Playlist**: Click the heart icon to add/remove songs from your playlist

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Songs
- `GET /api/songs` - Get all songs
- `POST /api/songs` - Upload a new song (requires auth)
- `DELETE /api/songs/:id` - Delete a song (requires auth)
- `POST /api/songs/:id/playlist` - Toggle song in playlist (requires auth)
- `GET /api/songs/playlist/me` - Get user's playlist (requires auth)

## Environment Variables

### Backend (.env)
- `MONGO_URI` - MongoDB connection string
- `MONGO_DB_NAME` - Database name
- `JWT_SECRET` - Secret key for JWT tokens
- `CLIENT_URL` - Frontend URL for CORS
- `PORT` - Backend server port

### Frontend (.env)
- `VITE_API_URL` - Backend API URL (optional, defaults to http://localhost:5000/api)

## Development

### Backend Development
- Uses nodemon for auto-reload during development
- Morgan for HTTP request logging
- Error handling middleware

### Frontend Development
- Vite for fast development and hot module replacement
- React Router for client-side routing
- Zustand for lightweight state management

## Production Build

### Frontend
```bash
cd frontend
npm run build
```

The build output will be in the `dist` directory.

### Backend
```bash
cd backend
npm start
```

## Notes

- Audio files are stored in the `backend/uploads` directory
- Supported audio formats: Any format supported by HTML5 audio element
- JWT tokens are stored in HTTP-only cookies for security
- Passwords are hashed using bcrypt before storage

## Troubleshooting

### MongoDB Connection Issues

**Error: "connect ECONNREFUSED ::1:27017" or "connect ECONNREFUSED 127.0.0.1:27017"**

This error means MongoDB is not running or not accessible. Here are solutions:

#### Option 1: Use MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free account
2. Create a new cluster (free tier available)
3. Create a database user and get your connection string
4. Update `MONGO_URI` in `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/
   MONGO_DB_NAME=music_player
   ```
5. Add your IP address to the Atlas IP whitelist (or use 0.0.0.0/0 for development)

#### Option 2: Install and Run MongoDB Locally
1. **Windows:**
   - Download MongoDB Community Server from [mongodb.com/download](https://www.mongodb.com/try/download/community)
   - Install MongoDB
   - Start MongoDB service:
     ```bash
     # Open Services (services.msc) and start "MongoDB" service
     # Or use Command Prompt as Administrator:
     net start MongoDB
     ```

2. **macOS:**
   ```bash
   # Install via Homebrew
   brew tap mongodb/brew
   brew install mongodb-community
   brew services start mongodb-community
   ```

3. **Linux:**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

4. Verify MongoDB is running:
   ```bash
   mongosh
   # or
   mongo
   ```

#### Option 3: Use Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**After fixing MongoDB connection:**
- Restart your backend server
- The connection should now work

### CORS Issues
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL
- Check that credentials are enabled in API calls

### File Upload Issues
- Ensure the `uploads` directory exists in the backend folder
- Check file size limits (default is no limit, but you may want to add one)
- Verify the audio file format is supported

## License

This project is open source and available for educational purposes.

## Author

Created as a web development assignment demonstrating MERN stack proficiency.

