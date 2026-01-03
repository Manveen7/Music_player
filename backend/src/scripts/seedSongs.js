import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Song from '../models/Song.js';
import { connectDB } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Pre-uploaded songs data
const preUploadedSongs = [
  {
    title: 'Sample Song 1',
    artist: 'Demo Artist',
    album: 'Demo Album',
    audioUrl: '/uploads/pre-uploaded/sample1.mp3',
    isPreUploaded: true,
  },
  {
    title: 'Sample Song 2',
    artist: 'Demo Artist',
    album: 'Demo Album',
    audioUrl: '/uploads/pre-uploaded/sample2.mp3',
    isPreUploaded: true,
  },
  {
    title: 'Sample Song 3',
    artist: 'Another Artist',
    album: 'Single',
    audioUrl: '/uploads/pre-uploaded/sample3.mp3',
    isPreUploaded: true,
  },
];

const seedSongs = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Check if pre-uploaded songs already exist
    const existingCount = await Song.countDocuments({ isPreUploaded: true });
    
    if (existingCount > 0) {
      console.log(`Found ${existingCount} pre-uploaded songs. Skipping seed.`);
      console.log('To re-seed, delete existing pre-uploaded songs first.');
      process.exit(0);
    }

    // Insert pre-uploaded songs
    const songs = await Song.insertMany(preUploadedSongs);
    console.log(`✅ Successfully seeded ${songs.length} pre-uploaded songs!`);
    console.log('\nSeeded songs:');
    songs.forEach((song) => {
      console.log(`  - ${song.title} by ${song.artist}`);
    });
    console.log('\n⚠️  Note: Make sure to add the actual audio files to backend/uploads/pre-uploaded/');
    console.log('   Files should be named: sample1.mp3, sample2.mp3, sample3.mp3');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding songs:', error);
    process.exit(1);
  }
};

seedSongs();

