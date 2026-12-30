"use strict";
const { games, events, members, links } = window.DATA;
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const tint = (node, game) => { if (games[game]) node.style.setProperty("--c", games[game].color); return node; };
const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const label = (e) => `${games[e.game].name}: ${e.title}${e.expected ? " (expected)" : ""}`;
const nice = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const list = events.map((e) => ({ ...e, when: parseDate(e.date) })).sort((a, b) => a.when - b.when);

// Cards lean toward the mouse pointer.
function tilt(node) {
  if (calm) return node;
  node.onpointermove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    node.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  };
  node.onpointerleave = () => { node.style.transform = ""; };
  return node;
}

// Toggle buttons: items are [value, text, gameKey].
function chips(box, items, isOn, pick) {
  const paint = () => [...box.children].forEach((b, i) => b.setAttribute("aria-pressed", String(isOn(items[i][0]))));
  box.replaceChildren(...items.map(([value, text, game]) =>
    tint(el("button", { textContent: text, onclick: () => { pick(value); paint(); } }), game)));
  paint();
}

/* Sidebar pages */
const pages = ["home", "calendar", "builds", "links"];
function route() {
  const page = pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  pages.forEach((p) => { $(p).hidden = p !== page; });
  document.querySelectorAll(".side a").forEach((a) =>
    a.hash === `#${page}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);

/* Home: live countdown */
function countdown() {
  const next = list.find((e) => e.when > Date.now());
  if (!next) { $("hero").textContent = "No upcoming events. Add some in data.js."; return; }
  const s = Math.floor((next.when - Date.now()) / 1000);
  const parts = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hours"], [Math.floor(s / 60) % 60, "minutes"], [s % 60, "seconds"]];
  tint($("hero"), next.game).replaceChildren(
    el("h3", { textContent: label(next) }),
    el("div", { className: "clock" }, ...parts.map(([n, unit]) => el("div", {}, String(n), el("small", { textContent: unit })))),
    el("div", { textContent: `Counting down to ${nice(next.when)}` }));
}
const total = members.reduce((n, m) => n + m.builds.length, 0);
$("tiles").append(...[["calendar", "Event calendar", `${list.length} dates tracked`],
  ["builds", "Friend builds", `${total} builds from ${members.length} friends`],
  ["links", "Links and videos", `${links.length} saved`]].map(([page, title, text]) =>
  tilt(el("a", { href: `#${page}`, className: "card" }, el("h3", { textContent: title }), el("div", { textContent: text })))));

/* Calendar: click a day to see its events */
const today = new Date();
today.setHours(0, 0, 0, 0);
let view = new Date(today.getFullYear(), today.getMonth(), 1);
let selected = null;
const active = new Set(Object.keys(games));

function calendar() {
  const y = view.getFullYear(), m = view.getMonth();
  const shown = list.filter((e) => active.has(e.game));
  $("month").textContent = view.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const cells = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => el("b", { textContent: d }));
  for (let i = 0; i < (view.getDay() + 6) % 7; i++) cells.push(el("span"));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const time = new Date(y, m, d).getTime();
    const cell = el("button", { className: time === today.getTime() ? "day today" : "day" }, String(d));
    cell.setAttribute("aria-pressed", String(selected === time));
    shown.filter((e) => e.when.getTime() === time).forEach((e) =>
      cell.append(tint(el("span", { className: "tag", textContent: e.title, title: label(e) }), e.game)));
    cell.onclick = () => { selected = selected === time ? null : time; calendar(); };
    cells.push(cell);
  }
  $("grid").replaceChildren(...cells);
  const picked = selected === null ? shown.filter((e) => e.when >= today).slice(0, 6) : shown.filter((e) => e.when.getTime() === selected);
  $("detail").replaceChildren(
    el("h3", { textContent: selected === null ? "Coming up" : nice(new Date(selected)) }),
    ...picked.map((e) => tint(el("p", { textContent: `${nice(e.when)}. ${label(e)}` }), e.game)));
  if (!picked.length) $("detail").append(el("p", { textContent: "Nothing listed here." }));
}
chips($("filters"), Object.entries(games).map(([k, g]) => [k, g.name, k]), (k) => active.has(k),
  (k) => { active.has(k) ? active.delete(k) : active.add(k); calendar(); });
const shift = (n) => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); selected = null; calendar(); };
$("prev").onclick = () => shift(-1);
$("next").onclick = () => shift(1);

/* Builds: filters, gallery and full-screen viewer */
const builds = members.flatMap((p, i) => p.builds.map((b) => ({ ...b, owner: p.name, i })));
let friend = "all", game = "all", shownBuilds = [], index = 0;
const profiles = {
  gi: (id) => ["Akasha profile", `https://akasha.cv/profile/${id}`],
  hsr: (id) => ["Star Rail showcase", `https://enka.network/hsr/${id}/`],
  zzz: (id) => ["ZZZ showcase", `https://enka.network/zzz/${id}/`]
};

function gallery() {
  const q = $("search").value.trim().toLowerCase();
  shownBuilds = builds.filter((b) => (friend === "all" || b.i === friend) && (game === "all" || b.game === game) && b.character.toLowerCase().includes(q));
  $("gallery").replaceChildren(...shownBuilds.map((b, n) => {
    const card = tint(el("button", { className: "card", onclick: () => open(n) },
      el("h4", { textContent: `${b.character}, ${b.owner}` }), el("p", { textContent: b.note || "" })), b.game);
    if (b.image) {
      const img = el("img", { src: b.image, alt: `${b.character} build`, loading: "lazy" });
      img.onerror = () => img.replaceWith(`Image not found: ${b.image}`);
      card.append(img);
    }
    return tilt(card);
  }));
  if (!shownBuilds.length) $("gallery").textContent = "No builds match. Try another filter.";
  $("profiles").replaceChildren(...members.flatMap((p, i) => (friend === "all" || friend === i)
    ? Object.entries(p.uid || {}).filter(([k, id]) => id && profiles[k]).map(([k, id]) => {
        const [text, href] = profiles[k](encodeURIComponent(id));
        return el("a", { textContent: `${p.name}: ${text}`, href, target: "_blank", rel: "noopener" });
      }) : []));
}

function show() {
  const b = shownBuilds[index];
  $("vtitle").textContent = `${b.character}, ${b.owner}`;
  $("vimg").classList.remove("zoom");
  $("vimg").hidden = !b.image;
  $("vimg").src = b.image || "";
  $("vimg").alt = `${b.character} build`;
  $("vlink").hidden = !b.link;
  if (b.link) $("vlink").href = b.link;
}
function open(n) { index = n; show(); $("viewer").showModal(); }
const step = (n) => { index = (index + n + shownBuilds.length) % shownBuilds.length; show(); };
$("vprev").onclick = () => step(-1);
$("vnext").onclick = () => step(1);
$("close").onclick = () => $("viewer").close();
$("vimg").onclick = () => $("vimg").classList.toggle("zoom");
$("viewer").onclick = (e) => { if (e.target === $("viewer")) $("viewer").close(); };
$("viewer").onkeydown = (e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); };
chips($("friends"), [["all", "Everyone"], ...members.map((p, i) => [i, p.name])], (v) => friend === v, (v) => { friend = v; gallery(); });
chips($("bgames"), [["all", "All games"], ...Object.entries(games).map(([k, g]) => [k, g.name, k])], (v) => game === v, (v) => { game = v; gallery(); });
$("search").oninput = gallery;

/* Links, with thumbnails for YouTube videos */
$("refs").append(...links.map((l) => {
  const card = el("a", { href: l.url, target: "_blank", rel: "noopener", className: "card" },
    el("h3", { textContent: l.title }), el("p", { textContent: l.note || "" }));
  const id = l.url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/);
  if (id) card.prepend(el("img", { src: `https://i.ytimg.com/vi/${id[1]}/hqdefault.jpg`, alt: "", width: 320, style: "max-width:100%;height:auto" }));
  return tilt(card);
}));

/* Drifting stars that shift with the pointer */
const sky = $("sky"), ctx = sky.getContext("2d");
const stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() + 0.3 }));
let px = 0, py = 0;
addEventListener("pointermove", (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; });
function draw(t = 0) {
  if (sky.width !== innerWidth || sky.height !== innerHeight) { sky.width = innerWidth; sky.height = innerHeight; }
  ctx.clearRect(0, 0, sky.width, sky.height);
  ctx.fillStyle = "#ffe6a8";
  stars.forEach((s) => {
    const x = (s.x * sky.width + px * 40 * s.z + sky.width) % sky.width;
    const y = (s.y * sky.height + t * 0.006 * s.z + py * 40 * s.z + sky.height) % sky.height;
    ctx.beginPath(); ctx.arc(x, y, s.z * 1.4, 0, 7); ctx.fill();
  });
  if (!calm) requestAnimationFrame(draw);
}

route(); countdown(); setInterval(countdown, 1000); calendar(); gallery(); draw();
