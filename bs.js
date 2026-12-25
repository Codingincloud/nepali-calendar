// Bikram Sambat (BS) dates to ordinary (AD) dates and back. Nothing in here touches the page.
(function (root) {
  // There is no formula for how long a BS month is, so it has to be looked up.
  // One group for each year from 2000 to 2090, one digit for each month: 0 is 29 days, 1 is 30, 2 is 31, 3 is 32.
  const TABLE = `
    132321110102 223222101011 223321101011 232321110012 132321110102
    223222101011 223321101011 232321110012 222322011002 223222101011
    223321101011 232321110012 222322011011 223222101011 223321101011
    232321110012 222322011011 223222101011 232321101011 232321110102
    222322101011 223222101011 232321110011 232321110102 222322101011
    223222101011 232321110012 132321110102 223222101011 223231101011
    232321110012 132321110102 223222101011 223321101011 232321110012
    132322011002 223222101011 223321101011 232321110012 222322011011
    223222101011 223321101011 232321110012 222322011011 223222101011
    232321101011 232321110012 222322101011 223222101011 232321110011
    232321110102 222322101011 223222101011 232321110011 232321110102
    223222101011 223231101011 232321110012 132321110102 223222101011
    223321101011 232321110012 132322010102 223222101011 223321101011
    232321110012 222322011002 223222101011 223321101011 232321110012
    222322011011 223222101011 232321101011 232321110012 222322101011
    223222101011 232321110011 232321110102 222322101011 223222101011
    232321110011 232321110102 223222101011 223222101011 223221110111
    232312110111 132321110111 223222110111 123312110111 132321110111
    132321110111`.trim().split(/\s+/).map(row => [...row].map(d => 29 + +d));

  const FIRST = 2000, LAST = FIRST + TABLE.length - 1, DAY = 86400000;
  const START = Date.UTC(1943, 3, 14) / DAY;            // 1 Baisakh 2000 was 14 April 1943
  const YEARS = [START];                                // the day number on which each year starts
  for (const months of TABLE) YEARS.push(YEARS.at(-1) + months.reduce((a, b) => a + b));

  const MONTHS = ["Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
  const MONTHS_NP = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
  const digits = n => String(n).replace(/\d/g, d => "०१२३४५६७८९"[d]);

  const lengths = year => TABLE[year - FIRST] || null;

  // Dates go in and out as [year, month, day], with months from 1 to 12.
  function toAD([y, m, d]) {
    const months = lengths(y);
    if (!months || !(d >= 1 && d <= months[m - 1])) return null;
    const date = new Date((YEARS[y - FIRST] + months.slice(0, m - 1).reduce((a, b) => a + b, 0) + d - 1) * DAY);
    return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
  }

  function toBS([y, m, d]) {
    const time = Date.UTC(y, m - 1, d), check = new Date(time);
    if (check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;      // 30 February
    const n = time / DAY;
    if (n < START || n >= YEARS.at(-1)) return null;
    const i = YEARS.findLastIndex(start => start <= n);
    let left = n - YEARS[i], month = 0;
    while (left >= TABLE[i][month]) left -= TABLE[i][month++];
    return [FIRST + i, month + 1, left + 1];
  }

  const weekday = ad => new Date(Date.UTC(ad[0], ad[1] - 1, ad[2])).getUTCDay();     // 0 is Sunday

  // Today in Nepal, wherever the reader is.
  function today(now = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en", { timeZone: "Asia/Kathmandu", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(now).map(x => [x.type, +x.value]));
    return toBS([p.year, p.month, p.day]);
  }

  const api = { FIRST, LAST, MONTHS, MONTHS_NP, digits, lengths, toAD, toBS, weekday, today };
  if (typeof module !== "undefined") module.exports = api; else root.BS = api;
})(this);
