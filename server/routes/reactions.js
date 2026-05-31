const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const VALID_EMOJIS = ['❤️', '💪', '🌟', '👏', '🎉'];

router.post('/', authMiddleware, (req, res) => {
  const { challenge_id, emoji } = req.body;
  if (!challenge_id || !emoji) {
    return res.status(400).json({ error: 'challenge_id and emoji required' });
  }
  if (!VALID_EMOJIS.includes(emoji)) {
    return res.status(400).json({ error: 'Invalid emoji' });
  }
  const challenge = db.prepare('SELECT id FROM challenges WHERE id = ?').get(challenge_id);
  if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

  db.prepare('INSERT INTO reactions (challenge_id, emoji) VALUES (?, ?)').run(challenge_id, emoji);
  return res.status(201).json({ message: 'Reaction sent' });
});

router.get('/:challenge_id', (req, res) => {
  const { challenge_id } = req.params;
  const rows = db.prepare(
    'SELECT emoji, COUNT(*) as count FROM reactions WHERE challenge_id = ? GROUP BY emoji'
  ).all(challenge_id);

  const counts = {};
  for (const emoji of VALID_EMOJIS) counts[emoji] = 0;
  for (const row of rows) counts[row.emoji] = row.count;

  return res.json({ counts });
});

module.exports = router;
