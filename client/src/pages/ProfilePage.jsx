import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import BadgeList from '../components/BadgeList';
import CoinDisplay from '../components/CoinDisplay';
import './ProfilePage.css';

const TITLE_ICONS = {
  'QuitQuest Master': '👑',
  'Legend': '🌟',
  'Streak': '🔥',
  'Trailblazer': '🚀',
};

export default function ProfilePage({ user, onUserUpdate }) {
  const [profile, setProfile] = useState(null);
  const [dailySpend, setDailySpend] = useState(30);
  const [spendInput, setSpendInput] = useState('30');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const [profileRes, savingsRes] = await Promise.all([
        api.get('/api/user/profile'),
        api.get('/api/user/savings'),
      ]);
      setProfile(profileRes.data);
      const ds = savingsRes.data.daily_spend_yuan;
      setDailySpend(ds);
      setSpendInput(String(ds));
    } catch {}
    finally { setLoading(false); }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      await api.put('/api/user/settings', { daily_spend_yuan: Number(spendInput) });
      setDailySpend(Number(spendInput));
      setSaveMsg('Settings saved!');
    } catch (err) {
      setSaveMsg(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="profile-loading"><div className="spinner"></div><p>Loading profile...</p></div>;
  }

  const { user: profileUser, badges, title, totalCompletions } = profile || {};

  return (
    <div className="profile-page">
      <div className="profile-grid">
        {/* Header card */}
        <div className="card profile-header-card">
          <div className="profile-avatar">
            {(profileUser?.display_name || profileUser?.username || '?')[0].toUpperCase()}
          </div>
          <div className="profile-info">
            <h2 className="profile-name">{profileUser?.display_name || profileUser?.username}</h2>
            <p className="profile-handle">@{profileUser?.username}</p>
            {title && (
              <div className="profile-title">
                <span className="title-icon">{TITLE_ICONS[title] || '🏅'}</span>
                <span className="title-name">{title}</span>
              </div>
            )}
            <p className="profile-completions">{totalCompletions || 0} challenge{totalCompletions !== 1 ? 's' : ''} completed</p>
          </div>
          <div className="profile-coins">
            <CoinDisplay coins={profileUser?.coins ?? user?.coins} />
          </div>
        </div>

        {/* Badges */}
        <div className="card badges-card">
          <h3 className="card-title">🏅 Earned Badges</h3>
          <BadgeList badges={badges} />
        </div>

        {/* Settings */}
        <div className="card settings-card">
          <h3 className="card-title">⚙️ Settings</h3>
          <p className="settings-desc">
            Set your estimated daily spend on cigarettes/drinks (in yuan). This is used to calculate money saved.
          </p>
          <form className="settings-form" onSubmit={handleSaveSettings}>
            <div className="form-group">
              <label htmlFor="daily-spend">Daily spend (¥)</label>
              <input
                id="daily-spend"
                type="number"
                min="0"
                step="0.5"
                value={spendInput}
                onChange={e => setSpendInput(e.target.value)}
              />
            </div>
            {saveMsg && (
              <p className={`save-msg ${saveMsg.includes('saved') ? 'success' : 'error'}`}>
                {saveMsg}
              </p>
            )}
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>

        {/* Coin note */}
        <div className="card coins-note-card">
          <h3 className="card-title">🪙 About Virtual Coins</h3>
          <p className="coins-note">
            Virtual coins in QuitQuest have no real monetary value. They exist purely as a gamification
            and motivation tool. You start with 500 virtual coins. Earn more by checking in daily,
            reaching milestones, and staying when others drop out. Coins cannot be exchanged for money
            or real goods.
          </p>
        </div>
      </div>
    </div>
  );
}
