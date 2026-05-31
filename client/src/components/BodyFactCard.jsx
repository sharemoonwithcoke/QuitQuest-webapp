import React from 'react';
import { BODY_FACTS } from '../utils/constants';
import './BodyFactCard.css';

function getFactForStreak(streakDays) {
  const milestones = [30, 14, 7, 3, 1];
  for (const m of milestones) {
    if (streakDays >= m) return { day: m, fact: BODY_FACTS[m] };
  }
  return { day: 0, fact: 'Stay clean today — your body will thank you. The journey starts now!' };
}

export default function BodyFactCard({ streakDays }) {
  const { day, fact } = getFactForStreak(streakDays || 0);

  return (
    <div className="body-fact-card">
      <div className="fact-header">
        <span className="fact-icon">🫁</span>
        <span className="fact-title">
          {day > 0 ? `Day ${day}+ Body Recovery Fact` : 'Body Recovery'}
        </span>
      </div>
      <p className="fact-text">{fact}</p>
    </div>
  );
}
