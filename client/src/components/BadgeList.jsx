import React from 'react';
import { BADGE_LABELS } from '../utils/constants';
import './BadgeList.css';

const BADGE_ICONS = {
  '1_day': '🥉',
  '3_days': '🥈',
  '7_days': '🥇',
  '14_days': '🏅',
  '30_days': '🎖️',
  '60_days': '🏆',
  '90_days': '👑',
};

export default function BadgeList({ badges }) {
  if (!badges || badges.length === 0) {
    return (
      <div className="badge-list badge-empty">
        <p>No badges yet. Start checking in to earn your first badge!</p>
      </div>
    );
  }

  return (
    <div className="badge-list">
      {badges.map((badge, idx) => (
        <div className="badge-chip" key={idx}>
          <span className="badge-icon">{BADGE_ICONS[badge.badge_type] || '🏅'}</span>
          <span className="badge-name">{BADGE_LABELS[badge.badge_type] || badge.badge_type}</span>
        </div>
      ))}
    </div>
  );
}
