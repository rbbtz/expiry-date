# Expiry Date

**Which software you run is about to stop getting security fixes?**

[Open the live page](https://rbbtz.github.io/expiry-date/)

![Bars for six pieces of software crossing a line marked today, with PHP 8.2 ending in days](docs/screenshot.png)

## The problem

Software keeps running after its maker stops fixing it, so nothing on screen changes on the day it becomes a risk. The dates are public and sit on hundreds of separate pages.

PHP 8.2 gets its last security fixes on December 31, 2026. It is one of 490 products and 9,629 releases this page can check.

## Who it is for

**Primary user:** an engineering or operations lead planning the next two quarters.

**Job to be done:** put every end date on one line, so upgrades go in the plan before they become an emergency.

## What it does

| Feature | Why it is there |
|---|---|
| One bar for each version | What runs out first is at the top |
| The version to move to | Long term releases win when there are any |
| Calendar file | A reminder 90 days before each date |
| A link that holds your list | Share it without an account |
| The year ahead | Shows which months are heavy for everyone |

## How it works

[endoflife.date](https://endoflife.date) publishes support dates as open data. The page loads a saved copy at once and then reads the live one. A version turns coral when it has ended or has 180 days left. The suggested version is one that is out today and supported longest, with long term releases first.

## Design

Time runs left to right and today is a dark line through every bar. Whatever is short on the right is the problem.

The colors come from one set in _A Dictionary of Color Combinations_, which Sanzo Wada began in the 1930s. Every project of mine uses the same set. The typeface is Google Sans Flex, under the SIL Open Font License.

## What it cannot tell you

- Whether you pay for longer support, which some makers sell.
- How hard the upgrade is.
- What your cloud provider does. Some keep fixing versions on their own schedule.

## Run it

Plain JavaScript with nothing to install. Serve the folder and open it.

```
python3 -m http.server
npm test
node scripts/snapshot.mjs   # save today's dates
```

## Sources

endoflife.date, a public record kept by volunteers, under the MIT license.

MIT license. Data belongs to its publishers.
