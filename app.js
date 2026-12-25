const BS = window.BS, $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const DAYS = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const AD = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const today = BS.today(), same = (a, b) => a.join() === b.join();
let [year, month] = today, picked = today;

const longAD = ad => `${DAYS_EN[BS.weekday(ad)]}, ${ad[2]} ${AD[ad[1] - 1]} ${ad[0]}`;
const longBS = ([y, m, d]) => `${d} ${BS.MONTHS[m - 1]} ${y}`;
const nepali = ([y, m, d]) => `${BS.digits(d)} ${BS.MONTHS_NP[m - 1]} ${BS.digits(y)}`;

function draw() {
  const lengths = BS.lengths(year), days = lengths[month - 1], first = BS.toAD([year, month, 1]), last = BS.toAD([year, month, days]);
  $("month").textContent = `${BS.MONTHS_NP[month - 1]} ${BS.digits(year)}`;
  $("english").textContent = `${BS.MONTHS[month - 1]} ${year}, ` + (first[0] === last[0] ? `${AD[first[1] - 1]} and ${AD[last[1] - 1]} ${last[0]}` : `${AD[first[1] - 1]} ${first[0]} and ${AD[last[1] - 1]} ${last[0]}`);
  $("prev").disabled = year === BS.FIRST && month === 1;
  $("next").disabled = year === BS.LAST && month === 12;
  $("home").hidden = year === today[0] && month === today[1];

  const rows = [], skip = BS.weekday(first);
  for (let cell = 0; cell < skip + days; cell++) {
    if (cell % 7 === 0) rows.push(el("tr"));
    const d = cell - skip + 1, box = el("td");
    if (d > 0) {
      const date = [year, month, d], ad = BS.toAD(date);
      const b = el("button", { type: "button", className: [same(date, today) && "now", same(date, picked) && "picked"].filter(Boolean).join(" ") },
        el("b", { textContent: BS.digits(d) }), el("small", { textContent: ad[2] === 1 || d === 1 ? `${ad[2]} ${AD[ad[1] - 1].slice(0, 3)}` : ad[2] }));
      b.setAttribute("aria-label", `${longBS(date)}, ${longAD(ad)}`);
      b.addEventListener("click", () => pick(date));
      box.append(b);
    }
    rows.at(-1).append(box);
  }
  while (rows.at(-1).children.length < 7) rows.at(-1).append(el("td"));
  $("days").replaceChildren(el("thead", {}, el("tr", {}, ...DAYS.map(d => el("th", { textContent: d, scope: "col" })))), el("tbody", {}, ...rows));

  $("lh").textContent = `Days in each month of ${year}`;
  $("year").replaceChildren(...lengths.map((n, i) => {
    const b = el("button", { type: "button", textContent: n, className: i + 1 === month ? "on" : "" });
    b.style.height = 34 + (n - 29) * 22 + "%";
    b.title = BS.MONTHS[i];
    b.setAttribute("aria-label", `${BS.MONTHS[i]}, ${n} days`);
    b.addEventListener("click", () => { month = i + 1; draw(); $("year").children[i].focus(); });
    return b;
  }));
}

function pick(date) {
  picked = date;
  [year, month] = date;
  draw();
  fill();
  $("days").querySelector(".picked").focus({ preventScroll: true });
}

function move(by) {
  const n = year * 12 + month - 1 + by;
  if (n < BS.FIRST * 12 || n >= (BS.LAST + 1) * 12) return;
  year = Math.floor(n / 12);
  month = n % 12 + 1;
  draw();
}

// ---------- converter ----------

const bs = $("bs"), ad = $("ad"), iso = d => `${d[0]}-${String(d[1]).padStart(2, "0")}-${String(d[2]).padStart(2, "0")}`;
BS.MONTHS.forEach((m, i) => bs.elements.m.append(el("option", { value: i + 1, textContent: m })));

function fromBS() {
  const date = ["y", "m", "d"].map(n => +bs.elements[n].value), out = BS.toAD(date), months = BS.lengths(date[0]);
  bs.querySelector("output").textContent = out ? longAD(out) : !months ? "The year has to be from 2000 to 2090." : `${BS.MONTHS[date[1] - 1]} ${date[0]} has ${months[date[1] - 1]} days.`;
  return out && date;
}
function fromAD() {
  const date = BS.toBS(ad.elements.date.value.split("-").map(Number));
  ad.querySelector("output").textContent = date ? `${longBS(date)}, ${nepali(date)}` : "Pick a date from April 1943 to April 2034.";
  return date;
}
function fill() {
  ["y", "m", "d"].forEach((n, i) => bs.elements[n].value = picked[i]);
  ad.elements.date.value = iso(BS.toAD(picked));
  fromBS();
  fromAD();
}
const show = date => { if (date) { picked = date; [year, month] = date; draw(); } };
bs.addEventListener("input", () => show(fromBS()));
ad.addEventListener("input", () => show(fromAD()));
for (const f of [bs, ad]) f.addEventListener("submit", e => e.preventDefault());

$("prev").addEventListener("click", () => move(-1));
$("next").addEventListener("click", () => move(1));
$("home").addEventListener("click", () => pick(today));
addEventListener("keydown", e => {
  if (e.target.matches("input, select") || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
});

$("today").textContent = `Today is ${nepali(today)}`;
draw();
fill();
