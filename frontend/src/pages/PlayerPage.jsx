import { useEffect, useState } from 'react';
import MusicPlayer from '../components/MusicPlayer';
import usePlayerStore from '../store/playerStore';
import useAuthStore from '../store/authStore';
import { songsAPI } from '../services/api';

const PlayerPage = () => {
  const {
    songs,
    playlist,
    currentSong,
    isLoading,
    fetchSongs,
    fetchPlaylist,
    setCurrentSong,
    togglePlaylistSong,
  } = usePlayerStore();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('all');
  const [uploadForm, setUploadForm] = useState({
    title: '',
    artist: '',
    album: '',
    audio: null,
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchSongs();
    fetchPlaylist();
  }, [fetchSongs, fetchPlaylist]);

  const handleFileChange = (e) => {
    setUploadForm({ ...uploadForm, audio: e.target.files[0] });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.audio || !uploadForm.title || !uploadForm.artist) {
      alert('Please fill all required fields');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('audio', uploadForm.audio);
      formData.append('title', uploadForm.title);
      formData.append('artist', uploadForm.artist);
      if (uploadForm.album) {
        formData.append('album', uploadForm.album);
      }

      await songsAPI.uploadSong(formData);
      await fetchSongs();
      setUploadForm({ title: '', artist: '', album: '', audio: null });
      e.target.reset();
      alert('Song uploaded successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (songId) => {
    const songToDelete = songs.find(s => s._id === songId);
    const songName = songToDelete ? `${songToDelete.title} by ${songToDelete.artist}` : 'this song';
    
    if (!window.confirm(`Are you sure you want to delete "${songName}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    try {
      await songsAPI.deleteSong(songId);
      await fetchSongs();
      await fetchPlaylist(); // Also refresh playlist in case the song was in it
      
      // If the deleted song was currently playing, stop it
      if (currentSong?._id === songId) {
        setCurrentSong(null);
      }
      
      alert('Song deleted successfully!');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Delete failed';
      alert(`Failed to delete song: ${errorMessage}`);
      console.error('Delete error:', error);
    }
  };

  const isInPlaylist = (songId) => {
    return playlist.some((s) => s._id === songId);
  };

  const displaySongs = activeTab === 'playlist' ? playlist : songs;

  return (
    <div className="player-page">
      <div className="player-layout">
        <div className="player-main">
          <MusicPlayer />
        </div>

        <div className="player-sidebar">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Songs ({songs.length})
            </button>
            <button
              className={`tab ${activeTab === 'playlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('playlist')}
            >
              My Playlist ({playlist.length})
            </button>
          </div>

          <div className="songs-list">
            {isLoading ? (
              <div className="loading">Loading songs...</div>
            ) : displaySongs.length === 0 ? (
              <div className="empty-state">
                {activeTab === 'playlist'
                  ? 'Your playlist is empty'
                  : 'No songs available'}
              </div>
            ) : (
              displaySongs.map((song) => (
                <div
                  key={song._id}
                  className={`song-item ${
                    currentSong?._id === song._id ? 'active' : ''
                  }`}
                  onClick={() => setCurrentSong(song)}
                >
                  <div className="song-item-info">
                    <h4>{song.title}</h4>
                    <p>{song.artist}</p>
                    {song.album && <p className="album">{song.album}</p>}
                  </div>
                  <div className="song-item-actions">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlaylistSong(song._id);
                      }}
                      className={`btn-playlist ${
                        isInPlaylist(song._id) ? 'in-playlist' : ''
                      }`}
                      title={
                        isInPlaylist(song._id)
                          ? 'Remove from playlist'
                          : 'Add to playlist'
                      }
                    >
                      {isInPlaylist(song._id) ? '❤️' : '🤍'}
                    </button>
                    {!song.isPreUploaded && song.createdBy && (song.createdBy._id === user?.id || song.createdBy === user?.id) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(song._id);
                        }}
                        className="btn-delete"
                        title={`Delete "${song.title}" by ${song.artist}`}
                        aria-label="Delete song"
                      >
                        🗑️
                      </button>
                    )}
                    {song.isPreUploaded && (
                      <span className="pre-uploaded-badge" title="Pre-uploaded song">
                        ⭐
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="upload-section">
            <h3>Upload Song</h3>
            <form onSubmit={handleUpload} className="upload-form">
              <input
                type="text"
                placeholder="Title *"
                value={uploadForm.title}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, title: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Artist *"
                value={uploadForm.artist}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, artist: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Album (optional)"
                value={uploadForm.album}
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, album: e.target.value })
                }
              />
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                required
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;

