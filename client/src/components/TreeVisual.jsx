import React from 'react';
import { TREE_STAGE_NAMES } from '../utils/constants';
import './TreeVisual.css';

const TREE_ART = {
  0: { emoji: '🌱', art: '  🌱  ', label: 'Seed' },
  1: { emoji: '🌿', art: '  🌿  ', label: 'Sprout' },
  2: {
    emoji: '🌳',
    art: ' 🌳 ',
    label: 'Sapling',
  },
  3: {
    emoji: '🌳',
    art: '🌳🌳',
    label: 'Young Tree',
  },
  4: {
    emoji: '🌲',
    art: '🌲🌲🌲',
    label: 'Full Tree',
  },
};

export default function TreeVisual({ stage = 0, wilted = false }) {
  const tree = TREE_ART[stage] || TREE_ART[0];

  return (
    <div className={`tree-visual ${wilted ? 'wilted' : ''}`}>
      <div className="tree-art">
        {wilted ? (
          <div className="tree-wilted">
            <span className="tree-big-emoji">💧🌱</span>
            <p className="tree-warning">Your tree needs water! Check in today.</p>
          </div>
        ) : (
          <div className="tree-display">
            <span className="tree-big-emoji">{
              stage === 0 ? '🌱' :
              stage === 1 ? '🌿' :
              stage === 2 ? '🌳' :
              stage === 3 ? '🌳🌳' :
              '🌲🌲🌲'
            }</span>
          </div>
        )}
      </div>
      <div className="tree-label">
        <span className="tree-stage-name">{TREE_STAGE_NAMES[stage] || 'Seed'}</span>
        {wilted && <span className="tree-wilt-note"> — needs care</span>}
      </div>
    </div>
  );
}
