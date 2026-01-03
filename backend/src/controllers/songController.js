import path from 'path';
import fs from 'fs';
import Song from '../models/Song.js';
import User from '../models/User.js';

export const getSongs = async (_req, res, next) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 }).populate('createdBy', 'name email _id');
    res.json({ songs });
  } catch (error) {
    next(error);
  }
};

export const uploadSong = async (req, res, next) => {
  try {
    const { title, artist, album } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'Audio file is required' });
    }

    if (!title || !artist) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: 'Title and artist are required' });
    }

    const fileName = path.basename(file.path);
    const audioUrl = `/uploads/${fileName}`;
    
    // Verify file exists
    console.log('Checking file path:', file.path);
    if (!fs.existsSync(file.path)) {
      console.error('File does not exist at:', file.path);
      return res.status(500).json({ message: 'Uploaded file not found on server' });
    }
    
    // Verify file size
    const stats = fs.statSync(file.path);
    console.log('File stats:', {
      size: stats.size,
      exists: true
    });
    
    console.log('Song uploaded:', {
      title,
      artist,
      filePath: file.path,
      audioUrl,
      fileName,
      fileSize: stats.size
    });

    const song = await Song.create({
      title,
      artist,
      album,
      audioUrl,
      createdBy: req.userId,
    });

    res.status(201).json({ song });
  } catch (error) {
    next(error);
  }
};

export const deleteSong = async (req, res, next) => {
  try {
    const { id } = req.params;
    const song = await Song.findById(id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // Prevent deletion of pre-uploaded songs
    if (song.isPreUploaded) {
      return res.status(403).json({ message: 'Cannot delete pre-uploaded songs' });
    }

    if (song.createdBy?.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this song' });
    }

    // Delete the audio file from filesystem
    if (song.audioUrl) {
      const fileName = path.basename(song.audioUrl);
      const filePath = path.join(process.cwd(), 'backend', 'uploads', fileName);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (fileError) {
          console.error('Error deleting file:', fileError);
        }
      }
    }

    await song.deleteOne();
    res.json({ message: 'Song deleted' });
  } catch (error) {
    next(error);
  }
};

export const togglePlaylistSong = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const exists = user.playlists.some((songId) => songId.toString() === id);

    if (exists) {
      user.playlists = user.playlists.filter((songId) => songId.toString() !== id);
      await user.save();
      return res.json({ message: 'Song removed from playlist' });
    }

    user.playlists.push(id);
    await user.save();
    res.json({ message: 'Song added to playlist' });
  } catch (error) {
    next(error);
  }
};

export const getPlaylist = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate('playlists');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ songs: user.playlists });
  } catch (error) {
    next(error);
  }
};


