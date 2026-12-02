import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { PatternGallery } from './components/PatternGallery';
import { PatternLab } from './components/PatternLab';
import { ReportForm } from './components/ReportForm';
import { SitemapPage } from './components/SitemapPage';
import { WinterSnowfall } from './components/WinterSnowfall';
import { PATTERNS } from './data/patterns';

const VALID_THEMES = ['dark', 'light', 'winter'];
const THEME_META_COLORS = {
  dark: '#0f172a',
  light: '#f5f7fc',
  winter: '#071324'
};

export function App() {
  // Initialize view from URL path
  const getInitialView = () => {
    const path = window.location.pathname;
    if (path === '/report' || path === '/report/') {
      return 'report';
    }
    if (path === '/sitemap' || path === '/sitemap/') {
      return 'sitemap';
    }
    return 'gallery';
  };

  const getInitialTheme = () => {
    try {
      const saved = localStorage.getItem('master-patterns-theme');
      if (saved && VALID_THEMES.includes(saved)) return saved;
    } catch {
      // Ignore storage restrictions
    }
    return 'dark';
  };

  const [activeView, setActiveView] = useState(getInitialView); // 'gallery' | 'lab' | 'report' | 'sitemap'
  const [selectedPattern, setSelectedPattern] = useState(PATTERNS[0]);
  const [reportPattern, setReportPattern] = useState(null);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('master-patterns-theme', theme);
    } catch {
      // Ignore storage restrictions
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[theme] || '#0f172a');
    }
  }, [theme]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/report' || path === '/report/') {
        setActiveView('report');
      } else if (path === '/sitemap' || path === '/sitemap/') {
        setActiveView('sitemap');
      } else {
        setActiveView('gallery');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (view) => {
    setActiveView(view);
    const targetPath = view === 'report' ? '/report' : view === 'sitemap' ? '/sitemap' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPattern = (pattern) => {
    setSelectedPattern(pattern);
    setActiveView('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestReportPattern = (pattern) => {
    setReportPattern(pattern);
    handleNavigate('report');
  };

  return (
    <div className="app-container" data-theme={theme}>
      <WinterSnowfall active={theme === 'winter'} />
      <Navbar
        theme={theme}
        setTheme={setTheme}
        activeView={activeView}
        setActiveView={handleNavigate}
      />

      <main>
        {activeView === 'gallery' && (
          <PatternGallery
            patterns={PATTERNS}
            onSelectPattern={handleSelectPattern}
          />
        )}

        {activeView === 'lab' && (
          <PatternLab
            pattern={selectedPattern}
            onBack={() => handleNavigate('gallery')}
            onRequestReport={handleRequestReportPattern}
          />
        )}

        {activeView === 'report' && (
          <ReportForm
            initialPattern={reportPattern}
            onBack={() => handleNavigate('gallery')}
          />
        )}

        {activeView === 'sitemap' && (
          <SitemapPage
            onNavigate={handleNavigate}
            onSelectPattern={handleSelectPattern}
          />
        )}
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '32px 20px',
        borderTop: '1px solid var(--border-color)',
        marginTop: '60px',
        color: 'var(--text-muted)',
        fontSize: '0.9rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
      }}>
        <p style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', margin: 0 }}>
          Made with <Heart size={15} fill="#ef4444" color="#ef4444" style={{ display: 'inline' }} /> by{' '}
          <a
            href="https://asifur-rahaman-portfolio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--accent-cyan)', fontWeight: 600, textDecoration: 'none' }}
          >
            Asifur Rahaman
          </a>{' '}
          for fellow learners
        </p>

        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Master Patterns - Modern CS Pattern Learning Platform & Visualizer
        </p>

        <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button 
            onClick={() => handleNavigate('gallery')}
            style={{ background: 'none', border: 'none', color: 'var(--accent-indigo)', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Catalog
          </button>
          <span>•</span>
          <button 
            onClick={() => handleNavigate('sitemap')}
            style={{ background: 'none', border: 'none', color: 'var(--accent-indigo)', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Sitemap
          </button>
          <span>•</span>
          <button 
            onClick={() => handleNavigate('report')}
            style={{ background: 'none', border: 'none', color: 'var(--accent-indigo)', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Report an Error / Feedback
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;



