import { useEffect, useRef } from 'react';
import usePlayerStore from '../store/playerStore';

const MusicPlayer = () => {
  const audioRef = useRef(null);
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
    playNext,
  } = usePlayerStore();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      playNext();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [setCurrentTime, setDuration, setIsPlaying, playNext]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    // Reset audio when song changes
    const handleCanPlay = () => {
      // Only auto-play if isPlaying is true
      if (isPlaying && audio.readyState >= 2) {
        audio.play().catch((err) => {
          console.error('Play error:', err);
          setIsPlaying(false);
        });
      }
    };

    const handleLoadedData = () => {
      // Audio is ready to play
      if (isPlaying && audio.readyState >= 2) {
        audio.play().catch((err) => {
          console.error('Play error:', err);
          setIsPlaying(false);
        });
      }
    };

    const handleError = async (e) => {
      console.error('Audio error:', e);
      console.error('Audio source:', audio.src);
      console.error('Audio error details:', {
        code: audio.error?.code,
        message: audio.error?.message,
        networkState: audio.networkState,
        readyState: audio.readyState
      });
      setIsPlaying(false);
      
      // Check if file exists on server
      const fileName = audio.src.split('/').pop();
      try {
        const response = await fetch(`http://localhost:5000/debug/file/${fileName}`);
        const fileInfo = await response.json();
        console.log('File check result:', fileInfo);
        
        if (!fileInfo.exists) {
          alert(`Audio file not found on server.\n\nFile: ${fileName}\nExpected path: ${fileInfo.path}\n\nPlease re-upload the song.`);
          return;
        }
      } catch (err) {
        console.error('Error checking file:', err);
      }
      
      // More specific error messages
      let errorMsg = 'Error loading audio. ';
      if (audio.error) {
        switch (audio.error.code) {
          case 1: // MEDIA_ERR_ABORTED
            errorMsg += 'The download was aborted.';
            break;
          case 2: // MEDIA_ERR_NETWORK
            errorMsg += 'A network error occurred. Please check your connection and server.';
            break;
          case 3: // MEDIA_ERR_DECODE
            errorMsg += 'The audio file could not be decoded. The file may be corrupted.';
            break;
          case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
            errorMsg += 'The audio format is not supported or the file does not exist.\n\nPlease check:\n1. The file exists on the server\n2. The server is running\n3. The file format is supported (MP3, WAV, OGG)';
            break;
          default:
            errorMsg += 'Please check if the file exists and the server is running.';
        }
      } else {
        errorMsg += 'Please check if the file exists and the server is running.';
      }
      
      alert(errorMsg);
    };

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('error', handleError);
    
    // Reset current time and load the new source
    setCurrentTime(0);
    audio.load();

    return () => {
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('error', handleError);
    };
  }, [currentSong, isPlaying, setIsPlaying, setCurrentTime]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.error('Play error:', err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, setIsPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
    }
  }, [volume]);

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (audio) {
      const newTime = (e.target.value / 100) * duration;
      audio.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentSong) {
    return (
      <div className="music-player empty">
        <p>Select a song to play</p>
      </div>
    );
  }

  const progress = duration ? (currentTime / duration) * 100 : 0;
  // Audio files are served directly from the backend, not through the API
  const backendUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api', '') 
    : 'http://localhost:5000';
  const audioSrc = `${backendUrl}${currentSong.audioUrl}`;

  return (
    <div className="music-player">
      <audio 
        key={currentSong._id} 
        ref={audioRef} 
        src={audioSrc} 
        preload="metadata" 
      />
      <div className="player-info">
        <div className="song-details">
          <h3 className="song-title">{currentSong.title}</h3>
          <p className="song-artist">{currentSong.artist}</p>
          {currentSong.album && (
            <p className="song-album">Album: {currentSong.album}</p>
          )}
        </div>
      </div>
      <div className="player-controls">
        <div className="progress-container">
          <span className="time-display">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="progress-bar"
          />
          <span className="time-display">{formatTime(duration)}</span>
        </div>
        <div className="control-buttons">
          <button
            onClick={() => {
              const { playPrevious } = usePlayerStore.getState();
              playPrevious();
            }}
            className="control-btn"
            aria-label="Previous"
          >
            ⏮️
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="control-btn play-pause"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>
          <button
            onClick={() => {
              const { playNext } = usePlayerStore.getState();
              playNext();
            }}
            className="control-btn"
            aria-label="Next"
          >
            ⏭️
          </button>
        </div>
        <div className="volume-control">
          <span className="volume-icon">🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="volume-slider"
          />
          <span className="volume-value">{Math.round(volume * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;

