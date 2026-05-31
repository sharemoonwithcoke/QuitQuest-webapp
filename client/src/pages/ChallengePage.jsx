import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { DURATION_STAKE_MAP } from '../utils/constants';
import './ChallengePage.css';

const DURATIONS = [7, 14, 30, 60, 90];

export default function ChallengePage({ onUserUpdate }) {
  const [type, setType] = useState('smoking');
  const [duration, setDuration] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const stake = DURATION_STAKE_MAP[duration];

  async function handleJoin(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await api.post('/api/challenges/join', {
        type,
        duration_days: duration,
      });
      setSuccess(`Joined! You're in a group of ${res.data.memberCount}. Good luck on your ${duration}-day quest!`);
      // Update user coins
      if (onUserUpdate) {
        const meRes = await api.get('/api/auth/me');
        onUserUpdate(meRes.data.user);
      }
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join challenge');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="challenge-page">
      <div className="challenge-container">
        <div className="challenge-header">
          <h1>🌱 Join a Challenge</h1>
          <p>Stake virtual coins, join a group, and start your journey.</p>
        </div>

        <form className="challenge-form" onSubmit={handleJoin}>
          <div className="form-section">
            <label className="section-label">What are you quitting?</label>
            <div className="type-selector">
              <button
                type="button"
                className={`type-btn ${type === 'smoking' ? 'active' : ''}`}
                onClick={() => setType('smoking')}
              >
                <span className="type-icon">🚭</span>
                <span>Smoking</span>
              </button>
              <button
                type="button"
                className={`type-btn ${type === 'drinking' ? 'active' : ''}`}
                onClick={() => setType('drinking')}
              >
                <span className="type-icon">🍺</span>
                <span>Drinking</span>
              </button>
            </div>
          </div>

          <div className="form-section">
            <label className="section-label">Challenge Duration</label>
            <div className="duration-selector">
              {DURATIONS.map((d) => (
                <button
                  type="button"
                  key={d}
                  className={`duration-btn ${duration === d ? 'active' : ''}`}
                  onClick={() => setDuration(d)}
                >
                  <span className="duration-days">{d}</span>
                  <span className="duration-label">days</span>
                  <span className="duration-stake">{DURATION_STAKE_MAP[d]} 🪙</span>
                </button>
              ))}
            </div>
          </div>

          <div className="stake-summary">
            <div className="stake-info">
              <span className="stake-label">Virtual coins to stake:</span>
              <span className="stake-amount">{stake} <small>(virtual coins)</small></span>
            </div>
            <p className="stake-note">
              Stakes are redistributed to remaining participants if someone drops out.
              Complete the challenge to get your stake back plus bonus coins!
            </p>
          </div>

          {error && <p className="challenge-error">{error}</p>}
          {success && <p className="challenge-success">{success}</p>}

          <button type="submit" className="btn-join" disabled={loading}>
            {loading ? 'Joining...' : `Stake ${stake} virtual coins & Join`}
          </button>
        </form>

        <div className="challenge-info">
          <h3>How it works</h3>
          <ol>
            <li>Pick your challenge type and duration</li>
            <li>You'll be matched with up to 7 others in an anonymous group</li>
            <li>Check in daily to grow your tree and earn virtual coins</li>
            <li>If someone drops out, their staked coins are shared among those who stayed</li>
            <li>Complete the challenge to get your stake back + milestone bonus coins</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
