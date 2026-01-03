import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import songRoutes from './routes/songRoutes.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

const uploadsPath = path.join(__dirname, '..', 'uploads');
console.log('Serving uploads from:', uploadsPath);

// Verify uploads directory exists
if (!fs.existsSync(uploadsPath)) {
  console.warn('Uploads directory does not exist, creating it...');
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// List files in uploads directory for debugging
try {
  const files = fs.readdirSync(uploadsPath);
  console.log(`Found ${files.length} file(s) in uploads directory:`, files);
} catch (err) {
  console.error('Error reading uploads directory:', err);
}

// Serve static files with proper headers
app.use('/uploads', express.static(uploadsPath, {
  setHeaders: (res, filePath) => {
    // Set CORS headers for all files
    res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_URL || 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // Set proper content type for audio files
    if (filePath.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    } else if (filePath.endsWith('.wav')) {
      res.setHeader('Content-Type', 'audio/wav');
    } else if (filePath.endsWith('.ogg')) {
      res.setHeader('Content-Type', 'audio/ogg');
    }
  }
}));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Debug endpoint to check if a file exists
app.get('/debug/file/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadsPath, filename);
  const exists = fs.existsSync(filePath);
  
  if (exists) {
    const stats = fs.statSync(filePath);
    res.json({
      exists: true,
      path: filePath,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime
    });
  } else {
    res.json({
      exists: false,
      path: filePath,
      uploadsPath: uploadsPath,
      filesInDir: fs.existsSync(uploadsPath) ? fs.readdirSync(uploadsPath) : 'Directory does not exist'
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/songs', songRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
});

export default app;


