import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-hero">
        <div className="hero-content">
          <div className="hero-logo">🌱</div>
          <h1 className="hero-title">QuitQuest</h1>
          <p className="hero-subtitle">
            Quit smoking or drinking together — grow your tree, earn rewards, stay accountable.
          </p>
          <div className="hero-actions">
            <Link to="/auth" className="btn-primary">Get Started</Link>
            <Link to="/leaderboard" className="btn-secondary">View Leaderboard</Link>
          </div>
        </div>
      </header>

      <section className="landing-features">
        <div className="feature-grid">
          <div className="feature-card">
            <span className="feature-icon">🌳</span>
            <h3>Grow Your Tree</h3>
            <p>Every daily check-in grows your virtual tree from a seed to a mighty oak. Watch your progress bloom.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">👥</span>
            <h3>Group Accountability</h3>
            <p>Join a group of up to 8 anonymous members. Stake virtual coins and keep each other motivated.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🪙</span>
            <h3>Virtual Coin Rewards</h3>
            <p>Earn virtual coins for daily check-ins and milestones. Coins are virtual and for motivation only.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🏆</span>
            <h3>Badges & Titles</h3>
            <p>Earn badges at 1, 3, 7, 14, 30, 60, and 90 days. Unlock honour titles like "QuitQuest Master".</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">💰</span>
            <h3>Track Your Savings</h3>
            <p>See how much money you've saved and how many hours of life expectancy you've recovered.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🫁</span>
            <h3>Body Recovery Facts</h3>
            <p>Learn science-backed facts about how your body heals — sourced from the World Health Organization.</p>
          </div>
        </div>
      </section>

      <section className="landing-sdg">
        <div className="sdg-card">
          <span className="sdg-icon">🌍</span>
          <div>
            <h3>Supporting UN SDG 3.4 &amp; 3.5</h3>
            <p>
              QuitQuest contributes to the United Nations Sustainable Development Goal 3 — Good Health and Well-Being —
              specifically targets 3.4 (reducing premature mortality from non-communicable diseases) and 3.5
              (preventing and treating substance abuse). Together, we can build healthier communities.
            </p>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <h2>Ready to start your quest?</h2>
        <p>Join thousands on the path to a healthier life.</p>
        <Link to="/auth" className="btn-primary btn-large">Create Free Account</Link>
      </section>

      <footer className="landing-footer">
        <p>QuitQuest — virtual coins have no monetary value. Always seek professional support for addiction.</p>
      </footer>
    </div>
  );
}
