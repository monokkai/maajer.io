// Reads the public GitHub contribution calendar (the green squares on a profile).
// GitHub has no unauthenticated API for it, so the build fetches the calendar
// fragment that github.com/<user> itself loads, and parses dates, levels and counts.

/**
 * @typedef {{ date: string, level: 0 | 1 | 2 | 3 | 4, count: number }} ContributionDay
 * @typedef {{ days: ContributionDay[], total: number }} Contributions
 */

/** @param {string} html @returns {Contributions} */
export function parseContributions(html) {
  const counts = new Map();
  for (const m of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*([^<]*)/g
  )) {
    const text = m[2].trim();
    const n = /^no contributions/i.test(text)
      ? 0
      : Number.parseInt(text.replace(/,/g, ""), 10);
    counts.set(m[1], Number.isFinite(n) ? n : 0);
  }

  /** @type {ContributionDay[]} */
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const level = /\bdata-level="([0-4])"/.exec(tag)?.[1];
    if (!date || level === undefined) continue;
    const id = /\bid="(contribution-day-component-[\d-]+)"/.exec(tag)?.[1];
    days.push({
      date,
      level: /** @type {0|1|2|3|4} */ (Number(level)),
      count: (id && counts.get(id)) || 0,
    });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return { days, total: days.reduce((sum, d) => sum + d.count, 0) };
}

/** @param {string} user @returns {Promise<Contributions | null>} null when GitHub can't be reached */
export async function fetchContributions(user) {
  try {
    const res = await fetch(
      `https://github.com/users/${encodeURIComponent(user)}/contributions`,
      {
        headers: { Accept: "text/html" },
      }
    );
    if (!res.ok) return null;
    const data = parseContributions(await res.text());
    return data.days.length > 0 ? data : null;
  } catch {
    return null;
  }
}
