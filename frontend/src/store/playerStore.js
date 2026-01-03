import { create } from 'zustand';
import { songsAPI } from '../services/api';

const usePlayerStore = create((set, get) => ({
  songs: [],
  playlist: [],
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isLoading: false,

  setSongs: (songs) => set({ songs }),
  setPlaylist: (playlist) => set({ playlist }),

  setCurrentSong: (song) => set({ currentSong: song, currentTime: 0, isPlaying: true }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),

  setCurrentTime: (time) => set({ currentTime: time }),

  setDuration: (duration) => set({ duration }),

  setVolume: (volume) => set({ volume }),

  fetchSongs: async () => {
    set({ isLoading: true });
    try {
      const { songs } = await songsAPI.getSongs();
      set({ songs, isLoading: false });
    } catch (error) {
      console.error('Error fetching songs:', error);
      set({ isLoading: false });
    }
  },

  fetchPlaylist: async () => {
    try {
      const { songs } = await songsAPI.getPlaylist();
      set({ playlist: songs });
    } catch (error) {
      console.error('Error fetching playlist:', error);
    }
  },

  togglePlaylistSong: async (songId) => {
    try {
      await songsAPI.togglePlaylist(songId);
      await get().fetchPlaylist();
    } catch (error) {
      console.error('Error toggling playlist:', error);
    }
  },

  playNext: () => {
    const { songs, currentSong, playlist } = get();
    const activeList = playlist.length > 0 ? playlist : songs;
    if (activeList.length === 0) return;
    const currentIndex = activeList.findIndex(
      (s) => s._id === currentSong?._id
    );
    const nextIndex = (currentIndex + 1) % activeList.length;
    set({ currentSong: activeList[nextIndex], currentTime: 0, isPlaying: true });
  },

  playPrevious: () => {
    const { songs, currentSong, playlist } = get();
    const activeList = playlist.length > 0 ? playlist : songs;
    if (activeList.length === 0) return;
    const currentIndex = activeList.findIndex(
      (s) => s._id === currentSong?._id
    );
    const prevIndex =
      currentIndex <= 0 ? activeList.length - 1 : currentIndex - 1;
    set({ currentSong: activeList[prevIndex], currentTime: 0, isPlaying: true });
  },
}));

export default usePlayerStore;


