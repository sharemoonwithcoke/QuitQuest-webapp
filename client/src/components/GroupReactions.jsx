import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import './GroupReactions.css';

const EMOJIS = ['❤️', '💪', '🌟', '👏', '🎉'];

export default function GroupReactions({ challengeId }) {
  const [counts, setCounts] = useState({});
  const [sending, setSending] = useState(false);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (challengeId) {
      fetchCounts();
    }
  }, [challengeId]);

  async function fetchCounts() {
    try {
      const res = await api.get(`/api/reactions/${challengeId}`);
      setCounts(res.data.counts || {});
    } catch {
      // silent
    }
  }

  async function sendReaction(emoji) {
    if (sending) return;
    setSending(true);
    try {
      await api.post('/api/reactions', { challenge_id: challengeId, emoji });
      setFlash(emoji);
      setTimeout(() => setFlash(null), 1000);
      fetchCounts();
    } catch {
      // silent
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="group-reactions">
      <h4 className="reactions-title">Send Anonymous Encouragement</h4>
      <div className="reaction-buttons">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            className={`reaction-btn ${flash === emoji ? 'flash' : ''}`}
            onClick={() => sendReaction(emoji)}
            disabled={sending}
            title={`Send ${emoji}`}
          >
            <span className="reaction-emoji">{emoji}</span>
            <span className="reaction-count">{counts[emoji] || 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
