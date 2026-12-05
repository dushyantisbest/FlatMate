export const factors = [
  { key: "sleep", label: "Sleep schedule", options: ["Early", "Flexible", "Late"], weight: 40 },
  { key: "clean", label: "Cleaning routine", options: ["Daily", "Alternate days", "Weekly"], weight: 35 },
  { key: "guests", label: "Guest frequency", options: ["Rarely", "Weekends", "Often"], weight: 25 }
];

// Fictional profiles for a single 3BHK. Budget is INR/month per person.
export const candidates = [
  ["Aditi", 8500, 35, 0, 0, 0], ["Kabir", 9000, 25, 2, 2, 2],
  ["Meera", 8000, 40, 0, 1, 0], ["Rohan", 8500, 30, 2, 1, 2],
  ["Sara", 7500, 20, 1, 0, 1], ["Dev", 6500, 45, 1, 2, 1]
].map(([name, budget, commute, sleep, clean, guests]) => ({ name, budget, commute, sleep, clean, guests }));

export function scorePair(a, b) {
  const reasons = factors.map(({ key, label, options, weight }) => ({
    label, weight, left: options[a[key]], right: options[b[key]],
    points: weight * (1 - Math.abs(a[key] - b[key]) / 2)
  }));
  return { names: [a.name, b.name], score: reasons.reduce((sum, r) => sum + r.points, 0), reasons };
}

export function bestGroup(person, rent, minutes, pool = candidates) {
  const fits = p => p.budget >= rent / 3 && p.commute >= minutes;
  if (!fits(person)) return null;
  const eligible = pool.filter(fits);
  let best = null;
  for (let i = 0; i < eligible.length; i++) {
    for (const b of eligible.slice(i + 1)) {
      const a = eligible[i];
      const pairs = [scorePair(person, a), scorePair(person, b), scorePair(a, b)];
      const scores = pairs.map(p => p.score);
      const score = Math.min(...scores);
      const total = scores.reduce((sum, n) => sum + n, 0);
      if (!best || score > best.score || (score === best.score && total > best.total)) {
        best = { names: [person.name, a.name, b.name], pairs, score, total };
      }
    }
  }
  return best;
}
