const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

function getHonourTitle(completions, hasNinety, consecutiveCompletions) {
  if (hasNinety) return 'QuitQuest Master';
  if (completions >= 5) return 'Legend';
  if (consecutiveCompletions >= 2) return 'Streak';
  if (completions >= 1) return 'Trailblazer';
  return null;
}

router.get('/profile', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const user = db.prepare('SELECT id, username, display_name, coins, created_at FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const badges = db.prepare('SELECT badge_type, earned_at FROM badges WHERE user_id = ? ORDER BY earned_at ASC').all(userId);
  const completions = db.prepare("SELECT COUNT(*) as cnt FROM participants WHERE user_id = ? AND status = 'completed'").get(userId).cnt;
  const hasNinety = db.prepare(`
    SELECT p.id FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'completed' AND c.duration_days = 90
  `).get(userId);

  // Simplified consecutive: count completed sorted by date
  const completedChallenges = db.prepare(`
    SELECT p.joined_at FROM participants p WHERE p.user_id = ? AND p.status = 'completed' ORDER BY p.joined_at ASC
  `).all(userId);
  const consecutiveCompletions = completedChallenges.length >= 2 ? 2 : completedChallenges.length;

  const title = getHonourTitle(completions, !!hasNinety, consecutiveCompletions);

  return res.json({ user, badges, title, totalCompletions: completions });
});

router.put('/settings', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const { daily_spend_yuan } = req.body;
  if (daily_spend_yuan == null || isNaN(Number(daily_spend_yuan))) {
    return res.status(400).json({ error: 'daily_spend_yuan required' });
  }

  const existing = db.prepare('SELECT user_id FROM user_settings WHERE user_id = ?').get(userId);
  if (existing) {
    db.prepare('UPDATE user_settings SET daily_spend_yuan = ? WHERE user_id = ?').run(Number(daily_spend_yuan), userId);
  } else {
    db.prepare('INSERT INTO user_settings (user_id, daily_spend_yuan) VALUES (?, ?)').run(userId, Number(daily_spend_yuan));
  }

  return res.json({ message: 'Settings updated', daily_spend_yuan: Number(daily_spend_yuan) });
});

router.get('/savings', authMiddleware, (req, res) => {
  const userId = req.user.id;

  const settings = db.prepare('SELECT daily_spend_yuan FROM user_settings WHERE user_id = ?').get(userId);
  const dailySpend = settings ? settings.daily_spend_yuan : 30;

  const participant = db.prepare(`
    SELECT p.streak_days FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'active' AND c.status = 'active'
    ORDER BY p.joined_at DESC LIMIT 1
  `).get(userId);

  const streakDays = participant ? participant.streak_days : 0;
  const yuanSaved = streakDays * dailySpend;
  // 11 minutes per cigarette, ~20 cigarettes per (daily_spend/30) packs
  const cigarettesAvoided = streakDays * (dailySpend / 30) * 20;
  const minutesLifeRecovered = cigarettesAvoided * 11;
  const hoursLifeRecovered = minutesLifeRecovered / 60;

  return res.json({
    yuan_saved: yuanSaved,
    hours_life_recovered: hoursLifeRecovered,
    days_streak: streakDays,
    daily_spend_yuan: dailySpend
  });
});

module.exports = router;
