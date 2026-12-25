const test = require("node:test"), assert = require("node:assert/strict");
const BS = require("./bs.js");

test("dates that can be looked up", () => {
  for (const [bs, ad] of [
    [[2000, 1, 1], [1943, 4, 14]],
    [[2072, 1, 12], [2015, 4, 25]],      // the Gorkha earthquake
    [[2063, 1, 11], [2006, 4, 24]],      // Loktantra Diwas
    [[2072, 6, 3], [2015, 9, 20]],       // the constitution
    [[2081, 1, 1], [2024, 4, 13]],
    [[2083, 9, 10], [2026, 12, 25]],
  ]) {
    assert.deepEqual(BS.toAD(bs), ad);
    assert.deepEqual(BS.toBS(ad), bs);
  }
  assert.equal(BS.weekday([2015, 4, 25]), 6);      // the earthquake was on a Saturday
});

test("every day from 2000 to 2090 goes there and back", () => {
  let n = 0, before = Date.UTC(1943, 3, 13);
  for (let y = BS.FIRST; y <= BS.LAST; y++) BS.lengths(y).forEach((days, m) => {
    for (let d = 1; d <= days; d++) {
      const ad = BS.toAD([y, m + 1, d]), time = Date.UTC(ad[0], ad[1] - 1, ad[2]);
      assert.equal(time - before, 86400000);
      assert.deepEqual(BS.toBS(ad), [y, m + 1, d]);
      before = time;
      n++;
    }
  });
  assert.equal(n, 33238);
});

test("every year is 365 or 366 days, and starts between 13 and 15 April", () => {
  for (let y = BS.FIRST; y <= BS.LAST; y++) {
    assert.ok([365, 366].includes(BS.lengths(y).reduce((a, b) => a + b)));
    const [, m, d] = BS.toAD([y, 1, 1]);
    assert.ok(m === 4 && d >= 13 && d <= 15, `${y}: ${d}/${m}`);
  }
});

test("dates that don't exist", () => {
  assert.equal(BS.toAD([2083, 9, 31]), null);
  assert.equal(BS.toAD([2083, 13, 1]), null);
  assert.equal(BS.toAD([1999, 1, 1]), null);
  assert.equal(BS.toBS([2026, 2, 30]), null);
  assert.equal(BS.toBS([1943, 4, 13]), null);
  assert.equal(BS.toBS([2040, 1, 1]), null);
});

test("today is the day in Nepal", () => {
  assert.deepEqual(BS.today(new Date("2026-12-24T18:14:00Z")), [2083, 9, 9]);     // 23:59 in Kathmandu
  assert.deepEqual(BS.today(new Date("2026-12-24T18:15:00Z")), [2083, 9, 10]);    // midnight, because Nepal is 5:45 ahead
});

test("Nepali digits", () => assert.equal(BS.digits(2083), "२०८३"));
