"use strict";
let german = new URLSearchParams(location.search).get("lang") === "de";
const tr = (en, de) => (german ? de : en);
const $ = (id) => document.getElementById(id);
const { groups, first, hours, activity } = data;
const last = hours - 1,
  origin = Date.parse(first);
const opening = 2;
const firstDetection = groups[0].start;
const highlight = groups[opening].start;
$("scrub").max = last;
$("first-time").dataset.time = firstDetection;
$("highlight").dataset.time = highlight;
$("final-time").dataset.time = last;
const pad = (n) => String(n).padStart(2, "0");
const date = (t) =>
  new Date(t).toLocaleDateString(tr("en-GB", "de-DE"), { day: "numeric", month: "short", timeZone: "UTC" });
const hour = (i) => origin + i * 3600000;
const clock = (i) => date(hour(i)) + " · " + pad(new Date(hour(i)).getUTCHours()) + ":00 UTC";
const icon = (n) => '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
const units = {
  group: ["Gruppe", "Gruppen"],
  account: ["Konto", "Konten"],
  day: ["Tag", "Tage"],
  link: ["Link", "Links"],
  share: ["Beitrag", "Beiträge"],
  "distinct link": ["verschiedener Link", "verschiedene Links"],
  "qualifying pair": ["Kontenpaar", "Kontenpaare"],
};
const count = (n, unit) => n + " " + tr(unit + (n === 1 ? "" : "s"), units[unit][n === 1 ? 0 : 1]);
const unique = (items) => Array.from(new Set(items));
const letters = "ABCDEFGHIJKLMNOPQRST";
for (const g of groups) g.accounts = unique(g.events.map((e) => e.account_id));
const accounts = (g) => g.accounts;
const code = (g, id) => letters[accounts(g).indexOf(id)];
const openingGroup = groups[opening];
const examples = unique(openingGroup.events.map((e) => e.url_id)).map((id) =>
  openingGroup.events.filter((e) => e.url_id === id),
);
let example = 0,
  timers = [];
function strands(y, i, color) {
  let s = "";
  for (let n = 0; n < 22; n++) {
    const u = n / 21 - 0.5;
    const c1 = [-48, 100, -108, 98, 45][i],
      c2 = [152, -170, 156, -125, -148][i],
      c3 = [-100, 106, -93, 112, 64][i];
    const path =
      "M171 " +
      y +
      " C " +
      (248 + 45 * u) +
      " " +
      (y + c1 + u * 100) +
      " " +
      (310 - 30 * u) +
      " " +
      (171 + c2 + u * 166) +
      " 386 " +
      (171 + (i - 2) * -30 + u * 54) +
      " S " +
      (475 + u * 48) +
      " " +
      (171 + c3 + u * 100) +
      " 558 171";
    s +=
      '<path d="' +
      path +
      '" stroke="' +
      color +
      '" stroke-width="1.1" opacity="' +
      (0.58 + 0.2 * Math.cos(u * 6)) +
      '"/>';
  }
  return '<g fill="none" class="wire" id="wire' + i + '">' + s + "</g>";
}
function showExample(n) {
  stopSequence();
  example = (n + examples.length) % examples.length;
  const rows = examples[example],
    span = rows.at(-1).timestamp - rows[0].timestamp;
  $("headline").textContent = tr(
    ["Same second.", "One second.", "Two seconds.", "Three seconds.", "Four seconds.", "Five seconds."],
    ["Zeitgleich.", "Eine Sekunde.", "Zwei Sekunden.", "Drei Sekunden.", "Vier Sekunden.", "Fünf Sekunden."],
  )[span];
  const timing =
    span === 0
      ? tr("in the same second", "in derselben Sekunde")
      : tr(
          "within " +
            ["", "one second", "two seconds", "three seconds", "four seconds", "five seconds"][span],
          "innerhalb von " +
            ["", "einer Sekunde", "zwei Sekunden", "drei Sekunden", "vier Sekunden", "fünf Sekunden"][span],
        );
  $("intro").innerHTML = tr(
    "Five simulated accounts shared the same link " +
      timing +
      ". They shared <strong>50 different links</strong> across 25 days, always within five seconds of each other.",
    "Fünf simulierte Konten teilten denselben Link " +
      timing +
      ". An 25 Tagen teilten sie <strong>50 verschiedene Links</strong>, jeweils im Abstand von höchstens fünf Sekunden.",
  );
  const inks = ["#1265a0", "#00746c", "#b34425", "#755093", "#99610b"];
  let art = "",
    labels = "";
  accounts(openingGroup).forEach((a, i) => {
    const y = 35 + i * 68,
      c = inks[i],
      e = rows.find((e) => e.account_id === a);
    art += strands(y, i, c);
    labels +=
      '<g id="person' +
      i +
      '"><rect x="0" y="' +
      (y - 33) +
      '" width="146" height="66" fill="var(--paper)"/>' +
      '<text class="account" x="6" y="' +
      (y - 6) +
      '" style="fill:' +
      c +
      '">' +
      tr("Account ", "Konto ") +
      letters[i] +
      "</text>" +
      '<text class="stamp" x="6" y="' +
      (y + 19) +
      '">' +
      e.timestamp_utc.slice(11, 19) +
      "</text>" +
      '<circle cx="158" cy="' +
      y +
      '" r="20" fill="' +
      c +
      '"/><use href="#i-person" x="146" y="' +
      (y - 12) +
      '" width="24" height="24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/></g>';
  });
  $("weave").innerHTML =
    art +
    labels +
    '<circle cx="564" cy="171" r="44" fill="none" stroke="#98b1c5" stroke-dasharray="2 4"/><circle cx="564" cy="171" r="34" fill="var(--navy)"/><use href="#i-link" x="545" y="152" width="38" height="38" stroke="white" stroke-width="1.8" stroke-linecap="round" fill="none"/><text class="label-link" x="564" y="242" text-anchor="middle">' +
    tr("Same link", "Gleicher Link") +
    "</text>";
  $("weave").setAttribute(
    "aria-label",
    rows
      .map(
        (e) =>
          tr("Account ", "Konto ") +
          code(openingGroup, e.account_id) +
          tr(" shared the link at ", " teilte den Link um ") +
          e.timestamp_utc.slice(11, 19) +
          " UTC",
      )
      .join(". "),
  );
  $("example-date").textContent =
    date(rows[0].timestamp_utc) + " " + rows[0].timestamp_utc.slice(0, 4) + " · UTC";
  $("example-label").textContent = "Link " + (example + 1) + tr(" of ", " von ") + examples.length;
}
function stopSequence() {
  timers.forEach(clearTimeout);
  timers = [];
  $("sequence").innerHTML = icon("play") + tr("Play in real time", "In Echtzeit abspielen");
  $("weave")
    .querySelectorAll(".pending")
    .forEach((el) => el.classList.remove("pending"));
}
$("sequence").onclick = () => {
  if (timers.length) {
    stopSequence();
    return;
  }
  stopReplay();
  const rows = examples[example];
  $("sequence").innerHTML = icon("pause") + tr("Stop", "Stopp");
  for (const e of rows) {
    const i = accounts(openingGroup).indexOf(e.account_id),
      els = [$("person" + i), $("wire" + i)];
    els.forEach((el) => el.classList.add("pending"));
    timers.push(
      setTimeout(
        () => els.forEach((el) => el.classList.remove("pending")),
        350 + (e.timestamp - rows[0].timestamp) * 1000,
      ),
    );
  }
  timers.push(setTimeout(stopSequence, 1050 + (rows.at(-1).timestamp - rows[0].timestamp) * 1000));
};
$("next").onclick = () => showExample(example + 1);
$("prior").onclick = () => showExample(example - 1);

// The exported accumulation traces give the link count at every hour from detection onward.
let current = last,
  timer = null,
  width = 0;
const x = (i) => 28 + ((width - 56) * i) / last,
  y = (n) => 171 - (143 * n) / groups.length;
const openAt = (i) => groups.filter((g) => g.start <= i);
function stepPath(t) {
  let path = "M28 " + y(0);
  openAt(t).forEach((g, i) => (path += " H" + x(g.start) + " V" + y(i + 1)));
  return path + " H" + x(t);
}
function baseChart() {
  width = $("plot").clientWidth;
  $("steps").setAttribute("viewBox", "0 0 " + width + " 230");
  let grid = "";
  for (const k of [0, 5, 10, 15, 18]) {
    grid +=
      '<text x="0" y="' +
      (y(k) + 4) +
      '">' +
      k +
      '</text><path d="M28 ' +
      y(k) +
      "H" +
      (width - 28) +
      '" stroke="#d7e2ea" stroke-dasharray="3 4"/>';
  }
  for (const i of width < 520 ? [0, 239, 479, last] : [0, 119, 239, 359, 479, 599, last]) {
    grid += '<text x="' + x(i) + '" y="222" text-anchor="middle">' + date(hour(i)) + "</text>";
  }
  $("steps").innerHTML = grid + '<g id="progress"></g>';
  renderHour(current);
}
function storyAt(i, n) {
  if (!n)
    return tr(
      "No group meets the rule yet. A group needs at least three accounts and activity on two days.",
      "Noch erfüllt keine Gruppe die Kriterien. Dafür braucht es mindestens drei Konten und Aktivität an zwei Tagen.",
    );
  if (n === 1)
    return tr(
      "The first group qualifies on its second active day. Its five accounts have already shared six links together.",
      "Die erste Gruppe erfüllt die Kriterien am zweiten aktiven Tag. Ihre fünf Konten haben bereits sechs gemeinsame Links geteilt.",
    );
  if (n === 2)
    return tr(
      "Two hours later, a group twice the size qualifies with the same number of links.",
      "Zwei Stunden später erfüllt eine doppelt so große Gruppe mit ebenso vielen Links die Kriterien.",
    );
  if (n === 3)
    return tr(
      "The five accounts from the opening example now qualify. At two links per day, their fifth link comes on day three.",
      "Jetzt ist die Gruppe aus dem Einstieg zu sehen. Bei zwei Links pro Tag teilt sie den fünften Link am dritten Tag.",
    );
  if (n === 18)
    return tr(
      "All 18 simulated groups are visible. The final two appeared just three hours apart on 22 January.",
      "Alle 18 simulierten Gruppen sind sichtbar. Die letzten beiden kamen am 22. Januar im Abstand von nur drei Stunden hinzu.",
    );
  return tr(
    "Group " +
      pad(n) +
      " first met the rule on " +
      clock(groups[n - 1].start) +
      ". All earlier groups still qualify.",
    "Gruppe " +
      pad(n) +
      " erfüllt die Kriterien seit dem " +
      clock(groups[n - 1].start) +
      ". Alle bisherigen Gruppen bleiben sichtbar.",
  );
}
function renderHour(i) {
  current = Math.max(0, Math.min(last, i));
  i = current;
  const visible = openAt(i),
    n = visible.length;
  $("scrub").value = i;
  $("scrub").setAttribute("aria-valuetext", clock(i) + ", " + count(n, "group"));
  $("prev-hour").disabled = i === 0;
  $("next-hour").disabled = i === last;
  $("clock").textContent = clock(i);
  $("total").textContent = count(n, "group") + tr(" detected", " erkannt");
  $("readout").textContent = storyAt(i, n);
  const end = x(i),
    level = y(n),
    d = stepPath(i);
  let marks = "";
  visible.forEach((g, j) => {
    marks +=
      '<circle cx="' +
      x(g.start) +
      '" cy="' +
      y(j + 1) +
      '" r="4.5" stroke="#0b608d" fill="white" stroke-width="2.5"><title>' +
      tr("Group ", "Gruppe ") +
      (j + 1) +
      " · " +
      clock(g.start) +
      "</title></circle>";
  });
  if (width > 580 && i > firstDetection + 70)
    marks +=
      '<path d="M' +
      x(firstDetection) +
      " " +
      y(1) +
      'v-48h12" fill="none" stroke="#73899c"/><text class="tag" x="' +
      (x(firstDetection) + 18) +
      '" y="' +
      (y(1) - 44) +
      '">' +
      tr("First group", "Erste Gruppe") +
      "</text>";
  if (width > 700 && i >= 508)
    marks +=
      '<path d="M' +
      (x(505) - 6) +
      ' 30h-16" stroke="#73899c"/><text class="tag" text-anchor="end" x="' +
      (x(505) - 28) +
      '" y="34">' +
      tr("2 more in 3 hours", "2 weitere in 3 Stunden") +
      "</text>";
  $("progress").innerHTML =
    '<path d="' +
    d +
    ' V171 H28 Z" fill="#d9edf5"/><path d="' +
    d +
    '" stroke="#0b608d" fill="none" stroke-width="3"/>' +
    marks +
    '<path d="M' +
    end +
    " " +
    level +
    'V181" stroke="#b34425" stroke-dasharray="4 3" stroke-width="1.5"/><circle cx="' +
    end +
    '" cy="' +
    level +
    '" r="6" fill="#b34425" stroke="white" stroke-width="2"/>';
  $("steps").setAttribute(
    "aria-label",
    count(n, "group") +
      tr(" detected by ", " erkannt bis ") +
      clock(i) +
      tr(". Dots mark first detections.", ". Punkte markieren die erste Erkennung."),
  );
  if ($("visible").children.length !== n) {
    $("visible").replaceChildren(
      ...visible.map((g, j) => {
        const b = document.createElement("button");
        b.innerHTML = tr("Group ", "Gruppe ") + pad(j + 1) + "<span></span>";
        b.title = tr("Open full-period evidence for group ", "Alle Belege für Gruppe ") + (j + 1);
        b.onclick = () => {
          stopReplay();
          selectGroup(j);
          goToProfile();
        };
        return b;
      }),
    );
  }
  visible.forEach((g, j) => {
    const b = $("visible").children[j];
    b.lastChild.textContent = count(g.links[i - g.start], "link");
    b.classList.toggle("new", i === g.start);
  });
  $("replay-note").textContent = n
    ? tr(
        "Distinct links per group at this hour. Select a group for its full-period evidence.",
        "Verschiedene Links je Gruppe bis zu dieser Stunde. Wähle eine Gruppe für die Belege aus dem gesamten Zeitraum.",
      )
    : "";
  $("replay-note").style.marginTop = n ? "12px" : "0";
  if (!timer)
    $("play").innerHTML = icon("play") + (i === last ? tr("Replay", "Wiederholen") : tr("Play", "Abspielen"));
}
function stopReplay() {
  clearTimeout(timer);
  timer = null;
  $("play").innerHTML =
    icon("play") + (current === last ? tr("Replay", "Wiederholen") : tr("Play", "Abspielen"));
}
function play() {
  stopSequence();
  if (current === last) renderHour(0);
  $("play").innerHTML = icon("pause") + "Pause";
  function tick() {
    const next = groups.find((g) => g.start > current);
    const jump = Number($("speed").value);
    renderHour(Math.min(current + jump, next?.start ?? last));
    if (current === last) {
      stopReplay();
      return;
    }
    const pause =
      current === firstDetection || current === highlight ? 3000 : current === next?.start ? 850 : 0;
    timer = setTimeout(tick, 42 + pause / jump);
  }
  timer = setTimeout(tick, 300);
}
function seek(i) {
  stopReplay();
  renderHour(i);
}
$("start").onclick = () => {
  const controlsBottom = document.querySelector(".controls").getBoundingClientRect().bottom;
  const offset =
    controlsBottom - $("replay").getBoundingClientRect().top + document.querySelector("header").offsetHeight;
  $("start").href = offset > innerHeight - 65 ? "#hourly" : "#replay";
  seek(0);
  play();
};
$("play").onclick = () => (timer ? stopReplay() : play());
$("scrub").oninput = (e) => seek(e.target.valueAsNumber);
$("steps").onclick = (e) =>
  seek(Math.round(((e.clientX - $("steps").getBoundingClientRect().left - 28) * last) / (width - 56)));
$("prev-hour").onclick = () => seek(current - 1);
$("next-hour").onclick = () => seek(current + 1);
document.querySelectorAll("[data-time]").forEach((b) => (b.onclick = () => seek(Number(b.dataset.time))));

// The evidence explorer always describes the completed period.
let chosen = 0,
  objectURL,
  exampleFilter = null,
  dayFilter = null;
function describe(g) {
  const days = unique(g.events.map((e) => e.timestamp_utc.slice(0, 10))).length;
  const rate = g.links.at(-1) / days;
  return tr(
    "Each account shared " +
      rate +
      " links a day. All " +
      g.edges.length +
      " possible pairs met the timing rule. The first detection came after " +
      g.links[0] +
      " different links.",
    "Jedes Konto teilte täglich " +
      rate +
      " Links. Alle " +
      g.edges.length +
      " möglichen Paare erfüllten die Zeitregel. Bei der ersten Erkennung lagen " +
      g.links[0] +
      " verschiedene Links vor.",
  );
}

function buildList() {
  $("list")
    .querySelectorAll("button")
    .forEach((button) => button.remove());
  const maxLinks = Math.max(...groups.map((g) => g.links.at(-1)));
  groups.forEach((g, i) => {
    const b = document.createElement("button"),
      n = g.links.at(-1);
    b.innerHTML =
      "<span>" +
      tr("Group ", "Gruppe ") +
      pad(i + 1) +
      '</span><span class="bar"><i style="width:' +
      (n / maxLinks) * 76 +
      '%"></i><strong>' +
      n +
      "</strong></span>";
    b.setAttribute("aria-label", tr("Group ", "Gruppe ") + (i + 1) + ", " + count(n, "distinct link"));
    b.onclick = () => {
      selectGroup(i);
      if (matchMedia("(max-width:895px)").matches) goToProfile();
    };
    $("list").append(b);
  });
}
function goToProfile() {
  $("profile").focus({ preventScroll: true });
  $("profile").scrollIntoView({ block: "start" });
}
function drawNetwork(g) {
  const ids = accounts(g);
  const points = ids.map((a, i) => [
    120 + 78 * Math.sin((2 * Math.PI * i) / ids.length),
    102 - 78 * Math.cos((2 * Math.PI * i) / ids.length),
  ]);
  let graph = "";
  g.edges.forEach((edge, i) => {
    const a = ids.indexOf(edge.account_a),
      b = ids.indexOf(edge.account_b),
      path = "M" + points[a] + "L" + points[b];
    graph +=
      '<g class="edge" data-edge="' +
      i +
      '"><title>' +
      letters[a] +
      tr(" and ", " und ") +
      letters[b] +
      " · " +
      count(edge.distinct_objects, "link") +
      '</title><path d="' +
      path +
      '" stroke="transparent" stroke-width="14"/><path class="stroke" d="' +
      path +
      '" stroke="#107eb1" opacity="' +
      (ids.length > 10 ? 0.32 : 0.65) +
      '" stroke-width="' +
      Math.min(3, 1 + edge.distinct_objects / ids.length / 3) +
      '"/></g>';
  });
  points.forEach(
    ([x, y], i) =>
      (graph +=
        "<g><title>" +
        tr("Account ", "Konto ") +
        letters[i] +
        " · " +
        ids[i] +
        '</title><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        (ids.length > 15 ? 10 : 14) +
        '" fill="#1b365d"/><text text-anchor="middle" x="' +
        x +
        '" y="' +
        (y + 4) +
        '">' +
        letters[i] +
        "</text></g>"),
  );
  $("net").innerHTML = graph;
  $("net").setAttribute(
    "aria-label",
    count(ids.length, "account") +
      tr(" connected by ", " · ") +
      count(g.edges.length, "qualifying pair") +
      tr(
        ". Choose a pair in the menu to inspect it.",
        ". Wähle ein Paar im Menü für die zugehörigen Beiträge.",
      ),
  );
  $("net")
    .querySelectorAll(".edge")
    .forEach(
      (el) =>
        (el.onclick = () => {
          $("pairs").value = el.dataset.edge;
          resetSearch();
          $("evidence").open = true;
          filterRows();
          $("evidence").scrollIntoView({ block: "nearest" });
        }),
    );
}
const dayZero = Math.floor(origin / 86400000) * 86400000;
function drawDays(g) {
  const daily = activity.map(() => 0);
  for (const e of g.events) daily[Math.floor((e.timestamp * 1000 - dayZero) / 86400000)]++;
  const step = 348 / daily.length,
    peak = Math.max(...daily),
    scale = 116 / peak;
  let chart =
    '<text x="8" y="20">' + tr("Supporting shares per day", "Belegende Beiträge pro Tag") + "</text>";
  daily.forEach((n, j) => {
    const x = 9 + j * step;
    if (!n) return;
    const label = date(hour(j * 24)) + " · " + count(n, "share");
    chart +=
      '<g class="day" role="button" aria-label="' +
      tr("Filter to ", "Filtern nach ") +
      label +
      '" data-day="' +
      j +
      '" tabindex="0"><title>' +
      label +
      '</title><rect class="hit" x="' +
      (x - 2) +
      '" width="' +
      step +
      '" y="34" height="130" fill="transparent"/><rect x="' +
      x +
      '" width="' +
      (step - 4) +
      '" y="' +
      (162 - n * scale) +
      '" height="' +
      n * scale +
      '" fill="#0b7185"/></g>';
    if (j === daily.lastIndexOf(peak))
      chart += '<text x="' + (x + 5) + '" text-anchor="middle" y="40">' + n + "</text>";
  });
  const marker = 7 + (step * (hour(g.start) - dayZero)) / 86400000;
  chart +=
    '<path d="M7 163H355" stroke="#839bb1"/><path d="M' +
    marker +
    ' 31V166" stroke="#b34425" stroke-width="2" stroke-dasharray="4 3"/><text x="8" y="186">' +
    date(dayZero) +
    '</text><text x="175" text-anchor="middle" y="186">' +
    date(dayZero + Math.floor((daily.length - 1) / 2) * 86400000) +
    '</text><text x="354" text-anchor="end" y="186">' +
    date(dayZero + (daily.length - 1) * 86400000) +
    "</text>";
  $("days").innerHTML = chart;
  $("days")
    .querySelectorAll(".day")
    .forEach((el) => {
      el.onclick = () => {
        const j = Number(el.dataset.day);
        $("pairs").value = "";
        resetSearch();
        dayFilter = new Date(hour(j * 24)).toISOString().slice(0, 10);
        $("evidence").open = true;
        filterRows();
        $("evidence").scrollIntoView({ block: "nearest" });
      };
      el.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.onclick();
        }
      };
    });
  $("days").setAttribute(
    "aria-label",
    count(g.events.length, "share") +
      tr(" across ", " · ") +
      count(daily.filter(Boolean).length, "day") +
      tr(". Daily peak ", ". Tagesmaximum ") +
      peak +
      ".",
  );
  $("daily-caption").textContent =
    tr("The dashed line marks first detection on ", "Die gestrichelte Linie zeigt die erste Erkennung am ") +
    clock(g.start) +
    tr(". Select a bar to see that day’s shares.", ". Wähle einen Balken für die Beiträge des Tages.");
}
function selectGroup(i, keepFilters = false) {
  chosen = i;
  $("detect-time").onclick = () => seek(groups[i].start);
  const g = groups[i],
    platform = unique(g.events.map((e) => (e.platform === "twitter" ? "Twitter" : "Facebook")))
      .sort()
      .join(" + ");
  $("list")
    .querySelectorAll("button")
    .forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  const selection = $("list").querySelector("[aria-pressed=true]");
  const container = $("list");
  if (container.scrollHeight > container.clientHeight) {
    const top = selection.getBoundingClientRect().top - container.getBoundingClientRect().top;
    if (top < 0 || top + selection.offsetHeight > container.clientHeight)
      container.scrollTop += top - container.clientHeight / 2;
  }
  $("identity").textContent =
    tr("Group ", "Gruppe ") + pad(i + 1) + "  /  " + platform + "  /  " + count(g.events.length, "share");
  $("facts").textContent =
    accounts(g).length +
    tr(" accounts, ", " Konten, ") +
    g.links.at(-1) +
    tr(" links, ", " Links, ") +
    unique(g.events.map((e) => e.timestamp_utc.slice(0, 10))).length +
    tr(" active days", " aktive Tage");
  $("description").textContent = describe(g, i);
  $("finding").textContent = tr("Source finding ", "Ursprünglicher Befund ") + i + " · " + platform;
  drawNetwork(g);
  drawDays(g);
  $("pairs").replaceChildren(
    new Option(tr("All ", "Alle ") + g.edges.length + tr(" account pairs", " Kontenpaare"), ""),
    ...g.edges.map(
      (e, j) =>
        new Option(
          tr("Pair ", "Paar ") +
            code(g, e.account_a) +
            " + " +
            code(g, e.account_b) +
            " · " +
            count(e.distinct_objects, "link"),
          j,
        ),
    ),
  );
  if (!keepFilters) {
    resetSearch();
    filterRows();
  }
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = URL.createObjectURL(
    new Blob([JSON.stringify({ events: g.events, edges: g.edges }, null, 2)], { type: "application/json" }),
  );
  $("download").href = objectURL;
  $("download").download = "finding-" + i + ".json";
}
function resetSearch() {
  exampleFilter = null;
  dayFilter = null;
  $("search").value = "";
}
function filterRows() {
  const g = groups[chosen],
    pair = $("pairs").value,
    edge = g.edges[pair],
    q = $("search").value.trim().toLowerCase();
  const included = new Set(edge?.event_ids);
  $("net")
    .querySelectorAll(".edge")
    .forEach((el) => el.classList.toggle("selected", el.dataset.edge === pair));
  $("days")
    .querySelectorAll(".day")
    .forEach((el) => {
      const active = dayFilter === new Date(hour(Number(el.dataset.day) * 24)).toISOString().slice(0, 10);
      el.classList.toggle("on", active);
      el.setAttribute("aria-pressed", active);
    });
  const rows = [];
  for (const e of g.events) {
    if (edge && !included.has(e.event_id)) continue;
    if (dayFilter && !e.timestamp_utc.startsWith(dayFilter)) continue;
    if (exampleFilter !== null && exampleFilter !== e.url_id) continue;
    const values = [
      e.timestamp_utc.slice(0, 19).replace("T", " "),
      code(g, e.account_id) + " · " + e.account_id,
      e.url_id,
      e.post_id,
      e.event_id,
    ];
    if (q && !values.some((v) => String(v).toLowerCase().includes(q))) continue;
    const tr = document.createElement("tr");
    values.forEach((v) => (tr.insertCell().textContent = v));
    rows.push(tr);
  }
  $("rows").replaceChildren(...rows);
  $("rows").parentElement.parentElement.scrollTop = 0;
  let text = rows.length + tr(" of ", " von ") + g.events.length + tr(" shares", " Beiträgen");
  if (edge)
    text +=
      " · " +
      edge.account_a +
      tr(" and ", " und ") +
      edge.account_b +
      tr(" · Median gap ", " · Medianer Abstand ") +
      edge.median_time_diff_s.toLocaleString(tr("en-GB", "de-DE")) +
      " s";
  if (dayFilter) text += " · " + dayFilter + " UTC";
  if (exampleFilter !== null)
    text += tr(" · Opening example, link ID ", " · Einstiegsbeispiel, Link-ID ") + exampleFilter;
  if (!rows.length)
    text += tr(
      " · No matches. Try another ID or show all shares.",
      " · Keine Treffer. Versuche eine andere ID oder zeige alle Beiträge an.",
    );
  $("status").textContent = text;
}
$("pairs").onchange = () => {
  resetSearch();
  filterRows();
};
$("search").oninput = () => {
  exampleFilter = null;
  dayFilter = null;
  filterRows();
};
$("clear").onclick = () => {
  $("pairs").value = "";
  resetSearch();
  filterRows();
};
$("example-evidence").onclick = () => {
  selectGroup(opening);
  exampleFilter = examples[example][0].url_id;
  $("evidence").open = true;
  filterRows();
};
const nav = [...document.querySelectorAll("nav > a")];
function markSection() {
  const a =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      ? nav.at(-1)
      : nav.filter((link) => document.querySelector(link.hash).getBoundingClientRect().top <= 112).at(-1) ||
        nav[0];
  nav.forEach((link) =>
    link === a ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"),
  );
}
addEventListener("scroll", markSection, { passive: true });
markSection();

const titleEn = document.title;
const languages = document.querySelectorAll(".language a");
const labels = document.querySelectorAll("[data-label-de]");
labels.forEach((el) => (el.dataset.labelEn = el.getAttribute("aria-label")));
function setLanguage(de) {
  const pair = $("pairs").value;
  german = de;
  document.documentElement.lang = tr("en", "de");
  document.title = tr(titleEn, document.querySelector("title").dataset.de);
  languages.forEach((a) => {
    if (a.lang === document.documentElement.lang) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  labels.forEach((el) => el.setAttribute("aria-label", tr(el.dataset.labelEn, el.dataset.labelDe)));
  $("search").placeholder = tr("Find an ID or date", "ID oder Datum suchen");
  stopReplay();
  showExample(example);
  $("visible").replaceChildren();
  baseChart();
  buildList();
  selectGroup(chosen, true);
  $("pairs").value = pair;
  filterRows();
  markSection();
}
languages.forEach(
  (a) =>
    (a.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setLanguage(a.lang === "de");
      if (location.protocol !== "file:") history.replaceState(null, "", a.search + location.hash);
    }),
);
setLanguage(german);
new ResizeObserver(baseChart).observe($("plot"));
