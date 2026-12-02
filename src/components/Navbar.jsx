import React from 'react';
import { BookOpen, Layers, MessageSquareWarning, MapPin, Volume2, VolumeX } from 'lucide-react';
import sound, { useSoundPreference } from '../services/sound';

export function Navbar({ theme, setTheme, activeView, setActiveView }) {
  const { isSoundEnabled, toggleSound, soundPack, setSoundPack } = useSoundPreference();

  const handleNav = (view) => {
    sound.select();
    setActiveView(view);
  };

  const handleSelectTheme = (nextTheme) => {
    if (nextTheme === theme) return;
    sound.toggle(nextTheme !== 'light');
    setTheme(nextTheme);
  };

  const handleCyclePack = (e) => {
    e.preventDefault();
    const nextPack = soundPack === 'scifi' ? 'glass' : soundPack === 'glass' ? 'minimal' : 'scifi';
    setSoundPack(nextPack);
    sound.press();
  };

  return (
    <header className="navbar">
      <div 
        className="brand-container" 
        onClick={() => { sound.press(); setActiveView('gallery'); }}
        onMouseEnter={() => sound.hover()}
      >
        <div className="brand-logo">
          <Layers size={22} />
        </div>
        <div>
          <h1 className="brand-title gradient-text" style={{ fontSize: '1.4rem', lineHeight: 1.1 }}>
            Master Patterns
          </h1>
          <span className="brand-subtitle" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            CS Pattern Laboratory
          </span>
        </div>
      </div>

      <nav className="nav-links" aria-label="Primary navigation">
        <button 
          className={`btn ${activeView === 'gallery' ? 'btn-primary' : ''}`}
          onClick={() => handleNav('gallery')}
          onMouseEnter={() => sound.hover()}
          title="Catalog"
        >
          <BookOpen size={16} />
          <span className="nav-btn-text">Catalog</span>
        </button>

        <button 
          className={`btn ${activeView === 'sitemap' ? 'btn-primary' : ''}`}
          onClick={() => handleNav('sitemap')}
          onMouseEnter={() => sound.hover()}
          title="Platform Sitemap & Architecture"
        >
          <MapPin size={16} />
          <span className="nav-btn-text">Sitemap</span>
        </button>

        <button 
          className={`btn ${activeView === 'report' ? 'btn-primary' : ''}`}
          onClick={() => handleNav('report')}
          onMouseEnter={() => sound.hover()}
          title="Report an Error or Feedback"
        >
          <MessageSquareWarning size={16} />
          <span className="nav-btn-text">
            Report<span className="nav-btn-extra"> / Feedback</span>
          </span>
        </button>
      </nav>

      <div className="nav-utilities">
        <div className="theme-switcher" role="group" aria-label="Theme switcher">
          <button
            type="button"
            className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => handleSelectTheme('dark')}
            onMouseEnter={() => sound.hover()}
            aria-label="Dark mode"
            aria-pressed={theme === 'dark'}
            title="Dark Mode"
          >
            <span className="theme-icon" aria-hidden="true">🌙</span>
            <span className="theme-label">Dark</span>
          </button>

          <button
            type="button"
            className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => handleSelectTheme('light')}
            onMouseEnter={() => sound.hover()}
            aria-label="Light mode"
            aria-pressed={theme === 'light'}
            title="Light Mode"
          >
            <span className="theme-icon" aria-hidden="true">☀️</span>
            <span className="theme-label">Light</span>
          </button>

          <button
            type="button"
            className={`theme-btn theme-btn-winter ${theme === 'winter' ? 'active' : ''}`}
            onClick={() => handleSelectTheme('winter')}
            onMouseEnter={() => sound.hover()}
            aria-label="Winter mode"
            aria-pressed={theme === 'winter'}
            title="Winter Mode (Snowfall)"
          >
            <svg
              className="theme-icon snowflake-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.34" y1="7" x2="20.66" y2="17" />
              <line x1="20.66" y1="7" x2="3.34" y2="17" />
              <polyline points="9.5 5 12 7.5 14.5 5" />
              <polyline points="9.5 19 12 16.5 14.5 19" />
              <polyline points="4.5 10.6 7.8 9.6 6.8 6.3" />
              <polyline points="19.5 13.4 16.2 14.4 17.2 17.7" />
              <polyline points="17.2 6.3 16.2 9.6 19.5 10.6" />
              <polyline points="6.8 17.7 7.8 14.4 4.5 13.4" />
            </svg>
            <span className="theme-label">Winter</span>
          </button>
        </div>

        <button 
          className="btn btn-icon"
          onClick={toggleSound}
          onContextMenu={handleCyclePack}
          onMouseEnter={() => sound.hover()}
          title={isSoundEnabled ? `Sound Active: ${soundPack.toUpperCase()} — Right-click to switch sound pack` : "Enable sound effects"}
          aria-label={isSoundEnabled ? "Mute sound effects" : "Enable sound effects"}
        >
          {isSoundEnabled ? <Volume2 size={18} color="var(--accent-cyan)" /> : <VolumeX size={18} color="var(--text-muted)" />}
        </button>
      </div>
    </header>
  );
}
