export function formatCoins(coins) {
  return `${coins.toLocaleString()} (virtual coins)`;
}

export function formatYuan(amount) {
  return `¥${amount.toFixed(2)}`;
}

export function formatHoursToLifespan(hours) {
  if (hours < 1) {
    return `${Math.round(hours * 60)} minutes of life expectancy recovered (est.)`;
  }
  return `${hours.toFixed(1)} hours of life expectancy recovered (est.)`;
}

export function getHonourTitle(completions, hasNinety, consecutiveCompletions) {
  if (hasNinety) return 'QuitQuest Master';
  if (completions >= 5) return 'Legend';
  if (consecutiveCompletions >= 2) return 'Streak';
  if (completions >= 1) return 'Trailblazer';
  return null;
}
