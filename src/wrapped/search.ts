/** Forgiving name search: part of a name, small spelling slips, any order, capitals and accents ignored. */
export const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function lev(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** 0 = no match; higher = better. `names` are the name and the other names they go by. */
export function matchScore(query: string, names: string[]) {
  const q = norm(query);
  if (!q) return 0;
  const full = names.map(norm);
  if (full.includes(q)) return 100;
  if (full.some((n) => n.startsWith(q))) return 80;
  if (full.some((n) => n.includes(q))) return 60;
  const words = [...new Set(full.flatMap((n) => n.split(" ")))];
  let total = 0;
  for (const t of q.split(" ")) {
    let best = 0;
    for (const w of words) {
      if (w === t) best = Math.max(best, 10);
      else if (w.startsWith(t)) best = Math.max(best, 8);
      else if (t.length >= 3 && w.includes(t)) best = Math.max(best, 5);
      else {
        const slips = t.length >= 6 ? 2 : t.length >= 4 ? 1 : 0;
        const d = lev(t, w);
        if (d <= slips) best = Math.max(best, 4 - d);
      }
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}
