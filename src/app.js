import { calendar, headline, plan, span, tidy } from './core.js';
import { $, copy, day, el, getJson, num } from './kit.js';

const SAMPLE = [['php', '8.2'], ['nodejs', '22'], ['python', '3.11'], ['postgresql', '15'], ['kubernetes', '1.35'], ['ubuntu', '24.04']].map(([id, v]) => ({ id, v }));
const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
let products = [], stack = SAMPLE;
const YEAR = Number(today.slice(0, 4)), from = Date.parse(`${YEAR - 4}-01-01`), to = Date.parse(`${YEAR + 6}-01-01`);
const at = (d) => ((Date.parse(d) - from) / (to - from)) * 100;
const cap = (n) => Math.max(0, Math.min(100, n));

function draw() {
  const l = plan(products, stack, today);
  $('headline').textContent = headline(l);
  const wide = matchMedia('(min-width: 861px)').matches;
  $('lanes').replaceChildren(
    ...l.map((x) => {
      const a = cap(x.release.from ? at(x.release.from) : 0), b = x.release.end ? cap(at(x.release.end)) : 100, inside = b - a > (wide ? 26 : 56);
      const left = x.days === null ? 'No end date set' : x.days < 0 ? `Ended ${span(x.days)} ago` : x.days === 0 ? 'Ends today' : `${span(x.days)} left`;
      return el('article', { class: `lane ${x.state}` },
        el('h2', { text: `${x.label} ${x.v}` }),
        el('div', { class: 'track' }, el('div', { class: 'pill', style: `left:${a}%;width:${Math.max(3, b - a)}%`, text: inside ? left : '' }), inside ? null : el('span', { class: 'out', style: b < 62 ? `left:max(${b}%, calc(${a}% + 46px))` : `right:${100 - a}%;padding:0 12px 0 0`, text: left }), el('i', { class: 'now', style: `left:${at(today)}%` })),
        el('button', { class: 'x', type: 'button', 'aria-label': `Remove ${x.label} ${x.v}`, text: '\u00d7', onclick: () => { stack = stack.filter((s) => s.id !== x.id || s.v !== x.v); keep(); draw(); } }),
        el('p', { class: 'to' }, x.release.end ? `${x.days < 0 ? 'Ended' : 'Ends'} ${day(x.release.end)}. ` : '', x.to ? `Go to ${x.to.label}${x.to.end ? `, good until ${day(x.to.end)}` : ''}. ` : x.state === 'over' ? 'No newer release is supported. ' : '', x.page ? el('a', { href: x.page, text: 'Source' }) : ''));
    }),
    l.length ? el('div', { class: 'lane axis', 'aria-hidden': 'true' }, el('div', { class: 'track' }, el('span', { style: `left:${at(today)}%`, text: 'Today' }))) : null,
  );
}
const keep = () => history.replaceState(null, '', stack === SAMPLE ? location.pathname : `#${stack.map((s) => `${s.id}@${s.v}`).join(',')}`);
const chosen = () => products.find((p) => p.label.toLowerCase() === $('product').value.trim().toLowerCase() || p.id === $('product').value.trim().toLowerCase());
$('product').addEventListener('input', () => {
  const p = chosen();
  $('version').disabled = $('addit').disabled = !p;
  $('version').replaceChildren(...(p ? p.releases.map((r) => el('option', { value: r.v, text: r.label })) : [el('option', { text: 'Pick software first' })]));
});
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = chosen(), v = $('version').value;
  if (!p) return;
  if (stack.some((s) => s.id === p.id && s.v === v)) { $('say').textContent = `${p.label} ${v} is already here.`; return; }
  stack = [...stack, { id: p.id, v }];
  $('say').textContent = `Added ${p.label} ${v}.`;
  $('product').value = '';
  $('product').dispatchEvent(new Event('input'));
  $('product').focus();
  keep();
  draw();
});
$('reset').addEventListener('click', () => { stack = SAMPLE; keep(); draw(); $('say').textContent = ''; });
$('link').addEventListener('click', (e) => copy(`${location.origin}${location.pathname}#${stack.map((s) => `${s.id}@${s.v}`).join(',')}`, e.target));
$('cal').addEventListener('click', () => {
  const file = calendar(plan(products, stack, today), new Date().toISOString().replace(/[-:]|\.\d+/g, ''));
  const a = el('a', { href: URL.createObjectURL(new Blob([file], { type: 'text/calendar' })), download: 'support-dates.ics' });
  a.click();
  $('say').textContent = 'Saved a calendar file with a reminder 90 days before each date.';
});
function year() {
  const y = YEAR + (now.getMonth() > 8 ? 1 : 0), count = Array(12).fill(0);
  for (const p of products) for (const r of p.releases) if (r.end?.startsWith(String(y))) count[Number(r.end.slice(5, 7)) - 1]++;
  const all = count.reduce((a, b) => a + b, 0), top = Math.max(...count), m = new Date(Date.UTC(y, count.indexOf(top))).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
  $('yearhead').textContent = `${num(all)} software versions run out in ${y}`;
  $('yearsay').textContent = `That counts all ${num(products.length)} products on record. The busiest month is ${m}, with ${top}. New dates are added all the time, so later months will grow.`;
  $('bars').replaceChildren(...count.map((c, i) => el('div', { class: c === top ? 'most' : null }, el('span', { text: c }), el('i', { style: `height:${(c / top) * 82}%` }), el('span', { text: 'JFMAMJJASOND'[i] }))));
  $('bars').setAttribute('aria-label', `Versions ending each month of ${y}: ${count.join(', ')}.`);
}
function load(list, read, live) {
  products = list;
  $('names').replaceChildren(...products.map((p) => el('option', { value: p.label })));
  $('read').textContent = live ? 'Read just now.' : `Read on ${day(read)}.`;
  const wanted = decodeURIComponent(location.hash.slice(1)).split(',').map((x) => x.split('@')).filter(([id, v]) => products.find((p) => p.id === id)?.releases.some((r) => r.v === v)).map(([id, v]) => ({ id, v }));
  if (wanted.length) stack = wanted;
  draw();
  year();
}
const saved = await getJson('data/dates.json');
load(saved.products, saved.read, false);
getJson('https://endoflife.date/api/v1/products/full').then((r) => { const p = tidy(r.result); if (p.length > 100 && !$('product').value) load(p, null, true); }).catch(() => {});
let w = innerWidth;
addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
