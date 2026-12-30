/* SharePlate Campus prototype.
   Everything runs in the browser. Data lives in localStorage, so it survives a
   refresh. There is no server, no real payment and no live stall stock.

   Sections: 1 sample data, 2 storage, 3 helpers and figures, 4 actions on data,
             5 pages, 6 dialogs, 7 drawing, 8 events */
"use strict";

/* ---------- 1. Sample data ---------- */
const STALL = "UM Canteen Stall (demo)";
const CO2_PER_KG = 2.5;          // planning assumption: kg CO2e per kg of food not wasted
const KEY = "shareplate-campus-v1";

const ART = {
  "surprise-lunch":   { alt: "Lunch box with rice, chicken, greens and egg", tint: "#ffe3b8" },
  "bakery-box":       { alt: "Box with a croissant, doughnut, bun and brownie", tint: "#cdeedd" },
  "evening-rice":     { alt: "Plate of rice with fried chicken, egg and sambal", tint: "#ffd9a0" },
  "fresh-sandwich":   { alt: "Two sandwich halves on checked paper", tint: "#bfe6cf" },
  "vegetarian-saver": { alt: "Bowl of rice, corn, greens, tomato and tofu", tint: "#dff0b8" },
  "noodle-box":       { alt: "Bowl of fried noodles with prawns and lime", tint: "#ffd0b5" }
};
const CATS = { meal: "Rice and noodles", bakery: "Bakery and sandwiches", veg: "Vegetarian" };

// The stall's preset packs. One click lists five more of any of them.
const PRESETS = [
  { id: "lunch", name: "Surprise Lunch Pack", img: "surprise-lunch", cat: "meal", original: 10, price: 5, kg: 0.45, start: "14:30", end: "16:00",
    desc: "Rice with whatever mains and vegetables are left from the lunch counter.", contains: "Egg, soy, gluten" },
  { id: "bakery", name: "Bakery Rescue Box", img: "bakery-box", cat: "bakery", original: 12, price: 5.5, kg: 0.35, start: "16:30", end: "18:00",
    desc: "Four baked items from this morning. The mix changes every day.", contains: "Gluten, egg, dairy, nuts" },
  { id: "rice", name: "Evening Rice Meal", img: "evening-rice", cat: "meal", original: 8.5, price: 4, kg: 0.5, start: "17:30", end: "19:00",
    desc: "Rice, fried chicken, egg, cucumber and sambal.", contains: "Egg, peanuts, fish" },
  { id: "sandwich", name: "Fresh Sandwich Pack", img: "fresh-sandwich", cat: "bakery", original: 7, price: 3.5, kg: 0.25, start: "15:00", end: "17:00",
    desc: "Two halves with egg, cheese, tomato and lettuce, made today.", contains: "Gluten, egg, dairy" },
  { id: "veg", name: "Vegetarian Saver Box", img: "vegetarian-saver", cat: "veg", original: 8, price: 4, kg: 0.4, start: "17:00", end: "18:30",
    desc: "Rice, tofu, corn, red cabbage, tomato and greens.", contains: "Soy" },
  { id: "noodle", name: "Mee Goreng Box", img: "noodle-box", cat: "meal", original: 7.5, price: 3.5, kg: 0.4, start: "17:30", end: "19:00",
    desc: "Fried yellow noodles with prawns, bean sprouts and lime.", contains: "Gluten, shellfish, soy" }
];

// Six earlier days of made-up results, so the weekly chart has something to show.
const HISTORY = [
  { packs: 5,  kg: 2.1, waste: 6.4, saved: 22.5 },
  { packs: 7,  kg: 2.9, waste: 5.8, saved: 31.0 },
  { packs: 8,  kg: 3.4, waste: 5.2, saved: 36.5 },
  { packs: 11, kg: 4.6, waste: 4.1, saved: 49.0 },
  { packs: 13, kg: 5.2, waste: 3.3, saved: 58.5 },
  { packs: 15, kg: 6.0, waste: 2.6, saved: 67.0 }
];

function seed() {
  const stock = { lunch: 6, bakery: 4, rice: 8, sandwich: 5, veg: 3, noodle: 0 };
  const now = Date.now(), min = 60000;
  const line = (id, qty) => { const p = PRESETS.find(x => x.id === id); return { id, name: p.name, img: p.img, qty, price: p.price, original: p.original, kg: p.kg, start: p.start, end: p.end }; };
  return {
    packs: PRESETS.map(p => ({ ...p, qty: stock[p.id], paused: false })),
    cart: {},
    discarded: { packs: 0, kg: 0 },
    orders: [
      { ref: "SP-A7K2M", buyer: "Sample student", role: "Student", items: [line("rice", 1), line("noodle", 1)], pay: "test", status: "waiting", at: now - 18 * min, mine: false },
      { ref: "SP-H4T9R", buyer: "Sample staff", role: "Staff", items: [line("bakery", 1)], pay: "counter", status: "waiting", at: now - 41 * min, mine: false },
      { ref: "SP-C3W8N", buyer: "Sample student", role: "Student", items: [line("noodle", 2)], pay: "duitnow", status: "collected", at: now - 95 * min, collectedAt: now - 60 * min, mine: false }
    ]
  };
}

/* ---------- 2. Storage ---------- */
let state = null;
state = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.packs) && Array.isArray(saved.orders)) return saved;
  } catch (e) { /* storage blocked or damaged: use sample data */ }
  return state || seed();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* demo still works until refresh */ }
}
// Every change goes through here: read the latest data, change it, save, redraw.
function update(change) {
  state = load();
  const result = change(state);
  save();
  draw();
  return result;
}

/* ---------- 3. Helpers and figures ---------- */
const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rm = n => "RM " + n.toFixed(2);
const kg = n => n.toFixed(1) + " kg";
const sum = (list, fn) => list.reduce((t, x) => t + fn(x), 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const clock = t => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const windowText = p => `${clock(p.start)} to ${clock(p.end)}`;
const timeOf = ms => new Date(ms).toLocaleTimeString("en-MY", { hour: "numeric", minute: "2-digit" });
const findPack = id => state.packs.find(p => p.id === id);
const available = p => p && !p.paused && p.qty > 0;
const off = p => Math.round((1 - p.price / p.original) * 100);
const orderTotal = o => sum(o.items, i => i.price * i.qty);
const orderPacks = o => sum(o.items, i => i.qty);
const art = (img, cls = "") => `<img class="${cls}" src="assets/images/${img}.svg" alt="${ART[img].alt}" width="480" height="360">`;

// Cart lines, limited to what is really left in stock.
function cartLines() {
  return Object.entries(state.cart)
    .map(([id, qty]) => { const pack = findPack(id); return { pack, qty: available(pack) ? Math.min(qty, pack.qty) : 0 }; })
    .filter(l => l.qty > 0);
}
const cartCount = () => sum(cartLines(), l => l.qty);
const cartTotal = () => sum(cartLines(), l => l.qty * l.pack.price);

function figures() {
  const live = state.orders.filter(o => o.status !== "cancelled");
  const done = live.filter(o => o.status === "collected");
  const f = {
    sold: sum(live, orderPacks),
    left: sum(state.packs, p => p.qty),
    waiting: live.length - done.length,
    collected: sum(done, orderPacks),
    kg: sum(done, o => sum(o.items, i => i.kg * i.qty)),
    saved: sum(live, o => sum(o.items, i => (i.original - i.price) * i.qty)),
    revenue: sum(live, orderTotal),
    wasteKg: state.discarded.kg,
    wastePacks: state.discarded.packs
  };
  f.listed = f.sold + f.left + f.wastePacks;
  f.co2 = f.kg * CO2_PER_KG;
  f.weekKg = f.kg + sum(HISTORY, d => d.kg);
  f.weekPacks = f.collected + sum(HISTORY, d => d.packs);
  f.weekSaved = f.saved + sum(HISTORY, d => d.saved);
  return f;
}

/* ---------- 4. Actions on data ---------- */
function setCart(id, qty) {
  update(s => {
    const p = findPack(id), q = available(p) ? Math.min(qty, p.qty) : 0;
    if (q > 0) s.cart[id] = q; else delete s.cart[id];
  });
}
function addToCart(id) {
  state = load();
  const p = findPack(id), has = state.cart[id] || 0;
  if (!available(p)) { draw(); return toast("That pack has just sold out.", true); }
  if (has >= p.qty) return toast(`Only ${p.qty} left, and they are already in your order.`, true);
  setCart(id, has + 1);
  toast(`${p.name} added to your order.`);
}
function newRef() {
  const letters = "ACDEFHJKMNPRTWXY34679"; // no look-alikes such as 0 and O
  let ref;
  do { ref = "SP-" + Array.from({ length: 5 }, () => letters[Math.floor(Math.random() * letters.length)]).join(""); }
  while (state.orders.some(o => o.ref === ref));
  return ref;
}
function placeOrder(details) {
  return update(s => {
    const lines = cartLines();
    const short = lines.length !== Object.keys(s.cart).length || lines.some(l => s.cart[l.pack.id] > l.qty);
    if (!lines.length || short) {
      s.cart = Object.fromEntries(lines.map(l => [l.pack.id, l.qty]));
      return null; // stock changed since the buyer opened checkout
    }
    const order = {
      ref: newRef(), buyer: details.buyer, role: details.role, pay: details.pay, status: "waiting", at: Date.now(), mine: true,
      items: lines.map(({ pack: p, qty }) => ({ id: p.id, name: p.name, img: p.img, qty, price: p.price, original: p.original, kg: p.kg, start: p.start, end: p.end }))
    };
    lines.forEach(l => { l.pack.qty -= l.qty; });
    s.orders.unshift(order);
    s.cart = {};
    return order;
  });
}
function cancelOrder(ref) {
  update(s => {
    const o = s.orders.find(x => x.ref === ref);
    if (!o || o.status !== "waiting") return;
    o.status = "cancelled";
    o.items.forEach(i => { const p = findPack(i.id); if (p) p.qty += i.qty; });
  });
}
// Accepts "SP-7K4MQ", "sp7k4mq" or the full text inside the QR code.
function cleanRef(text) {
  const raw = text.toUpperCase().replace("SHAREPLATE:", "").replace(/[^A-Z0-9]/g, "");
  return raw.startsWith("SP") ? "SP-" + raw.slice(2) : "SP-" + raw;
}
function check(text) {
  state = load();
  if (!text.trim()) return { kind: "bad", title: "Enter a pickup reference", text: "It looks like SP-7K4MQ and is under the buyer's QR code." };
  const ref = cleanRef(text), order = state.orders.find(o => o.ref === ref);
  if (!order) return { kind: "bad", title: "Reference not found", text: `${ref} does not match any order. Check the letters and try again.` };
  if (order.status === "collected") return { kind: "bad", title: "Already collected", text: `${ref} was handed over at ${timeOf(order.collectedAt)}. Do not hand it over again.` };
  if (order.status === "cancelled") return { kind: "bad", title: "Order cancelled", text: `The buyer cancelled ${ref}. There is nothing to hand over.` };
  return { kind: "good", ref };
}
function collect(ref) {
  update(s => {
    const o = s.orders.find(x => x.ref === ref);
    if (o && o.status === "waiting") { o.status = "collected"; o.collectedAt = Date.now(); }
  });
}
function quickList(presetId) {
  const preset = PRESETS.find(p => p.id === presetId);
  update(s => {
    const p = findPack(presetId);
    if (p) { p.qty += 5; p.paused = false; } else s.packs.push({ ...preset, qty: 5, paused: false });
  });
  toast(`5 more listed: ${preset.name}.`);
}
function closeDay() {
  update(s => {
    s.packs.forEach(p => { s.discarded.packs += p.qty; s.discarded.kg += p.qty * p.kg; p.qty = 0; });
    s.cart = {};
  });
}

/* ---------- 5. Pages ---------- */
let filter = "all", sort = "default";
let scan = { text: "", result: null };

const sticker = p => `<span class="sticker"><s>${rm(p.original)}</s><b>${rm(p.price)}</b></span>`;

function packCard(p) {
  const ok = available(p), inCart = Math.min(state.cart[p.id] || 0, p.qty);
  return `<article class="pack ${ok ? "" : "gone"}">
    <button class="pack-art" style="background:${ART[p.img].tint}" data-act="detail" data-id="${p.id}" aria-label="See details for ${esc(p.name)}">${art(p.img)}</button>
    ${sticker(p)}
    <div class="pack-body">
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
      <dl><div><dt>Pick up</dt><dd>${windowText(p)}</dd></div><div><dt>Left</dt><dd class="${ok && p.qty <= 3 ? "low" : ""}">${ok ? p.qty : "Sold out"}</dd></div></dl>
      ${!ok ? `<button class="btn" disabled>Sold out</button>`
        : inCart ? stepper(p.id, inCart, p.qty)
        : `<button class="btn go" data-act="add" data-id="${p.id}">Add to order</button>`}
    </div></article>`;
}
const stepper = (id, qty, max) => `<div class="stepper"><button data-act="less" data-id="${id}" aria-label="One less">−</button><output>${qty} in order</output><button data-act="more" data-id="${id}" aria-label="One more" ${qty >= max ? "disabled" : ""}>+</button></div>`;

function homePage() {
  const f = figures();
  const show = state.packs.filter(available);
  const hero = ["lunch", "rice", "bakery"].map(findPack).filter(Boolean);
  return `
  <section class="hero"><div class="wrap hero-in">
    <div class="hero-text">
      <h1>Good food shouldn’t end the day in a bin.</h1>
      <p>SharePlate Campus lists what a UM canteen stall has left, at a price students can afford. Reserve a pack, then collect it from the stall.</p>
      <div class="row"><a class="btn sun big" href="#/packs">Explore surplus packs</a><a class="btn line-light big" href="#/stall">Open the stall view</a></div>
    </div>
    <div class="spread">${hero.map((p, i) => `<button class="dish d${i}" data-act="detail" data-id="${p.id}" aria-label="${esc(p.name)}, ${rm(p.price)}">${art(p.img)}${sticker(p)}</button>`).join("")}</div>
  </div></section>

  <section class="wrap block">
    <div class="head"><h2>Left on the counter today</h2><a href="#/packs">See all packs</a></div>
    <div class="grid">${show.slice(0, 3).map(packCard).join("") || `<p class="empty">Everything has been rescued. Open the stall view to list more packs.</p>`}</div>
  </section>

  <section class="how"><div class="wrap block">
    <h2>From unsold to rescued</h2>
    <ol class="steps">
      <li><b>The stall lists what is left</b><span>One click on a preset pack. The price is fixed in advance.</span></li>
      <li><b>You reserve a pack</b><span>Pay in test mode, with a demo DuitNow QR, or at the counter.</span></li>
      <li><b>You show your QR code</b><span>Every order gets its own pickup reference.</span></li>
      <li><b>The stall hands it over</b><span>The food is counted as rescued instead of thrown away.</span></li>
    </ol>
  </div></section>

  <section class="wrap block duo">
    <div class="tally"><p>Rescued this week</p><strong>${kg(f.weekKg)}</strong><p>${f.weekPacks} packs collected, ${rm(f.weekSaved)} saved by buyers.</p>
      <small>Six days of sample data plus today’s demo orders.</small><a class="btn line-light" href="#/impact">See the waste tracker</a></div>
    <div class="scope"><h2>Small on purpose</h2>
      <p>One stall, self-pickup only, with prices set by the stall. No riders, no off-campus shops, no changing prices.</p>
      <ul class="sdg"><li><b>2</b>Zero Hunger<span>Cheaper meals for students and staff</span></li><li><b>12</b>Responsible Consumption and Production<span>Edible food sold before disposal</span></li><li><b>13</b>Climate Action<span>Fewer emissions from wasted food</span></li></ul></div>
  </section>`;
}

function packsPage() {
  let list = state.packs.filter(p => filter === "all" || p.cat === filter);
  if (sort === "price") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "early") list = [...list].sort((a, b) => a.start.localeCompare(b.start));
  list = [...list].sort((a, b) => available(b) - available(a)); // sold out goes last
  const chip = (id, label) => `<button class="chip" data-act="filter" data-id="${id}" aria-pressed="${filter === id}">${label}</button>`;
  return `<section class="wrap block">
    <h1>Today’s surplus packs</h1>
    <p class="lead">Sold by ${STALL}. Collect in person during the pickup time.</p>
    <div class="tools"><div class="chips">${chip("all", "All packs")}${Object.entries(CATS).map(([k, v]) => chip(k, v)).join("")}</div>
      <label>Sort by <select id="sort"><option value="default">Stall’s order</option><option value="price">Lowest price</option><option value="early">Earliest pickup</option></select></label></div>
    <div class="grid">${list.map(packCard).join("") || `<p class="empty">No packs of this type today. Try another filter.</p>`}</div>
    <p class="note">These are sample products for the prototype, not the menu of a real UM stall.</p>
  </section>`;
}

const STATUS = { waiting: "Ready to collect", collected: "Collected", cancelled: "Cancelled" };
const PAY = { test: "Test mode", duitnow: "DuitNow QR demo", counter: "Pay at counter" };
const itemsText = o => o.items.map(i => `${i.qty} × ${esc(i.name)}`).join(", ");

function ordersPage() {
  const mine = state.orders.filter(o => o.mine);
  return `<section class="wrap block narrow"><h1>My orders</h1>
    ${mine.length ? `<div class="stack">${mine.map(o => `<article class="order">
      <div class="thumbs">${o.items.slice(0, 2).map(i => `<span style="background:${ART[i.img].tint}">${art(i.img)}</span>`).join("")}</div>
      <div class="order-main"><span class="tag ${o.status}">${STATUS[o.status]}</span><h3>${o.ref}</h3><p>${itemsText(o)}</p><p class="dim">${rm(orderTotal(o))}, ${PAY[o.pay]}. Ordered at ${timeOf(o.at)}.</p></div>
      <div class="order-act">${o.status === "waiting" ? `<button class="btn go" data-act="ticket" data-id="${o.ref}">Show pickup QR</button><button class="link" data-act="cancel-ask" data-id="${o.ref}">Cancel order</button>` : `<button class="btn" data-act="ticket" data-id="${o.ref}">View order</button>`}</div>
    </article>`).join("")}</div>`
    : `<div class="empty"><p>You have not ordered anything yet. Your pickup QR codes will appear here.</p><a class="btn go" href="#/packs">Explore surplus packs</a></div>`}
  </section>`;
}

const stat = (label, value, note = "") => `<div class="stat"><dt>${label}</dt><dd>${value}</dd>${note ? `<small>${note}</small>` : ""}</div>`;

function scanResult() {
  const r = scan.result;
  if (!r) return `<p class="scan-hint">Type the code under the buyer’s QR, or use “Simulate scan” to read the next waiting order.</p>`;
  if (r.kind === "bad") return `<div class="result bad" role="alert"><b>✕ ${r.title}</b><p>${esc(r.text)}</p></div>`;
  const o = state.orders.find(x => x.ref === r.ref);
  if (!o) return "";
  if (o.status === "collected") return `<div class="result good" role="status"><b>✓ Collected</b><p>${o.ref} is complete. ${kg(sum(o.items, i => i.kg * i.qty))} of food rescued.</p></div>`;
  const now = new Date().toTimeString().slice(0, 5), outside = o.items.some(i => now < i.start || now > i.end);
  return `<div class="result good" role="status"><b>✓ Valid order ${o.ref}</b><p>${esc(o.buyer)} (${o.role})</p><p><strong>${itemsText(o)}</strong></p>
    <p>${o.pay === "counter" ? `Collect ${rm(orderTotal(o))} at the counter (demo).` : `Paid ${rm(orderTotal(o))} with ${PAY[o.pay]}. No real money moved.`}</p>
    ${outside ? `<p class="outside">It is outside the pickup time. The demo still lets you continue.</p>` : ""}
    <button class="btn go" data-act="collect" data-id="${o.ref}">Mark as collected</button></div>`;
}

function stallPage() {
  const f = figures(), waiting = state.orders.filter(o => o.status === "waiting"), past = state.orders.filter(o => o.status !== "waiting");
  const row = o => `<tr><td><b>${o.ref}</b><span>${esc(o.buyer)}</span></td><td>${itemsText(o)}</td><td>${rm(orderTotal(o))}<span>${PAY[o.pay]}</span></td><td>${o.status === "waiting" ? `<button class="btn small" data-act="verify" data-id="${o.ref}">Check pickup</button>` : `<span class="tag ${o.status}">${STATUS[o.status]}</span>`}</td></tr>`;
  return `<section class="wrap block">
    <div class="head"><div><h1>Stall dashboard</h1><p class="lead">${STALL}</p></div><button class="btn" data-act="close-ask">Close the day</button></div>
    <dl class="stats">${stat("Packs sold", f.sold, `of ${f.listed} listed`)}${stat("Packs left", f.left)}${stat("Waiting for pickup", f.waiting, plural(f.waiting, "order"))}${stat("Sales recovered", rm(f.revenue), "simulated")}${stat("Food rescued", kg(f.kg), "collected packs")}${stat("Food discarded", kg(f.wasteKg), plural(f.wastePacks, "pack"))}</dl>

    <div class="stall-top">
      <section class="panel"><h2>List surplus in one click</h2><p class="dim">Each click adds 5 packs at the preset price.</p>
        <div class="presets">${PRESETS.map(p => `<button data-act="quick" data-id="${p.id}"><span style="background:${ART[p.img].tint}">${art(p.img)}</span><b>${p.name}</b><i>+5 at ${rm(p.price)}</i></button>`).join("")}</div></section>
      <section class="panel verify"><h2>Check a pickup</h2>
        <form id="verifyForm"><label for="refInput">Pickup reference</label><div class="ref-row"><input id="refInput" autocomplete="off" spellcheck="false" placeholder="SP-7K4MQ" value="${esc(scan.text)}"><button class="btn sun">Check</button></div></form>
        <button class="btn line-light" data-act="scan">Simulate scan</button><div id="scanOut">${scanResult()}</div></section>
    </div>

    <div class="head"><h2>Your packs</h2><button class="btn go" data-act="form">Add a new pack</button></div>
    <div class="table"><table class="pack-table"><thead><tr><th>Pack</th><th>Price</th><th>Pickup time</th><th>Left</th><th>On sale</th><th><span class="sr">Edit</span></th></tr></thead><tbody>
      ${state.packs.map(p => `<tr class="${available(p) ? "" : "off"}"><td class="with-art"><span style="background:${ART[p.img].tint}">${art(p.img)}</span><b>${esc(p.name)}</b></td><td><b>${rm(p.price)}</b><span><s>${rm(p.original)}</s></span></td><td>${windowText(p)}</td>
        <td><div class="stepper mini"><button data-act="stock-less" data-id="${p.id}" aria-label="One less ${esc(p.name)}" ${p.qty ? "" : "disabled"}>−</button><output>${p.qty}</output><button data-act="stock-more" data-id="${p.id}" aria-label="One more ${esc(p.name)}">+</button></div></td>
        <td><button class="btn small ${available(p) ? "" : "is-out"}" data-act="pause" data-id="${p.id}">${available(p) ? "Mark sold out" : p.qty ? "Put back on sale" : "Sold out"}</button></td>
        <td><button class="link" data-act="form" data-id="${p.id}" aria-label="Edit ${esc(p.name)}">Edit</button></td></tr>`).join("")}
    </tbody></table></div>

    <h2 class="gap">Incoming orders</h2>
    <div class="table"><table><thead><tr><th>Reference</th><th>Packs</th><th>Total</th><th>Pickup</th></tr></thead><tbody>${waiting.map(row).join("") || `<tr><td colspan="4">No orders are waiting. New buyer orders will appear here.</td></tr>`}</tbody></table></div>
    ${past.length ? `<details class="past"><summary>Finished orders (${past.length})</summary><div class="table"><table><tbody>${past.map(row).join("")}</tbody></table></div></details>` : ""}
  </section>`;
}

function impactPage() {
  const f = figures();
  const days = HISTORY.map((d, i) => { const t = new Date(); t.setDate(t.getDate() - (HISTORY.length - i)); return { name: t.toLocaleDateString("en-MY", { weekday: "short" }), kg: d.kg, waste: d.waste }; });
  days.push({ name: "Today", kg: f.kg, waste: f.wasteKg });
  const top = Math.ceil(Math.max(...days.map(d => d.kg + d.waste)) / 3) * 3, h = v => (v / top * 100).toFixed(2);
  const share = f.listed ? Math.round(f.sold / f.listed * 100) : 0;
  const moving = state.packs.map(p => { const sold = sum(state.orders.filter(o => o.status !== "cancelled"), o => sum(o.items.filter(i => i.id === p.id), i => i.qty)); return { p, sold, all: sold + p.qty }; }).filter(x => x.all).sort((a, b) => b.sold / b.all - a.sold / a.all);
  return `<section class="impact-top"><div class="wrap">
      <h1>Waste tracker</h1>
      <div class="impact-hero"><p><strong>${kg(f.weekKg)}</strong>of food rescued this week</p><p><strong>${kg(f.weekKg * CO2_PER_KG)}</strong>of CO₂e avoided, estimated</p><p><strong>${rm(f.weekSaved)}</strong>saved by students and staff</p></div>
      <small>Demo figures: six days of sample data plus the orders placed on this device.</small></div></section>
  <section class="wrap block">
    <h2>Today, live from this demo</h2>
    <dl class="stats">${stat("Packs listed", f.listed)}${stat("Packs sold", f.sold, `${share}% of listed`)}${stat("Packs left", f.left, kg(f.wasteKg) + " discarded")}${stat("Food rescued", kg(f.kg), plural(f.collected, "pack") + " collected")}${stat("Buyers saved", rm(f.saved), "against full price")}${stat("CO₂e avoided", kg(f.co2), "estimate")}</dl>
    <div class="impact-grid">
      <section class="panel"><h2>Less food thrown away each day</h2>
        <div class="legend"><span><i class="k1"></i>Rescued</span><span><i class="k2"></i>Discarded</span><em>kg per day, earlier days are sample data</em></div>
        <div class="chart"><div class="axis">${[1, 2 / 3, 1 / 3, 0].map(x => `<span style="bottom:${x * 100}%">${Math.round(top * x)}</span>`).join("")}</div>
          <div class="bars">${days.map(d => `<div class="day" tabindex="0" aria-label="${d.name}: ${kg(d.kg)} rescued, ${kg(d.waste)} discarded"><div class="col">${d.waste ? `<i class="k2" style="height:${h(d.waste)}%"></i>` : ""}${d.kg ? `<i class="k1" style="height:${h(d.kg)}%"></i>` : ""}<div class="tip"><b>${d.name}</b><br>${kg(d.kg)} rescued<br>${kg(d.waste)} discarded</div></div><span>${d.name}</span></div>`).join("")}</div></div>
        <details><summary>Show as a table</summary><table class="plain"><thead><tr><th>Day</th><th>Rescued</th><th>Discarded</th></tr></thead><tbody>${days.map(d => `<tr><td>${d.name}</td><td>${kg(d.kg)}</td><td>${kg(d.waste)}</td></tr>`).join("")}</tbody></table></details></section>
      <section class="panel"><h2>Which packs sell best</h2><p class="dim">Packs sold out of those listed today.</p>
        <ul class="meters">${moving.map(x => `<li><span>${esc(x.p.name)}</span><b>${x.sold} of ${x.all}</b><div><i style="width:${x.sold / x.all * 100}%"></i></div></li>`).join("") || "<li>No packs listed.</li>"}</ul></section>
    </div>
    <details class="method"><summary>How these figures are worked out</summary><ul>
      <li>A pack counts as sold when it is ordered, and as rescued only when the stall marks it collected.</li>
      <li>Weight is the stall’s estimate per pack multiplied by the packs collected.</li>
      <li>CO₂e assumes ${CO2_PER_KG} kg for each kg of food not wasted. This is a rough planning figure, not a measurement.</li>
      <li>Discarded food is what is left when the stall closes the day.</li>
      <li>The six earlier days are made-up sample data.</li></ul></details>
  </section>`;
}

/* ---------- 6. Dialogs ---------- */
let dialog = null; // { name, ...details } of the open dialog
const DIALOGS = {
  cart() {
    const lines = cartLines();
    return `${title("Your order")}${lines.length ? `<ul class="cart">${lines.map(({ pack: p, qty }) => `<li><span class="thumb" style="background:${ART[p.img].tint}">${art(p.img)}</span><div><b>${esc(p.name)}</b><small>${windowText(p)}</small>${stepper(p.id, qty, p.qty)}</div><strong>${rm(p.price * qty)}</strong></li>`).join("")}</ul>
      <div class="sum"><p>You save <b>${rm(sum(lines, l => (l.pack.original - l.pack.price) * l.qty))}</b></p><p class="big">Total <b>${rm(cartTotal())}</b></p><button class="btn go big" data-act="checkout">Continue to payment</button></div>`
      : `<div class="empty"><p>Your order is empty.</p><button class="btn go" data-act="browse">Explore surplus packs</button></div>`}`;
  },
  detail({ id }) {
    const p = findPack(id);
    if (!p) return `${title("Pack removed")}<p>The stall has taken this pack down.</p>`;
    const n = Math.min(state.cart[id] || 0, p.qty);
    return `<div class="detail-art" style="background:${ART[p.img].tint}">${art(p.img)}${sticker(p)}</div>${title(esc(p.name))}<p>${esc(p.desc)}</p>
      <dl class="facts"><div><dt>Stall</dt><dd>${STALL}</dd></div><div><dt>Pick up</dt><dd>${windowText(p)}</dd></div><div><dt>Left</dt><dd>${available(p) ? p.qty : "Sold out"}</dd></div><div><dt>Discount</dt><dd>${off(p)}% off</dd></div><div><dt>Contains</dt><dd>${esc(p.contains || "Ask the stall")}</dd></div></dl>
      ${!available(p) ? `<button class="btn big" disabled>Sold out</button>` : n ? stepper(id, n, p.qty) : `<button class="btn go big" data-act="add" data-id="${id}">Add to order</button>`}`;
  },
  checkout() {
    const opt = (v, label, text, on) => `<label class="pay"><input type="radio" name="pay" value="${v}" ${on ? "checked" : ""}><span><b>${label}</b><small>${text}</small></span></label>`;
    return `${title("Payment")}<form id="payForm">
      <div class="two"><label>Name for pickup<input name="buyer" required maxlength="40" value="Demo Student"></label><label>I am a<select name="role"><option>Student</option><option>Staff</option></select></label></div>
      <fieldset><legend>How would you like to pay?</legend>${opt("test", "Test mode", "Approves at once. Best for a quick demo.", true)}${opt("duitnow", "DuitNow QR demo", "Shows a sample QR. It cannot take a payment.")}${opt("counter", "Pay at counter", "Reserve now and pay the stall at pickup.")}</fieldset>
      <label class="agree"><input type="checkbox" required><span>I will collect within the pickup time and eat the food the same day.</span></label>
      <div class="sum"><p class="big">Total <b>${rm(cartTotal())}</b></p><button class="btn go big">Place demo order</button><small>This is a simulation. No real money is charged.</small></div></form>`;
  },
  duitnow() {
    return `${title("DuitNow QR demo")}<div class="duit">${qrSvg("DEMO ONLY NOT A PAYMENT", "Sample QR code, not a real payment code")}<p class="big"><b>${rm(cartTotal())}</b></p><p>In the real app you would scan this with your banking app. This one holds only the words “demo only”.</p><button class="btn go big" data-act="duit-done">I have paid (demo)</button></div>`;
  },
  ticket({ id, fresh }) {
    const o = state.orders.find(x => x.ref === id);
    if (!o) return `${title("Order not found")}<p>The demo data was reset.</p>`;
    const msg = !fresh ? "" : o.pay === "counter" ? `Order reserved. Pay ${rm(orderTotal(o))} at the counter. This is a demo, so no real money is due.` : "Demo payment successful — no real money was charged.";
    return `${title(fresh ? "Your food is saved" : "Pickup reference")}${msg ? `<p class="paid">✓ ${msg}</p>` : ""}
      <div class="ticket ${o.status}"><div class="ticket-qr">${qrSvg("SHAREPLATE:" + o.ref, "Pickup QR code for " + o.ref)}${o.status !== "waiting" ? `<span class="stamp">${STATUS[o.status]}</span>` : ""}</div><p class="ref">${o.ref}</p>
        <ul>${o.items.map(i => `<li><span>${i.qty} × ${esc(i.name)}</span><small>${windowText(i)}</small></li>`).join("")}</ul><p class="where">${STALL}</p></div>
      <p class="dim">${o.status === "waiting" ? "Show this code at the stall. You can find it again under My orders." : `This order is ${STATUS[o.status].toLowerCase()}.`}</p>
      ${fresh ? `<a class="btn go big" href="#/orders" data-act="close">Go to my orders</a>` : ""}`;
  },
  form({ id }) {
    const p = id ? findPack(id) : { name: "", desc: "", img: "surprise-lunch", cat: "meal", original: 8, price: 4, qty: 5, kg: 0.4, start: "17:00", end: "18:30", contains: "" };
    if (!p) return title("Pack removed");
    return `${title(id ? "Edit pack" : "Add a new pack")}<form id="packForm" data-id="${id || ""}">
      <label>Pack name<input name="name" required maxlength="40" value="${esc(p.name)}"></label>
      <label>What is inside<input name="desc" required maxlength="120" value="${esc(p.desc)}"></label>
      <label>Contains (allergens)<input name="contains" maxlength="80" value="${esc(p.contains || "")}" placeholder="Egg, soy"></label>
      <fieldset><legend>Picture</legend><div class="pics">${Object.keys(ART).map(k => `<label style="background:${ART[k].tint}"><input type="radio" name="img" value="${k}" ${k === p.img ? "checked" : ""}>${art(k)}</label>`).join("")}</div></fieldset>
      <div class="two"><label>Full price (RM)<input name="original" type="number" min="0.5" max="100" step="0.1" required value="${p.original}"></label><label>Surplus price (RM)<input name="price" type="number" min="0" max="100" step="0.1" required value="${p.price}"></label>
      <label>Packs left<input name="qty" type="number" min="0" max="200" step="1" required value="${p.qty}"></label><label>Weight per pack (kg)<input name="kg" type="number" min="0.05" max="5" step="0.05" required value="${p.kg}"></label>
      <label>Pickup from<input name="start" type="time" required value="${p.start}"></label><label>Pickup until<input name="end" type="time" required value="${p.end}"></label></div>
      <label>Type<select name="cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${k === p.cat ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <p class="form-error" role="alert"></p><div class="row"><button class="btn go">${id ? "Save changes" : "List this pack"}</button>${id ? `<button type="button" class="link danger" data-act="remove" data-id="${id}">Remove pack</button>` : ""}</div></form>`;
  },
  ask({ heading, text, yes, act, id }) {
    return `${title(heading)}<p>${text}</p><div class="row"><button class="btn go" data-act="${act}" data-id="${id || ""}">${yes}</button><button class="btn" data-act="close">Go back</button></div>`;
  }
};
const title = t => `<div class="dlg-head"><h2>${t}</h2><button class="x" data-act="close" aria-label="Close">×</button></div>`;

function open(name, details = {}) {
  dialog = { name, ...details };
  const d = $("#dlg");
  d.className = "dlg-" + name;
  d.innerHTML = DIALOGS[name](dialog);
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function closeDialog() { if ($("#dlg").open) $("#dlg").close(); }

let toastTimer;
function toast(text, bad = false) {
  const t = $("#toast");
  t.textContent = text; t.className = bad ? "bad" : "";
  if (t.hidePopover) { if (t.matches(":popover-open")) t.hidePopover(); t.showPopover(); }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.hidePopover && t.matches(":popover-open") && t.hidePopover(), 2800);
}

/* ---------- 7. Drawing ---------- */
const ROUTES = { "#/": homePage, "#/packs": packsPage, "#/orders": ordersPage, "#/stall": stallPage, "#/impact": impactPage };
let mode = "buyer";
const route = () => ROUTES[location.hash] ? location.hash : "#/";

function draw() {
  const r = route();
  if (r === "#/stall") mode = "stall"; else if (r !== "#/impact") mode = "buyer";
  const links = mode === "stall" ? [["#/stall", "Dashboard"], ["#/impact", "Waste tracker"]] : [["#/", "Home"], ["#/packs", "Packs"], ["#/orders", "My orders"], ["#/impact", "Waste tracker"]];
  $("#nav").innerHTML = links.map(([href, t]) => `<a href="${href}" ${href === r ? 'aria-current="page"' : ""}>${t}</a>`).join("");
  $("#modeBuyer").classList.toggle("on", mode === "buyer");
  $("#modeStall").classList.toggle("on", mode === "stall");
  const n = cartCount();
  $("#cartBtn").hidden = mode === "stall";
  $("#cartBtn").innerHTML = `Order <b>${n}</b>`;
  $("#cartBtn").setAttribute("aria-label", `Your order, ${plural(n, "pack")}`);

  // Redrawing replaces the buttons, so remember which one had focus and which lists were open.
  const a = document.activeElement, focus = a && a.dataset && a.dataset.act ? [a.dataset.act, a.dataset.id] : null;
  const openLists = [...document.querySelectorAll("#main details")].map(d => d.open);
  $("#main").innerHTML = ROUTES[r]();
  if (r === $("#main").dataset.route) document.querySelectorAll("#main details").forEach((d, i) => { d.open = !!openLists[i]; });
  $("#main").dataset.route = r;
  if ($("#sort")) $("#sort").value = sort;
  if (dialog && $("#dlg").open && ["cart", "detail", "ticket"].includes(dialog.name)) $("#dlg").innerHTML = DIALOGS[dialog.name](dialog);
  if (focus) {
    const scope = $("#dlg").open ? $("#dlg") : document;
    const next = [...scope.querySelectorAll("[data-act]")].find(b => b.dataset.act === focus[0] && b.dataset.id === focus[1] && !b.disabled);
    if (next) next.focus({ preventScroll: true });
  }
}

/* ---------- 8. Events ---------- */
let pending = null; // checkout details while the DuitNow demo is showing

function finishOrder(details) {
  const order = placeOrder(details);
  if (!order) { open("cart"); return toast("Stock changed while you were paying. Please check your order.", true); }
  open("ticket", { id: order.ref, fresh: true });
}
function verify(text) {
  scan = { text, result: check(text) };
  if (scan.result.ref) scan.text = scan.result.ref;
  draw();
}

const ACTIONS = {
  cart: () => open("cart"),
  detail: id => open("detail", { id }),
  add: id => addToCart(id),
  more: id => setCart(id, (state.cart[id] || 0) + 1),
  less: id => setCart(id, (state.cart[id] || 0) - 1),
  browse: () => { closeDialog(); location.hash = "#/packs"; },
  filter: id => { filter = id; draw(); },
  checkout: () => { if (cartCount()) open("checkout"); },
  "duit-done": () => pending && finishOrder(pending),
  ticket: id => open("ticket", { id }),
  "cancel-ask": id => open("ask", { heading: "Cancel this order?", text: `${id} will be cancelled and the packs go back on sale.`, yes: "Cancel order", act: "cancel", id }),
  cancel: id => { cancelOrder(id); closeDialog(); toast("Order cancelled. The packs are back on sale."); },
  close: closeDialog,
  quick: quickList,
  scan: () => {
    state = load();
    const next = state.orders.find(o => o.status === "waiting");
    if (next) verify("SHAREPLATE:" + next.ref); else { scan = { text: "", result: { kind: "bad", title: "Nothing to scan", text: "No orders are waiting. Place one in the buyer view first." } }; draw(); }
  },
  verify: id => { verify(id); $(".verify").scrollIntoView({ block: "center", behavior: "smooth" }); },
  collect: id => { collect(id); toast(`${id} marked as collected.`); },
  "stock-more": id => update(() => { const p = findPack(id); if (p) p.qty++; }),
  "stock-less": id => update(() => { const p = findPack(id); if (p && p.qty) p.qty--; }),
  pause: id => { const p = findPack(id); if (p && !p.qty) return toast("Add stock first, using the + button.", true); update(() => { const x = findPack(id); if (x) x.paused = !x.paused; }); },
  form: id => open("form", { id }),
  remove: id => { update(s => { s.packs = s.packs.filter(p => p.id !== id); delete s.cart[id]; }); closeDialog(); toast("Pack removed."); },
  "close-ask": () => { const f = figures(); open("ask", { heading: "Close the day?", text: f.left ? `${plural(f.left, "unsold pack")} will be recorded as discarded and taken off sale. Orders waiting for pickup are kept.` : "There are no unsold packs, so nothing will be recorded as discarded.", yes: "Close the day", act: "close-day" }); },
  "close-day": () => { closeDay(); closeDialog(); toast("Day closed. Leftovers were added to the waste tracker."); },
  "reset-ask": () => open("ask", { heading: "Reset the demo?", text: "All orders and pack changes on this device will be replaced with the starting sample data.", yes: "Reset demo data", act: "reset" }),
  reset: () => { state = seed(); scan = { text: "", result: null }; save(); draw(); closeDialog(); toast("Demo data reset."); }
};

document.addEventListener("click", e => {
  if (e.target === $("#dlg")) return closeDialog(); // click on the dark backdrop
  const b = e.target.closest("[data-act]");
  if (b && ACTIONS[b.dataset.act]) ACTIONS[b.dataset.act](b.dataset.id);
});
document.addEventListener("change", e => { if (e.target.id === "sort") { sort = e.target.value; draw(); $("#sort").focus(); } });
document.addEventListener("input", e => { if (e.target.id === "refInput") scan.text = e.target.value; });
document.addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target, v = Object.fromEntries(new FormData(form));
  if (form.id === "verifyForm") return verify($("#refInput").value);
  if (form.id === "payForm") {
    pending = { buyer: v.buyer.trim() || "Demo Student", role: v.role, pay: v.pay };
    return v.pay === "duitnow" ? open("duitnow") : finishOrder(pending);
  }
  if (form.id === "packForm") {
    const id = form.dataset.id;
    const p = { name: v.name.trim(), desc: v.desc.trim(), contains: v.contains.trim(), img: v.img, cat: v.cat, original: +v.original, price: +v.price, qty: +v.qty, kg: +v.kg, start: v.start, end: v.end };
    const problem = !p.name || !p.desc ? "Enter a name and what is inside." : p.price >= p.original ? "The surplus price must be lower than the full price." : p.end <= p.start ? "The pickup end time must be after the start time." : "";
    if (problem) { form.querySelector(".form-error").textContent = problem; return; }
    update(s => { const old = id && findPack(id); if (old) Object.assign(old, p); else s.packs.unshift({ ...p, id: "own-" + Date.now(), paused: false }); });
    closeDialog();
    toast(id ? "Changes saved." : `${p.name} is now on sale.`);
  }
});
$("#dlg").addEventListener("close", () => { dialog = null; });
window.addEventListener("hashchange", () => {
  if (!location.hash.startsWith("#/") && location.hash) return; // skip link
  closeDialog(); draw(); window.scrollTo(0, 0); $("#main").focus({ preventScroll: true });
});
// Keeps two open windows in step, for example buyer on the left and stall on the right.
window.addEventListener("storage", e => { if (e.key === KEY || e.key === null) { state = load(); draw(); } });

save();
draw();
