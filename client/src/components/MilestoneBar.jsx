import React from 'react';
import { MILESTONE_SCHEDULE } from '../utils/constants';
import './MilestoneBar.css';

export default function MilestoneBar({ streakDays, durationDays }) {
  const current = streakDays || 0;

  // Find next milestone within the challenge duration
  const relevantMilestones = MILESTONE_SCHEDULE.filter(m => m.day <= (durationDays || 90));
  const nextMilestone = relevantMilestones.find(m => m.day > current);
  const lastMilestone = relevantMilestones.filter(m => m.day <= current).pop();

  if (!nextMilestone) {
    return (
      <div className="milestone-bar">
        <div className="milestone-header">
          <span className="milestone-label">All milestones reached! 🎉</span>
        </div>
        <div className="milestone-progress-track">
          <div className="milestone-progress-fill" style={{ width: '100%' }} />
        </div>
      </div>
    );
  }

  const start = lastMilestone ? lastMilestone.day : 0;
  const progressInSegment = current - start;
  const segmentLength = nextMilestone.day - start;
  const percentage = Math.min(100, Math.round((progressInSegment / segmentLength) * 100));

  return (
    <div className="milestone-bar">
      <div className="milestone-header">
        <span className="milestone-label">
          Next milestone: <strong>Day {nextMilestone.day}</strong>
        </span>
        <span className="milestone-reward">+{nextMilestone.coins} 🪙 (virtual coins)</span>
      </div>
      <div className="milestone-progress-track">
        <div className="milestone-progress-fill" style={{ width: `${percentage}%` }} />
      </div>
      <div className="milestone-subtext">
        {progressInSegment} / {segmentLength} days in this segment
      </div>
    </div>
  );
}
