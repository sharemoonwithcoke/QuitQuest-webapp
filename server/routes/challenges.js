const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const STAKE_MAP = { 7: 50, 14: 100, 30: 200, 60: 350, 90: 500 };
const MILESTONE_COINS = { 1: 10, 3: 20, 7: 50, 14: 75, 30: 100, 60: 200, 90: 500 };
const MILESTONE_BADGES = { 1: '1_day', 3: '3_days', 7: '7_days', 14: '14_days', 30: '30_days', 60: '60_days', 90: '90_days' };

function getTreeStage(streakDays) {
  if (streakDays >= 14) return 4;
  if (streakDays >= 7) return 3;
  if (streakDays >= 3) return 2;
  if (streakDays >= 1) return 1;
  return 0;
}

// POST /api/challenges/join
router.post('/join', authMiddleware, (req, res) => {
  const { type, duration_days } = req.body;
  const userId = req.user.id;

  if (!['smoking', 'drinking'].includes(type)) {
    return res.status(400).json({ error: 'Invalid type' });
  }
  const validDurations = [7, 14, 30, 60, 90];
  if (!validDurations.includes(Number(duration_days))) {
    return res.status(400).json({ error: 'Invalid duration' });
  }

  const stake = STAKE_MAP[Number(duration_days)];
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (user.coins < stake) {
    return res.status(400).json({ error: 'Insufficient coins' });
  }

  // Check if user already has an active challenge
  const existing = db.prepare(`
    SELECT p.* FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'active' AND c.status = 'active'
  `).get(userId);
  if (existing) {
    return res.status(400).json({ error: 'You already have an active challenge' });
  }

  // Find a group to join
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const availableChallenge = db.prepare(`
    SELECT c.id, COUNT(p.id) as member_count
    FROM challenges c
    LEFT JOIN participants p ON c.id = p.challenge_id AND p.status != 'dropped'
    WHERE c.type = ? AND c.duration_days = ? AND c.status = 'active' AND c.created_at >= ?
    GROUP BY c.id
    HAVING member_count < 8
    ORDER BY c.created_at ASC
    LIMIT 1
  `).get(type, Number(duration_days), twoHoursAgo);

  let challengeId;
  if (availableChallenge) {
    challengeId = availableChallenge.id;
  } else {
    const newChallenge = db.prepare(
      'INSERT INTO challenges (type, duration_days, stake_coins) VALUES (?, ?, ?)'
    ).run(type, Number(duration_days), stake);
    challengeId = newChallenge.lastInsertRowid;
  }

  // Stake coins and join
  db.prepare('UPDATE users SET coins = coins - ? WHERE id = ?').run(stake, userId);
  db.prepare(
    'INSERT INTO participants (challenge_id, user_id) VALUES (?, ?)'
  ).run(challengeId, userId);

  const challenge = db.prepare('SELECT * FROM challenges WHERE id = ?').get(challengeId);
  const participant = db.prepare(
    'SELECT * FROM participants WHERE challenge_id = ? AND user_id = ?'
  ).get(challengeId, userId);
  const memberCount = db.prepare(
    "SELECT COUNT(*) as cnt FROM participants WHERE challenge_id = ? AND status != 'dropped'"
  ).get(challengeId).cnt;

  return res.status(201).json({ challenge, participant, memberCount });
});

// GET /api/challenges/mine
router.get('/mine', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const participant = db.prepare(`
    SELECT p.*, c.type, c.duration_days, c.stake_coins, c.status as challenge_status, c.created_at as challenge_created
    FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'active' AND c.status = 'active'
    ORDER BY p.joined_at DESC
    LIMIT 1
  `).get(userId);

  if (!participant) return res.json({ participant: null });

  const memberCount = db.prepare(
    "SELECT COUNT(*) as cnt FROM participants WHERE challenge_id = ? AND status != 'dropped'"
  ).get(participant.challenge_id).cnt;

  return res.json({ participant, memberCount });
});

// POST /api/challenges/checkin
router.post('/checkin', authMiddleware, (req, res) => {
  const userId = req.user.id;

  const participant = db.prepare(`
    SELECT p.* FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'active' AND c.status = 'active'
    ORDER BY p.joined_at DESC LIMIT 1
  `).get(userId);

  if (!participant) return res.status(404).json({ error: 'No active challenge found' });

  // Check if already checked in today
  const today = new Date().toISOString().slice(0, 10);
  if (participant.last_checkin && participant.last_checkin.slice(0, 10) === today) {
    return res.status(400).json({ error: 'Already checked in today' });
  }

  const newStreak = participant.streak_days + 1;
  const newStage = getTreeStage(newStreak);
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE participants SET streak_days = ?, last_checkin = ?, tree_stage = ? WHERE id = ?'
  ).run(newStreak, now, newStage, participant.id);

  db.prepare('INSERT INTO checkins (participant_id) VALUES (?)').run(participant.id);

  // Award milestone coins/badges
  let coinsAwarded = 0;
  const milestones = [1, 3, 7, 14, 30, 60, 90];
  for (const milestone of milestones) {
    if (newStreak === milestone) {
      coinsAwarded = MILESTONE_COINS[milestone];
      db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(coinsAwarded, userId);
      // Award badge if not already earned
      const badgeType = MILESTONE_BADGES[milestone];
      const existingBadge = db.prepare(
        'SELECT id FROM badges WHERE user_id = ? AND badge_type = ?'
      ).get(userId, badgeType);
      if (!existingBadge) {
        db.prepare('INSERT INTO badges (user_id, badge_type) VALUES (?, ?)').run(userId, badgeType);
      }
      break;
    }
  }

  // Check if challenge is completed
  const challenge = db.prepare('SELECT * FROM challenges WHERE id = ?').get(participant.challenge_id);
  if (newStreak >= challenge.duration_days) {
    db.prepare("UPDATE participants SET status = 'completed' WHERE id = ?").run(participant.id);
    // Check if all active participants are done
    const activeCount = db.prepare(
      "SELECT COUNT(*) as cnt FROM participants WHERE challenge_id = ? AND status = 'active'"
    ).get(participant.challenge_id).cnt;
    if (activeCount === 0) {
      db.prepare("UPDATE challenges SET status = 'completed' WHERE id = ?").run(participant.challenge_id);
    }
    // Return stake
    db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(challenge.stake_coins, userId);
  }

  const updatedParticipant = db.prepare('SELECT * FROM participants WHERE id = ?').get(participant.id);
  const updatedUser = db.prepare('SELECT id, username, display_name, coins FROM users WHERE id = ?').get(userId);

  return res.json({ participant: updatedParticipant, coinsAwarded, user: updatedUser });
});

// POST /api/challenges/dropout
router.post('/dropout', authMiddleware, (req, res) => {
  const userId = req.user.id;

  const participant = db.prepare(`
    SELECT p.* FROM participants p
    JOIN challenges c ON p.challenge_id = c.id
    WHERE p.user_id = ? AND p.status = 'active' AND c.status = 'active'
    ORDER BY p.joined_at DESC LIMIT 1
  `).get(userId);

  if (!participant) return res.status(404).json({ error: 'No active challenge found' });

  const challenge = db.prepare('SELECT * FROM challenges WHERE id = ?').get(participant.challenge_id);

  db.prepare("UPDATE participants SET status = 'dropped' WHERE id = ?").run(participant.id);

  // Redistribute staked coins to remaining active participants
  const remaining = db.prepare(
    "SELECT * FROM participants WHERE challenge_id = ? AND status = 'active'"
  ).all(participant.challenge_id);

  if (remaining.length > 0) {
    const perPerson = Math.floor(challenge.stake_coins / remaining.length);
    for (const p of remaining) {
      db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(perPerson, p.user_id);
    }
  }

  return res.json({ message: 'Dropped out. Coins redistributed to remaining participants.' });
});

// GET /api/challenges/:id/group
router.get('/:id/group', authMiddleware, (req, res) => {
  const challengeId = req.params.id;
  const challenge = db.prepare('SELECT * FROM challenges WHERE id = ?').get(challengeId);
  if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

  const participants = db.prepare(
    "SELECT streak_days, tree_stage, status FROM participants WHERE challenge_id = ? AND status != 'dropped'"
  ).all(challengeId);

  const combinedStreak = participants.reduce((sum, p) => sum + p.streak_days, 0);
  const memberCount = participants.length;

  return res.json({
    challengeId,
    type: challenge.type,
    duration_days: challenge.duration_days,
    memberCount,
    combinedStreak,
    members: participants.map((p, i) => ({
      label: `Member ${i + 1}`,
      streak_days: p.streak_days,
      tree_stage: p.tree_stage,
      status: p.status
    }))
  });
});

module.exports = router;
