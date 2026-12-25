import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { calendar, daysTo, headline, plan, span, state, target } from '../src/core.js';
const today = '2026-12-24';
const P = [{ id: 'x', label: 'X', page: 'p', releases: [{ v: '4', label: '4', from: '2027-02-01', end: '2030-01-01' }, { v: '3', label: '3', from: '2026-01-01', end: '2027-03-01' }, { v: '2', label: '2 (LTS)', from: '2025-01-01', end: '2029-01-01', long: true }, { v: '1', label: '1', from: '2023-01-01', end: '2026-12-31' }] }];

test('counts days across a year', () => { assert.equal(daysTo('2026-12-31', today), 7); assert.equal(daysTo('2027-01-01', '2026-12-31'), 1); });
test('sorts releases into over, soon, fine and open', () => assert.deepEqual([{ end: '2026-12-23' }, { end: today }, { end: '2027-06-22' }, { end: '2027-06-23' }, { end: null, over: false }, { end: null, over: true }].map((r) => state(r, today)), ['over', 'soon', 'soon', 'fine', 'open', 'over']));
test('aims for the long term release and never one that is not out yet', () => { assert.equal(target(P[0], '1', today).v, '2'); assert.equal(target(P[0], '4', today), null); });
test('puts the nearest date first', () => {
  const l = plan(P, [{ id: 'x', v: '3' }, { id: 'x', v: '1' }, { id: 'gone', v: '1' }], today);
  assert.deepEqual(l.map((x) => x.v), ['1', '3']);
  assert.equal(headline(l), 'X 1 stops getting fixes in 7 days.');
});
test('says time in plain words', () => assert.deepEqual([1, 59, 61, 700, 900].map(span), ['1 day', '59 days', '2 months', '23 months', '2.5 years']));
test('writes a calendar other apps can read', () => {
  const c = calendar(plan(P, [{ id: 'x', v: '1' }], today), '20261224T000000Z');
  assert.match(c, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.equal((c.match(/BEGIN:/g) || []).length, (c.match(/END:/g) || []).length);
});
test('the saved dates hold the sample stack', () => {
  const { products } = JSON.parse(readFileSync(new URL('../data/dates.json', import.meta.url)));
  for (const [id, v] of [['php', '8.2'], ['nodejs', '22'], ['python', '3.11'], ['postgresql', '15'], ['kubernetes', '1.35'], ['ubuntu', '24.04']]) assert.ok(products.find((p) => p.id === id)?.releases.some((r) => r.v === v && r.end), `${id} ${v}`);
});
