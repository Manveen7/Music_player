import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const LandingPage = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="landing-page">
      <div className="hero-section">
        <h1 className="hero-title">Welcome to Music Player</h1>
        <p className="hero-subtitle">
          Your personal music streaming experience. Play, pause, and enjoy your
          favorite tracks.
        </p>
        {!isAuthenticated ? (
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-large">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-secondary btn-large">
              Login
            </Link>
          </div>
        ) : (
          <div className="hero-actions">
            <Link to="/player" className="btn btn-primary btn-large">
              Go to Player
            </Link>
          </div>
        )}
      </div>

      <div className="features-section">
        <h2>Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎵</div>
            <h3>Play Music</h3>
            <p>Play your favorite songs with an intuitive player interface</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Playlist Management</h3>
            <p>Create and manage your personal playlists</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎚️</div>
            <h3>Volume Control</h3>
            <p>Adjust volume to your preference</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Responsive Design</h3>
            <p>Works seamlessly on all devices</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;





