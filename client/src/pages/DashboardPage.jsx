import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import TreeVisual from '../components/TreeVisual';
import CoinDisplay from '../components/CoinDisplay';
import BodyFactCard from '../components/BodyFactCard';
import MilestoneBar from '../components/MilestoneBar';
import GroupReactions from '../components/GroupReactions';
import { formatYuan, formatHoursToLifespan } from '../utils/helpers';
import './DashboardPage.css';

export default function DashboardPage({ user, onUserUpdate }) {
  const [participant, setParticipant] = useState(null);
  const [memberCount, setMemberCount] = useState(0);
  const [groupInfo, setGroupInfo] = useState(null);
  const [savings, setSavings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkinMsg, setCheckinMsg] = useState('');
  const [alreadyCheckedIn, setAlreadyCheckedIn] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [mineRes, savingsRes] = await Promise.all([
        api.get('/api/challenges/mine'),
        api.get('/api/user/savings'),
      ]);

      const p = mineRes.data.participant;
      setParticipant(p);
      setMemberCount(mineRes.data.memberCount || 0);
      setSavings(savingsRes.data);

      if (p) {
        // Check if already checked in today
        const today = new Date().toISOString().slice(0, 10);
        if (p.last_checkin && p.last_checkin.slice(0, 10) === today) {
          setAlreadyCheckedIn(true);
        }

        // Load group info
        try {
          const groupRes = await api.get(`/api/challenges/${p.challenge_id}/group`);
          setGroupInfo(groupRes.data);
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckin() {
    setCheckingIn(true);
    setCheckinMsg('');
    try {
      const res = await api.post('/api/challenges/checkin');
      setParticipant(res.data.participant);
      setAlreadyCheckedIn(true);
      const coins = res.data.coinsAwarded;
      if (coins > 0) {
        setCheckinMsg(`✅ Checked in! +${coins} virtual coins earned!`);
      } else {
        setCheckinMsg('✅ Checked in successfully! Keep going!');
      }
      if (onUserUpdate) onUserUpdate(res.data.user);
      // Reload savings
      const savingsRes = await api.get('/api/user/savings');
      setSavings(savingsRes.data);
    } catch (err) {
      setCheckinMsg(err.response?.data?.error || 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  }

  function isWilted() {
    if (!participant?.last_checkin) return false;
    const lastCheckin = new Date(participant.last_checkin);
    const now = new Date();
    const hoursSince = (now - lastCheckin) / (1000 * 60 * 60);
    return hoursSince > 24 && hoursSince < 48;
  }

  if (loading) {
    return <div className="dashboard-loading"><div className="spinner"></div><p>Loading your quest...</p></div>;
  }

  if (!participant) {
    return (
      <div className="dashboard-empty">
        <div className="empty-hero">
          <span className="empty-emoji">🌱</span>
          <h2>Start Your Quest</h2>
          <p>You haven't joined a challenge yet. Join a group challenge to begin your journey to a healthier life.</p>
          <Link to="/challenge" className="btn-cta">Join a Challenge</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-grid">
        {/* Tree + Streak */}
        <div className="card tree-card">
          <TreeVisual stage={participant.tree_stage} wilted={isWilted()} />
          <div className="streak-info">
            <span className="streak-number">{participant.streak_days}</span>
            <span className="streak-label">days clean</span>
          </div>
          <div className="challenge-meta">
            <span className="challenge-type">{participant.type === 'smoking' ? '🚭 No Smoking' : '🍺 No Drinking'}</span>
            <span className="challenge-duration">{participant.duration_days}-day challenge</span>
          </div>
        </div>

        {/* Coins + Checkin */}
        <div className="card checkin-card">
          <CoinDisplay coins={user?.coins} />
          <div className="checkin-section">
            <button
              className="btn-checkin"
              onClick={handleCheckin}
              disabled={checkingIn || alreadyCheckedIn}
            >
              {alreadyCheckedIn ? '✅ Checked In Today' : checkingIn ? 'Checking In...' : 'Daily Check-In'}
            </button>
            {checkinMsg && (
              <p className={`checkin-msg ${checkinMsg.startsWith('✅') ? 'success' : 'error'}`}>
                {checkinMsg}
              </p>
            )}
          </div>
          <MilestoneBar streakDays={participant.streak_days} durationDays={participant.duration_days} />
        </div>

        {/* Savings */}
        {savings && (
          <div className="card savings-card">
            <h3 className="card-title">💰 Your Savings</h3>
            <div className="savings-grid">
              <div className="savings-item">
                <span className="savings-value">{formatYuan(savings.yuan_saved)}</span>
                <span className="savings-label">estimated money saved</span>
              </div>
              <div className="savings-item">
                <span className="savings-value">{savings.hours_life_recovered.toFixed(1)}h</span>
                <span className="savings-label">{formatHoursToLifespan(savings.hours_life_recovered)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Body Fact */}
        <div className="card fact-card">
          <BodyFactCard streakDays={participant.streak_days} />
        </div>

        {/* Group Info */}
        {groupInfo && (
          <div className="card group-card">
            <h3 className="card-title">👥 Your Group</h3>
            <div className="group-stats">
              <div className="group-stat">
                <span className="group-stat-val">{groupInfo.memberCount}</span>
                <span className="group-stat-label">members</span>
              </div>
              <div className="group-stat">
                <span className="group-stat-val">{groupInfo.combinedStreak}</span>
                <span className="group-stat-label">combined days clean</span>
              </div>
            </div>
            <div className="group-members">
              {groupInfo.members.map((m, i) => (
                <div key={i} className="group-member">
                  <span className="member-label">{m.label}</span>
                  <span className="member-streak">{m.streak_days} days</span>
                  <span className={`member-status status-${m.status}`}>{m.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reactions */}
        {participant && (
          <div className="card reactions-card">
            <GroupReactions challengeId={participant.challenge_id} />
          </div>
        )}
      </div>
    </div>
  );
}
