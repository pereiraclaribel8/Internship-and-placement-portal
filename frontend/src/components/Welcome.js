import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="welcome-shell">
      <div className="welcome-background-glow welcome-glow-one" />
      <div className="welcome-background-glow welcome-glow-two" />
      <div className="welcome-topbar">
        <span className="welcome-topbar-label">Internship Portal</span>
        <div className="welcome-top-actions">
          <button type="button" className="welcome-top-register-btn" onClick={() => navigate('/register/passout')}>
            Student Register
          </button>
          <button type="button" className="welcome-top-login-btn" onClick={() => navigate('/login')}>
            Secure Login
          </button>
        </div>
      </div>

      <header className="welcome-hero">
        <span className="welcome-badge">Career Services Platform</span>
        <h1>Internship and Placement Portal</h1>
        <p>One platform to manage internships, placements, and student career progression.</p>
      </header>

      <main className="welcome-content">
        <section className="welcome-about-card">
          <h2>About Us</h2>
          <p>
            This portal helps students, faculty, and administrators collaborate on internship records,
            placement drives, progression tracking, and important announcements from one centralized system.
          </p>
        </section>
      </main>

      <footer className="welcome-footer">
        <p>(c) 2026 Claribel Pereira</p>
      </footer>
    </div>
  );
}

export default Welcome;
