// Turns support end dates into a queue of what to upgrade next.
const DAY = 864e5;
export const daysTo = (date, today) => Math.round((Date.parse(date) - Date.parse(today)) / DAY);
export function tidy(result) {
  return result
    .map((p) => ({ id: p.name, label: p.label, kind: p.category, page: p.links?.html, releases: (p.releases || []).filter((r) => r.eolFrom || r.isEol !== null).map((r) => ({ v: r.name, label: r.label || r.name, from: r.releaseDate, end: r.eolFrom, over: r.isEol, long: r.isLts, paid: r.eoesFrom || null, now: r.isMaintained })) }))
    .filter((p) => p.releases.length);
}
export function state(r, today) {
  if (!r.end) return r.over ? 'over' : 'open';
  const d = daysTo(r.end, today);
  return d < 0 ? 'over' : d <= 180 ? 'soon' : 'fine';
}
// The upgrade to aim for: supported today and lasting the longest. Long term releases win when there are any.
export function target(p, version, today) {
  const at = p.releases.findIndex((r) => r.v === version), now = p.releases[at];
  const newer = p.releases.slice(0, at).filter((r) => state(r, today) !== 'over' && (!r.from || r.from <= today) && (!now?.end || !r.end || r.end > now.end));
  const long = newer.filter((r) => r.long);
  const pick = (long.length ? long : newer).sort((a, b) => (b.end || '9999').localeCompare(a.end || '9999') || p.releases.indexOf(b) - p.releases.indexOf(a));
  return pick[0] || null;
}
export function plan(products, stack, today) {
  return stack
    .map(({ id, v }) => {
      const p = products.find((x) => x.id === id), r = p?.releases.find((x) => x.v === v);
      return r ? { id, v, label: p.label, page: p.page, release: r, state: state(r, today), days: r.end ? daysTo(r.end, today) : null, to: target(p, v, today) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.days ?? 1e9) - (b.days ?? 1e9) || a.label.localeCompare(b.label));
}
export function span(days) {
  const n = Math.abs(days);
  if (n < 60) return `${n} ${n === 1 ? 'day' : 'days'}`;
  const m = Math.round(n / 30.44);
  if (m < 24) return `${m} months`;
  const y = Math.round((n / 365.25) * 10) / 10;
  return `${y} years`;
}
export function headline(list) {
  if (!list.length) return 'Add what you run.';
  const next = list.find((x) => x.days !== null && x.days >= 0), over = list.filter((x) => x.state === 'over').length;
  if (!next) return over ? `${over} of ${list.length} already get no fixes.` : 'Nothing here has an end date.';
  if (next.days === 0) return `${next.label} ${next.v} gets its last fixes today.`;
  return `${next.label} ${next.v} stops getting fixes in ${span(next.days)}.`;
}
// A calendar file, so the date lands where a team will see it.
export function calendar(list, stamp) {
  const d = (x) => x.replace(/-/g, ''), after = (x) => new Date(Date.parse(x) + DAY).toISOString().slice(0, 10);
  const events = list.filter((x) => x.release.end && x.days >= 0).flatMap((x) => ['BEGIN:VEVENT', `UID:${x.id}-${x.v}@expiry-date`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d(x.release.end)}`, `DTEND;VALUE=DATE:${d(after(x.release.end))}`, `SUMMARY:${x.label} ${x.v} stops getting security fixes`, `DESCRIPTION:${x.to ? `Upgrade to ${x.to.label} before this date. ` : ''}Source: ${x.page}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Support ends in 90 days', 'TRIGGER:-P90D', 'END:VALARM', 'END:VEVENT']);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Expiry Date//EN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
