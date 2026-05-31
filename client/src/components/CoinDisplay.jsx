import React from 'react';
import './CoinDisplay.css';

export default function CoinDisplay({ coins }) {
  return (
    <div className="coin-display">
      <span className="coin-icon">🪙</span>
      <span className="coin-amount">{coins != null ? coins.toLocaleString() : '—'}</span>
      <span className="coin-label">(virtual coins)</span>
    </div>
  );
}
