"use strict";
const { games, events, members, links } = window.DATA;
const $ = (id) => document.getElementById(id);

// Builds elements with textContent, so data is never parsed as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const tint = (node, game) => { node.style.setProperty("--c", games[game].color); return node; };
const link = (text, url) => el("a", { href: url, textContent: text, target: "_blank", rel: "noopener" });
const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const label = (e) => e.title + (e.expected ? " (expected)" : "");

const today = new Date();
today.setHours(0, 0, 0, 0);
let view = new Date(today.getFullYear(), today.getMonth(), 1);
const active = new Set(Object.keys(games));

function renderCalendar() {
  const y = view.getFullYear(), m = view.getMonth();
  const shown = events.filter((e) => active.has(e.game))
    .map((e) => ({ ...e, when: parseDate(e.date) }))
    .sort((a, b) => a.when - b.when);
  $("month").textContent = view.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  const cells = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => el("b", { textContent: d }));
  const blanks = (view.getDay() + 6) % 7;
  for (let i = 0; i < blanks; i++) cells.push(el("span"));
  const days = new Date(y, m + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const time = new Date(y, m, d).getTime();
    const cell = el("div", { className: time === today.getTime() ? "day today" : "day" }, String(d));
    shown.filter((e) => e.when.getTime() === time).forEach((e) => {
      const text = `${games[e.game].name}: ${label(e)}`;
      cell.append(tint(el("span", { className: "tag", textContent: label(e), title: text }), e.game));
    });
    cells.push(cell);
  }
  $("grid").replaceChildren(...cells);

  const next = shown.filter((e) => e.when >= today).slice(0, 6).map((e) => {
    const n = Math.round((e.when - today) / 86400000);
    const wait = n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
    const date = e.when.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    return tint(el("li", {}, `${games[e.game].name}: ${label(e)}`, el("small", { textContent: `${date}, ${wait}` })), e.game);
  });
  $("upcoming").replaceChildren(...(next.length ? next : [el("li", { textContent: "No upcoming events. Add some in data.js." })]));
}

Object.entries(games).forEach(([key, game]) => {
  const button = tint(el("button", { textContent: game.name }), key);
  button.style.borderColor = game.color;
  button.setAttribute("aria-pressed", "true");
  button.onclick = () => {
    active.has(key) ? active.delete(key) : active.add(key);
    button.setAttribute("aria-pressed", String(active.has(key)));
    renderCalendar();
  };
  $("filters").append(button);
});
const shift = (n) => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); renderCalendar(); };
$("prev").onclick = () => shift(-1);
$("next").onclick = () => shift(1);

const profiles = {
  gi: (id) => ["Akasha profile", `https://akasha.cv/profile/${id}`],
  hsr: (id) => ["Star Rail showcase", `https://enka.network/hsr/${id}/`],
  zzz: (id) => ["ZZZ showcase", `https://enka.network/zzz/${id}/`]
};

function buildCard(b) {
  const card = tint(el("article", { className: "card" },
    el("h4", { textContent: b.character }),
    el("div", { textContent: games[b.game].name }),
    el("p", { textContent: b.note || "" })), b.game);
  if (b.image) {
    const img = el("img", { src: b.image, alt: `${b.character} build`, loading: "lazy" });
    img.onerror = () => img.replaceWith(`Image not found: ${b.image}`);
    card.append(img);
  }
  if (b.link) card.append(el("p", {}, link("Open full build", b.link)));
  return card;
}

function renderMembers(query = "") {
  const q = query.trim().toLowerCase();
  const blocks = members.flatMap((person) => {
    const whole = person.name.toLowerCase().includes(q);
    const builds = person.builds.filter((b) => whole || b.character.toLowerCase().includes(q));
    if (!whole && !builds.length) return [];
    const row = el("p", { className: "chips" });
    Object.entries(person.uid).forEach(([game, id]) => {
      if (id && profiles[game]) row.append(link(...profiles[game](encodeURIComponent(id))));
    });
    return [el("div", {}, el("h3", { textContent: person.name }), row,
      el("div", { className: "cards" }, ...builds.map(buildCard)))];
  });
  $("members").replaceChildren(...(blocks.length ? blocks : [el("p", { textContent: "No friend or character matches that search." })]));
}
$("search").oninput = (e) => renderMembers(e.target.value);

$("refs").append(...links.map((l) =>
  el("article", { className: "card" }, el("h4", {}, link(l.title, l.url)), el("p", { textContent: l.note || "" }))));

renderCalendar();
renderMembers();
