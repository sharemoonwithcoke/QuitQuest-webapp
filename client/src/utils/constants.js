export const BODY_FACTS = {
  1: "Your blood pressure and heart rate begin to drop within 20 minutes. Carbon monoxide levels in your blood normalize within hours. (Source: WHO)",
  3: "Nicotine is fully cleared from your body. Breathing becomes easier as bronchial tubes begin to relax. (Source: WHO)",
  7: "Your senses of taste and smell are noticeably sharper. Nerve endings start to regenerate. (Source: WHO)",
  14: "Lung function improves by approximately 10%. Circulation continues to improve throughout your body. (Source: WHO)",
  30: "Your risk of heart attack begins to fall. Coughing and shortness of breath decrease significantly. (Source: WHO)",
};

export const DURATION_STAKE_MAP = {
  7: 50,
  14: 100,
  30: 200,
  60: 350,
  90: 500,
};

export const TREE_STAGE_NAMES = {
  0: 'Seed',
  1: 'Sprout',
  2: 'Sapling',
  3: 'Young Tree',
  4: 'Full Tree',
};

export const BADGE_LABELS = {
  '1_day': '1 Day Clean',
  '3_days': '3 Days Clean',
  '7_days': '1 Week Clean',
  '14_days': '2 Weeks Clean',
  '30_days': '1 Month Clean',
  '60_days': '2 Months Clean',
  '90_days': '3 Months Clean',
};

export const MILESTONE_SCHEDULE = [
  { day: 1, coins: 10 },
  { day: 3, coins: 20 },
  { day: 7, coins: 50 },
  { day: 14, coins: 75 },
  { day: 30, coins: 100 },
  { day: 60, coins: 200 },
  { day: 90, coins: 500 },
];
