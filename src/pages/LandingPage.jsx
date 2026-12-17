import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260808_112712_da9d53df-6d27-4b12-bdf6-aa9dc2622bdf.mp4';

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth / window.innerHeight > 1.1) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className={`stage ${menuOpen ? 'is-open' : ''}`}>
      <div className="plate">
        <video
          className="plate-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>
      </div>

      <header className="topbar">
        <Link to="/" className="brand" aria-label="Home">
          <svg viewBox="0 0 31.5 48.5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="bg1" x1="8" y1="0" x2="34.1" y2="28.9" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#9e9e9e" />
                <stop offset="0.28" stopColor="#a6a6a6" />
                <stop offset="0.34" stopColor="#a3a3a3" />
                <stop offset="0.40" stopColor="#3a3a3a" />
                <stop offset="0.55" stopColor="#414141" />
                <stop offset="0.60" stopColor="#7a7a7a" />
                <stop offset="0.68" stopColor="#8e8e8e" />
                <stop offset="0.80" stopColor="#a9a9a9" />
                <stop offset="0.95" stopColor="#c4c4c4" />
                <stop offset="1" stopColor="#cccccc" />
              </linearGradient>
            </defs>
            <path
              d="M21.5 0 L21.5 19.5 L31.5 19.5 L31.5 29 L10 48.5 L10 28.5 L0.5 28.5 L0.5 18.5 Z"
              fill="url(#bg1)"
            />
            <rect x="0.5" y="18.5" width="9" height="10" fill="#fdfdfd" />
            <rect x="22" y="19.5" width="9.5" height="9.5" fill="#fdfdfd" />
          </svg>
        </Link>

        <nav className="links" aria-label="Primary">
          <Link to="/login">About</Link>
          <Link to="/login">Features</Link>
          <Link to="/login">FAQ</Link>
          <Link to="/login">Contact</Link>
        </nav>

        <Link to="/login" className="pill pill-nav">
          <span>Get Started</span>
        </Link>

        <button
          type="button"
          className="burger"
          id="burger"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i />
          <i />
        </button>
      </header>

      <nav className="menu" id="menu" aria-hidden={!menuOpen}>
        <div className="menu-inner">
          <div>
            <p className="menu-eyebrow">Menu</p>
            <ul className="menu-list">
              <li><Link to="/login" onClick={() => setMenuOpen(false)}>About</Link></li>
              <li><Link to="/login" onClick={() => setMenuOpen(false)}>Features</Link></li>
              <li><Link to="/login" onClick={() => setMenuOpen(false)}>FAQ</Link></li>
              <li><Link to="/login" onClick={() => setMenuOpen(false)}>Contact</Link></li>
            </ul>
          </div>
          <div className="menu-foot">
            <Link to="/login" className="pill" onClick={() => setMenuOpen(false)}>
              Get Started
            </Link>
            <Link to="/login" className="ghost" onClick={() => setMenuOpen(false)}>
              View Architecture
            </Link>
          </div>
        </div>
      </nav>

      <main className="hero">
        <h1 className="headline">
          <span>The Next Layer</span>
          <span>of Intelligence</span>
        </h1>
        <p className="sub">
          <span>A unified infrastructure platform to help teams build,</span>
          <span>ship, and scale AI systems with confidence.</span>
        </p>
        <div className="actions">
          <Link to="/login" className="pill pill-cta">
            <span>Get Started</span>
          </Link>
          <Link to="/login" className="ghost">
            View Architecture
          </Link>
        </div>
      </main>

      <div className="logos" aria-hidden="true">
        <div className="lg lg1">
          <svg viewBox="0 0 30 31" fill="none">
            <mask id="m1">
              <rect width="30" height="31" fill="#fff" />
              <circle cx="19.5" cy="10.5" r="5.1" fill="#000" />
            </mask>
            <rect width="30" height="31" rx="6" fill="currentColor" mask="url(#m1)" />
          </svg>
          <span>logoipsum</span>
        </div>

        <div className="lg lg2">
          <svg viewBox="0 0 25 30" fill="none">
            <rect x="0" y="2" width="6" height="26" rx="3" fill="currentColor" />
            <circle cx="16" cy="15" r="8" fill="currentColor" />
          </svg>
          <span>
            logoipsum<i className="dot" />
          </span>
        </div>

        <div className="lg lg3">
          <svg viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="12.35" stroke="currentColor" strokeWidth="3.1" />
            <path d="M7 14C10 9 18 9 21 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M7 17C10 12 18 12 21 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span>logoipsum</span>
        </div>

        <div className="lg lg4">
          <svg viewBox="0 0 28 25.5" fill="none">
            <path d="M2 13C6 4 12 4 14 10C16 4 22 4 26 13H2Z" fill="currentColor" />
            <path d="M3 18H25" stroke="currentColor" strokeWidth="3.05" strokeLinecap="round" />
            <path d="M6 23H22" stroke="currentColor" strokeWidth="3.05" strokeLinecap="round" />
          </svg>
          <span>logoipsum</span>
        </div>
      </div>
    </div>
  );
}
