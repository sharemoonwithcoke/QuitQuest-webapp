const express = require('express');
const db = require('../db/database');

const router = express.Router();

router.get('/', (req, res) => {
  const users = db.prepare(`
    SELECT
      u.id,
      u.display_name,
      u.username,
      u.coins,
      COALESCE(MAX(p.streak_days), 0) as streak_days,
      COUNT(CASE WHEN p.status = 'completed' THEN 1 END) as total_completions,
      COALESCE(SUM(p.streak_days), 0) as total_days_clean
    FROM users u
    LEFT JOIN participants p ON u.id = p.user_id
    GROUP BY u.id
    ORDER BY u.coins DESC
    LIMIT 20
  `).all();

  return res.json({ leaderboard: users });
});

module.exports = router;
