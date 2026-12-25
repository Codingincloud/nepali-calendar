# Nepali calendar

A Bikram Sambat calendar for the years 2000 to 2090 with the English dates next to it, and a converter both ways.

**Open it: https://codingincloud.github.io/nepali-calendar/**

![The month of Poush 2083, with 10 Poush marked as today](docs/screenshot.jpg)

## Run it

Download the folder and open `index.html`. There is nothing to install or build.

`bs.js` also works by itself:

```js
const BS = require("./bs.js");
BS.toBS([2026, 12, 25]);   // [2083, 9, 10]
BS.toAD([2072, 1, 12]);    // [2015, 4, 25]
```

## Where the month lengths come from

A Nepali month has 29 to 32 days, and it changes from year to year. No simple formula gives the answer, so every
converter has a table inside.

I compared the tables of three published packages: [nepali-datetime](https://pypi.org/project/nepali-datetime/),
[nepali-date-converter](https://www.npmjs.com/package/nepali-date-converter) and
[bikram-sambat](https://www.npmjs.com/package/bikram-sambat). For 2000 to 2090 they agree on everything except one day
in two of the years:

| Year | Two of them say | The other says |
|---|---|---|
| 2062 | Baisakh 30, Jestha 32 | Baisakh 31, Jestha 31 |
| 2087 | Mangsir 30, Poush 29 | Mangsir 29, Poush 30 |

This page uses what two of the three say. If you have a printed calendar from 2062, please open an issue and tell me which is right.

Years that haven't come yet can still change, because the official calendar is decided shortly before each year.

## Tests

```bash
node --test
```

They convert all 33,238 days there and back, and check some dates that are easy to look up, such as 12 Baisakh 2072,
the day of the Gorkha earthquake.

It has no festivals or tithi. The Nepali letters are in Mukta, under the Open Font License (see `fonts/`).
