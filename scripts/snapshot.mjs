// Saves every product's support dates, so the page works offline and shows its date.
import { writeFileSync } from 'node:fs';
import { tidy } from '../src/core.js';
const { result } = await (await fetch('https://endoflife.date/api/v1/products/full')).json();
const products = tidy(result), read = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
writeFileSync(new URL('../data/dates.json', import.meta.url), JSON.stringify({ read, products }));
console.log(products.length, 'products', products.reduce((a, p) => a + p.releases.length, 0), 'releases');
