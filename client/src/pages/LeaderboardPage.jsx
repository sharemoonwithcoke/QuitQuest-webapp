import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './LeaderboardPage.css';

const TITLE_COLORS = {
  'QuitQuest Master': '#7c4dff',
  'Legend': '#f57f17',
  'Streak': '#00897b',
  'Trailblazer': '#1565c0',
};

function getHonourTitle(user) {
  // The server leaderboard doesn't compute titles, do it client side
  if (user.total_completions >= 1 && user.streak_days >= 90) return 'QuitQuest Master';
  if (user.total_completions >= 5) return 'Legend';
  if (user.total_completions >= 2) return 'Streak';
  if (user.total_completions >= 1) return 'Trailblazer';
  return null;
}

const RANK_ICONS = { 1: '🥇', 2: '🥈', 3: '🥉' };

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/leaderboard')
      .then(res => setLeaderboard(res.data.leaderboard || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="lb-loading"><div className="spinner"></div><p>Loading leaderboard...</p></div>;
  }

  return (
    <div className="leaderboard-page">
      <div className="lb-header">
        <h1>🏆 Leaderboard</h1>
        <p>Top 20 QuitQuesters ranked by virtual coins</p>
      </div>

      {leaderboard.length === 0 ? (
        <p className="lb-empty">No users yet. Be the first to register!</p>
      ) : (
        <div className="lb-table-wrap">
          <table className="lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>User</th>
                <th>Virtual Coins</th>
                <th>Streak</th>
                <th>Completed</th>
                <th>Total Days Clean</th>
                <th>Title</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((u, idx) => {
                const rank = idx + 1;
                const title = getHonourTitle(u);
                return (
                  <tr key={u.id} className={rank <= 3 ? `top-${rank}` : ''}>
                    <td className="rank-cell">
                      {RANK_ICONS[rank] || <span className="rank-num">{rank}</span>}
                    </td>
                    <td className="user-cell">
                      <span className="user-display">{u.display_name || u.username}</span>
                      <span className="user-handle">@{u.username}</span>
                    </td>
                    <td className="coins-cell">
                      {u.coins.toLocaleString()}
                      <small className="virtual-label"> (virtual)</small>
                    </td>
                    <td className="streak-cell">{u.streak_days || 0} days</td>
                    <td className="completions-cell">{u.total_completions || 0}</td>
                    <td className="clean-cell">{u.total_days_clean || 0}</td>
                    <td className="title-cell">
                      {title ? (
                        <span
                          className="title-badge"
                          style={{ background: TITLE_COLORS[title] || '#666' }}
                        >
                          {title}
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
