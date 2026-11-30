/* Fabric Reference Architectures: data-driven renderer.
   platform.yaml holds the shared Fabric platform, teams, consumers, and cloud services.
   architectures/<industry>.yaml holds sources, agents, use cases, and industry notes. */

const CANVAS_W = 1760;

/* Small line icons, 24x24 viewBox, stroke only */
const ICONS = {
  pipeline: '<path d="M3 7h6v4H3zM15 13h6v4h-6zM9 9h3v6h3"/>',
  stream: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0"/>',
  device: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/>',
  factory: '<path d="M3 21V10l6 4V10l6 4V5h6v16z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mirror: '<path d="M12 3v18M8 7H4v10h4M16 7h4v10h-4"/>',
  app: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 4 4v5.5"/>',
  hub: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  agent: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  ontology: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M11 7l-5 9M13 7l5 9M7.5 18h9"/>',
  graph: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="9" cy="18" r="2.5"/><path d="M8 7l8 1M7 8l1.5 7.5M16.5 10l-6 6"/>',
  model: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  chart: '<path d="M3 20h18M6 16v-5M11 16V7M16 16v-8M21 16v-3"/>',
  catalog: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  domain: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
  lineage: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 12H12l5-6M12 12l5 6"/>',
  lake: '<path d="M2 15c3-2 5 2 8 0s5 2 8 0 3-1 4-1M2 19c3-2 5 2 8 0s5 2 8 0 3-1 4-1M12 3l4 6H8z"/>',
  warehouse: '<path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  function: '<path d="M14 4h-2a3 3 0 0 0-3 3v13M6 11h7M15 13l5 6M20 13l-5 6"/>',
  api: '<path d="M4 12h4l2-5 4 10 2-5h4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 11l7.4-4M8.3 13l7.4 4"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0M12 18l4-6"/>',
  erp: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2z"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
  partner: '<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="8" r="1.5"/>',
  cart: '<path d="M3 4h3l2 11h11l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M16 4a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.app}</svg>`;

const state = { manifest: [], plat: null, explain: {}, details: {}, waf: {}, qs: [], arch: null, industry: null, view: "detailed", sel: null, zoom: 0, index: new Map(), back: false, glossaryQ: "" };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function loadYaml(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return jsyaml.load(await res.text());
}

/* ---------- Index: every clickable thing by id ---------- */
function buildIndex() {
  const idx = new Map();
  const add = (kind, item, extra = {}) => idx.set(item.id, { kind, item, ...extra });
  const P = state.plat;
  P.external_ingestion.forEach((g) => g.items.forEach((i) => add("ext", i, { group: g.group })));
  Object.entries(P.platform).forEach(([sec, s]) => {
    (s.items || []).forEach((i) => add("plat", i, { group: s.title, sec }));
    (s.groups || []).forEach((g) => g.items.forEach((i) => add("plat", i, { group: `${s.title} · ${g.group}`, sec })));
  });
  P.teams.forEach((g) => g.items.forEach((i) => add("team", i, { group: g.group })));
  P.consumers.forEach((g) => g.items.forEach((i) => add("cons", i, { group: g.group })));
  if (state.arch.consumers_extra) state.arch.consumers_extra.items.forEach((i) => add("cons", i, { group: state.arch.consumers_extra.group }));
  P.cloud.forEach((g) => g.items.forEach((i) => add("cloud", i, { group: g.group })));
  state.arch.sources.forEach((g) => g.items.forEach((i) => add("source", i, { group: g.group })));
  state.arch.agents.forEach((u) => add("uc", u, { agent: true }));
  state.arch.use_cases.forEach((u) => add("uc", u));
  state.index = idx;
}
const get = (id) => state.index.get(id);
const wlColor = (wl) => state.plat.workloads[wl]?.color || "var(--pc)";
const selected = () => (state.sel ? get(state.sel)?.item : null);

/* ---------- URL state ---------- */
function readParams() {
  const p = new URLSearchParams(location.search);
  state.industry = p.get("industry") || state.manifest[0].id;
  state.view = p.get("view") === "simple" ? "simple" : "detailed";
  state.sel = p.get("uc");
  state.qs = (p.get("q") || "").split(",").filter(Boolean);
  const t = p.get("theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
}
function writeParams() {
  const p = new URLSearchParams();
  p.set("industry", state.industry);
  p.set("view", state.view);
  if (state.sel) p.set("uc", state.sel);
  if (state.qs.length) p.set("q", state.qs.join(","));
  const t = document.documentElement.dataset.theme;
  if (t) p.set("theme", t);
  history.replaceState(null, "", `?${p}`);
}

/* ---------- Building blocks ---------- */
function tile(item, opts = {}) {
  const color = opts.color || (item.wl ? wlColor(item.wl) : "var(--pc)");
  const sub = opts.sub ?? item.sub;
  const right = item.mode ? `<span class="modes">${item.mode.map((m) => `<i class="mode ${m}" title="${m}"></i>`).join("")}</span>` : "";
  const pv = item.preview ? `<em class="pvt">Preview</em>` : "";
  return `<button class="tile" data-id="${esc(item.id)}" style="--wc:${color}" title="${esc(item.name)}">
    <span class="ic">${icon(item.icon)}</span>
    <span class="tx"><span class="nm">${esc(item.name)}${item.preview ? '<i class="pvdot" title="Preview"></i>' : ""}</span>${sub || pv ? `<span class="sb">${pv}${esc(sub || "")}</span>` : ""}</span>${right}</button>`;
}
function groups(list, cols = "") {
  return list.map((g) => `<div class="grp"><div class="grp-name">${esc(g.group)}</div>
    <div class="tiles ${cols}">${g.items.map((i) => tile(i)).join("")}</div></div>`).join("");
}
function panel(cls, title, ic, body, hint = "") {
  return `<section class="panel ${cls}"><div class="ph"><span class="badge-ic">${icon(ic)}</span><h2>${esc(title)}</h2>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>${body}</section>`;
}

function renderPlatform() {
  const P = state.plat.platform;
  // Phases run left to right like the Microsoft reference architectures.
  const head = (key, n) => `<h3>${n ? `<span class="pn">${n}</span>` : ""}${esc(P[key].title)}</h3><p class="hint">${esc(P[key].hint)}</p>`;
  const tiles = (list, cols = "one") => `<div class="tiles ${cols}">${list.map((i) => tile(i)).join("")}</div>`;
  const sec = (key, cls, n = 0, cols = "one") => `<div class="sec ${cls}">${head(key, n)}${tiles(P[key].items, cols)}</div>`;
  const s = P.store;
  const store = `<div class="sec store">${head("store", 2)}${tiles(s.items)}
    <div class="medallion"><div class="med-label">Medallion · optional pattern</div>${s.medallion.map((m, i) => `${i ? '<span class="to">↓</span>' : ""}<button class="medal ${m.name.toLowerCase()}" data-medal="${i}" title="See an example"><b>${esc(m.name)}</b><span>${esc(m.sub)}</span></button>`).join("")}</div>
    <div class="chips">${s.formats.map((x) => x.learn ? `<a class="chip" href="${esc(x.learn)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : `<span class="chip">${esc(x.name)}</span>`).join("")}</div></div>`;
  const serve = `<div class="sec serve">${head("serve", 4)}${P.serve.groups.map((g) =>
    `<div class="grp"><div class="grp-name">${esc(g.group)}</div>${tiles(g.items, "")}</div>`).join("")}</div>`;
  return `<section class="panel p-plat" id="p-plat">
    <div class="plat-banner"><span class="logo"></span><strong>Microsoft Fabric</strong><span>One SaaS platform for data, analytics, and AI</span></div>
    <div class="plat-grid">${sec("ingest", "ingest", 1)}${store}${sec("process", "process", 3)}${serve}
      <div class="xc-band">${sec("governance", "gov", 0, "auto")}${sec("assist", "assist")}</div></div>
  </section>`;
}

function renderUseCases() {
  const card = (u, agent) => `<button class="uc-card ${agent ? "agent" : ""} ${state.sel === u.id ? "on" : ""}" data-uc="${esc(u.id)}">
    <span class="ar">${esc(agent ? u.type : u.area)}</span><span class="nm">${esc(u.name)}</span><span class="sm">${esc(u.summary)}</span></button>`;
  const a = state.arch;
  return panel("p-uc", a.panel_title || "Agents & business use cases", "target",
    `<div class="uc-wrap ${a.agents.length ? "" : "no-agents"}">
      ${a.agents.length ? `<div><div class="grp-name">Fabric agents</div><div class="uc-grid agents">${a.agents.map((u) => card(u, true)).join("")}</div></div>` : ""}
      <div><div class="grp-name">${esc(a.use_case_label || "Use cases")}</div><div class="uc-grid">${a.use_cases.map((u) => card(u, false)).join("")}</div></div>
    </div>`, "Select one to trace its path");
}

function render() {
  const P = state.plat, A = state.arch;
  const cons = A.consumers_extra ? P.consumers.concat([A.consumers_extra]) : P.consumers;
  const html = [
    `<div class="left">
      ${panel("p-sources", "Sources", "db", groups(A.sources), A.name)}
      ${panel("p-ext", "External ingestion", "plug", groups(P.external_ingestion), "Optional")}
    </div>`,
    renderUseCases(),
    renderPlatform(),
    panel("p-cons", "Consumers", "share", groups(cons, "one"), "Every path keeps permissions"),
    panel("p-teams", "Teams & personas", "users", groups(P.teams), "Who builds and uses it"),
    panel("p-cloud", "Azure & integrations", "cloud", `<div class="tiles three" style="gap:14px">${P.cloud.map((g) =>
      `<div class="grp"><div class="grp-name">${esc(g.group)}</div><div class="tiles one">${g.items.map((i) => tile(i)).join("")}</div></div>`).join("")}</div>`),
    `<svg class="wires" id="wires" aria-hidden="true"><defs>
      <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--wire)"/></marker>
      <marker id="arrh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--hot)"/></marker>
    </defs><g id="wire-g"></g></svg>`,
  ];
  const canvas = $("#canvas");
  canvas.className = `canvas ${state.view === "simple" ? "simple" : ""}`;
  canvas.innerHTML = html.join("");
  document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === state.view));
  renderLegend();
  applyFocus();
  fit();
  writeParams();
}

function renderLegend() {
  const w = state.plat.workloads;
  const keys = ["df", "ol", "de", "dw", "rti", "ds", "db", "iq", "pbi"];
  $("#legend").innerHTML = keys.map((k) => `<span><i style="background:${w[k].color}"></i>${esc(w[k].name)}</span>`).join("")
    + `<span><i class="mode stream" style="border-radius:50%"></i>Stream</span><span><i class="mode batch" style="border-radius:50%"></i>Batch</span><span><i class="mode cdc" style="border-radius:50%"></i>CDC</span>`;
}

/* ---------- Use case focus ---------- */
function pathIds(u) {
  if (u.uses) return new Set([u.id, ...u.uses]);
  const ids = new Set(u.stages.flat());
  // Sources pull in their external ingestion helpers
  u.stages[0].forEach((id) => (get(id)?.item.via || []).forEach((v) => ids.add(v)));
  return ids;
}
// Items whose data lives in OneLake. A path that touches one of them runs through OneLake.
const ONELAKE = ["mirroring", "openmirroring", "shortcut", "lakehouse", "warehouse", "eventhouse", "sqldb", "cosmos"];
const onelakeIds = (u) => [...new Set(u.stages.flat())].filter((id) => ONELAKE.includes(id));
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Ids that belong to a reference architecture. Null for industry examples, where everything is in scope.
function archScope() {
  const a = state.arch;
  if (!a.scope) return null;
  const ids = new Set(a.scope);
  a.sources.forEach((g) => g.items.forEach((i) => { ids.add(i.id); (i.via || []).forEach((v) => ids.add(v)); }));
  a.agents.concat(a.use_cases).forEach((u) => u.stages.flat().forEach((x) => ids.add(x)));
  return ids;
}
function applyFocus() {
  const u = selected();
  const canvas = $("#canvas");
  canvas.classList.toggle("focus", !!u);
  canvas.classList.toggle("team-focus", !!u?.uses);
  const ids = u ? pathIds(u) : null;
  canvas.querySelectorAll(".tile").forEach((el) => el.classList.toggle("on", !!ids && ids.has(el.dataset.id)));
  const store = u?.stages ? onelakeIds(u) : [];
  canvas.querySelector(".sec.store")?.classList.toggle("on", store.length > 0);
  // Medallion is an optional pattern: only paths that refine data through layers light it up
  // Each path names the layers it really uses. A trailing "?" marks a layer the source calls optional.
  const layers = (u?.medallion || []).map((x) => ({ name: x.replace("?", ""), opt: x.endsWith("?") }));
  canvas.querySelector(".medallion")?.classList.toggle("on", layers.length > 0);
  canvas.querySelectorAll(".medallion .medal").forEach((m) => {
    const hit = layers.find((x) => m.classList.contains(x.name));
    m.classList.toggle("on", !!hit && !hit.opt);
    m.classList.toggle("opt", !!hit && hit.opt);
  });
  const scope = archScope();
  // Cross-cutting tiles apply to every path: governance, Copilot, identity, and operations.
  // In a reference architecture, operations the article does not name show as recommended, not out of scope.
  canvas.querySelectorAll(".tile").forEach((el) => {
    const e = get(el.dataset.id), it = e?.item || {};
    const inScope = !scope || scope.has(el.dataset.id) || !!it.always;
    const cross = !!(el.closest(".xc-band") || it.always || it.practice);
    el.classList.toggle("oos", !inScope && !it.practice && e?.kind !== "team");
    el.classList.toggle("rec", !inScope && !!it.practice);
    el.classList.toggle("xc", cross && inScope);
  });
  canvas.querySelector(".xc-band")?.classList.toggle("on", !!u?.stages);
  canvas.querySelector(".p-cloud")?.classList.toggle("xc-on", !!u?.stages);
  canvas.querySelectorAll(".uc-card").forEach((el) => el.classList.toggle("on", el.dataset.uc === state.sel));
  // Quality lens: components that contribute to a selected Well-Architected pillar get one dot per pillar
  const qs = pillars();
  canvas.classList.toggle("lens", qs.length > 0);
  canvas.querySelectorAll(".tile").forEach((el) => {
    el.querySelector(".qdots")?.remove();
    const hits = qs.filter((p) => p.items?.[el.dataset.id]);
    el.classList.toggle("qhit", hits.length > 0);
    if (!hits.length) return;
    el.style.setProperty("--qc", hits.length === 1 ? hits[0].color : "var(--accent)");
    el.insertAdjacentHTML("beforeend", `<span class="qdots" aria-hidden="true">${hits.map((p) => `<i style="background:${p.color}" title="${esc(p.name)}"></i>`).join("")}</span>`);
  });
  renderQbar();
  renderPathbar(u);
}
const cap = (x) => x[0].toUpperCase() + x.slice(1);
const medLabel = (list) => list.map((x) => x.endsWith("?") ? `${cap(x.slice(0, -1))} (optional)` : cap(x)).join(" → ");
function renderPathbar(u) {
  const bar = $("#pathbar");
  const qs = pillars();
  if (!u && qs.length) {
    const ids = new Set(qs.flatMap((p) => Object.keys(p.items || {})).filter((id) => get(id)));
    const notes = qs.reduce((n, p) => n + (state.arch.waf?.[p.id]?.length || 0), 0);
    const lead = qs.length === 1 ? qs[0].summary : `Components that contribute to ${qs.map((p) => p.name).join(", ")}. A dot per pillar shows which.`;
    bar.innerHTML = `<span class="lead">${esc(lead)}</span>
      <button class="q-open" data-quality>${ids.size} components${notes ? ` · ${notes} ${notes === 1 ? "note" : "notes"} from the article` : ""} · details</button>`;
    return;
  }
  if (!u) {
    const src = state.arch.source;
    bar.innerHTML = `<span class="lead">${esc(state.arch.description)}</span>${src ? `<a class="based-on" href="${esc(src.url)}" target="_blank" rel="noopener">Based on: ${esc(src.title)} ↗</a>` : ""}`;
    return;
  }
  if (u.uses) {
    bar.innerHTML = `<span class="uc-name">${esc(u.name)} work with:</span><span class="step">${u.uses.map((id) => `<span class="pill">${esc(get(id)?.item.name || id)}</span>`).join("")}</span><button class="clear" data-uc="">Clear</button>`;
    return;
  }
  const steps = u.stages.map((s) => `<span class="step">${s.map((id) => `<span class="pill">${esc(get(id)?.item.name || id)}</span>`).join("")}${s.some((id) => ONELAKE.includes(id)) ? '<span class="ol-tag">in OneLake</span>' : ""}${s.includes("lakehouse") && u.medallion ? `<span class="ol-tag">${esc(medLabel(u.medallion))}</span>` : ""}</span>`);
  bar.innerHTML = `<span class="uc-name">${esc(u.name)}:</span>${steps.join('<span class="arrow">→</span>')}<button class="clear" data-uc="">Clear</button>`;
}

/* ---------- Wires ---------- */
function drawWires() {
  const canvas = $("#canvas"), g = $("#wire-g");
  if (!canvas || !g) return;
  const scale = currentScale();
  const cr = canvas.getBoundingClientRect();
  const R = (el) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - cr.left) / scale, y: (r.top - cr.top) / scale, w: r.width / scale, h: r.height / scale };
  };
  const out = [];
  const line = (x1, y1, x2, y2, both = false) =>
    out.push(`<path class="flow" d="M${x1},${y1} L${x2},${y2}" marker-end="url(#arr)" ${both ? 'marker-start="url(#arr)"' : ""}/>`);

  // Panel-level flow arrows
  const src = R($(".p-sources")), ext = R($(".p-ext")), plat = R($("#p-plat")), uc = R($(".p-uc")),
    cons = R($(".p-cons")), cloud = R($(".p-cloud"));
  const ySrc = Math.min(src.y + src.h / 2, plat.y + plat.h - 40);
  line(src.x + src.w + 2, ySrc, plat.x - 4, ySrc);
  const yExt = Math.max(Math.min(ext.y + ext.h / 2, plat.y + plat.h - 30), plat.y + 30);
  if (ext.y < plat.y + plat.h) line(ext.x + ext.w + 2, yExt, plat.x - 4, yExt);
  line(src.x + src.w * 0.5, uc.y + uc.h + 3, src.x + src.w * 0.5, src.y - 4, true);
  line(plat.x + plat.w * 0.5, uc.y + uc.h + 3, plat.x + plat.w * 0.5, plat.y - 4, true);
  line(cons.x + cons.w * 0.5, uc.y + uc.h + 3, cons.x + cons.w * 0.5, cons.y - 4, true);
  const yC = Math.min(cons.y + cons.h / 2, plat.y + plat.h - 40);
  line(plat.x + plat.w + 2, yC, cons.x - 4, yC);
  line(plat.x + plat.w * 0.5, plat.y + plat.h + 3, plat.x + plat.w * 0.5, cloud.y - 4, true);
  // Phase arrows: ingest to store, store and process both ways, then serve
  const ph = ["ingest", "store", "process", "serve"].map((k) => canvas.querySelector(`.sec.${k}`)).map((e) => e && R(e));
  if (ph.every(Boolean)) {
    const y = ph[0].y + 16;
    line(ph[0].x + ph[0].w + 2, y, ph[1].x - 3, y);
    line(ph[1].x + ph[1].w + 3, y - 5, ph[2].x - 3, y - 5);
    line(ph[2].x - 3, y + 5, ph[1].x + ph[1].w + 3, y + 5);
    line(ph[2].x + ph[2].w + 2, y, ph[3].x - 3, y);
  }

  // Use case path
  const u = selected();
  if (u?.stages) {
    const el = (id) => canvas.querySelector(`.tile[data-id="${CSS.escape(id)}"]`);
    const link = (a, b) => {
      const A = R(a), B = R(b);
      const ac = { x: A.x + A.w / 2, y: A.y + A.h / 2 }, bc = { x: B.x + B.w / 2, y: B.y + B.h / 2 };
      const dx = bc.x - ac.x, dy = bc.y - ac.y;
      let p1, p2, c1, c2;
      if (Math.abs(dx) > Math.abs(dy) * 0.5 && Math.abs(dx) > 40) {
        const s = Math.sign(dx);
        p1 = { x: s > 0 ? A.x + A.w : A.x, y: ac.y }; p2 = { x: s > 0 ? B.x : B.x + B.w, y: bc.y };
        const k = Math.max(30, Math.abs(p2.x - p1.x) / 2) * s;
        c1 = { x: p1.x + k, y: p1.y }; c2 = { x: p2.x - k, y: p2.y };
      } else {
        const s = Math.sign(dy) || 1;
        p1 = { x: ac.x, y: s > 0 ? A.y + A.h : A.y }; p2 = { x: bc.x, y: s > 0 ? B.y : B.y + B.h };
        const k = Math.max(20, Math.abs(p2.y - p1.y) / 2) * s;
        c1 = { x: p1.x, y: p1.y + k }; c2 = { x: p2.x, y: p2.y - k };
      }
      const d = `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
      out.push(`<path class="hot" d="${d}" marker-end="url(#arrh)"/>`);
      packets.push({ d, at: stage });
    };
    const packets = [];
    let stage = 0;
    for (let i = 0; i < u.stages.length - 1; i++) {
      stage = i;
      for (const a of u.stages[i]) {
        const ea = el(a), ai = get(a);
        if (!ea) continue;
        for (const b of u.stages[i + 1]) {
          const eb = el(b);
          if (!eb) continue;
          // A source only connects to the ingest items it really uses, through its helpers
          if (ai?.kind === "source" && get(b)?.kind === "plat") {
            if (!(ai.item.ingest || []).includes(b)) continue;
            const via = (ai.item.via || []).map(el).filter(Boolean);
            if (via.length) { via.forEach((v) => { link(ea, v); link(v, eb); }); continue; }
          }
          link(ea, eb);
        }
      }
    }
    // Mirroring and shortcuts land data in OneLake: a dashed line into the store phase
    const storeSec = canvas.querySelector(".sec.store");
    if (storeSec) {
      const S = R(storeSec);
      u.stages.forEach((st, i) => st.filter((id) => ONELAKE.includes(id)).forEach((id) => {
        const t = el(id);
        if (!t || storeSec.contains(t)) return;
        const T = R(t);
        const x1 = T.x + T.w, x2 = S.x + 4;
        if (x2 <= x1) return;
        const y = T.y + T.h / 2;
        const d = `M${x1},${y} L${x2},${y}`;
        out.push(`<path class="hot ol" d="${d}" marker-end="url(#arrh)"/>`);
        packets.push({ d, at: i, ol: true });
      }));
    }
    // Moving dots: each step starts when the previous one arrives, then the cycle repeats
    if (!reducedMotion() && packets.length) {
      const step = 0.75, travel = 0.8;
      const first = Math.min(...packets.map((p) => p.at));
      const cycle = (Math.max(...packets.map((p) => p.at)) - first) * step + travel + 1.2;
      const f = (travel / cycle).toFixed(4), f2 = (travel / cycle + 0.001).toFixed(4);
      packets.forEach((p) => {
        const begin = ((p.at - first) * step).toFixed(2);
        out.push(`<circle class="pkt ${p.ol ? "ol" : ""}" r="${p.ol ? 4 : 3.4}" opacity="0">
          <animateMotion path="${p.d}" dur="${cycle}s" begin="${begin}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;${f};1" calcMode="linear"/>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${f};${f2};1" dur="${cycle}s" begin="${begin}s" repeatCount="indefinite"/>
        </circle>`);
      });
    }
  }
  g.innerHTML = out.join("");
}

/* ---------- Zoom and fit ---------- */
function currentScale() {
  const avail = $("#stage").clientWidth - 40;
  const fitScale = Math.min(1, avail / CANVAS_W);
  return Math.max(0.3, Math.min(1.6, fitScale * Math.pow(1.2, state.zoom)));
}
function fit() {
  const canvas = $("#canvas"), sizer = $("#sizer");
  const s = currentScale();
  canvas.style.transform = `scale(${s})`;
  sizer.style.width = `${CANVAS_W * s}px`;
  sizer.style.height = `${canvas.offsetHeight * s}px`;
  requestAnimationFrame(drawWires);
}

/* ---------- Drawer ---------- */
function openDrawer(html, color) {
  const d = $("#drawer");
  $("#drawer-body").innerHTML = html;
  d.style.setProperty("--wc", color || "var(--muted)");
  d.classList.add("open");
  setDocked(true);
  d.setAttribute("aria-hidden", "false");
  $("#close").focus({ preventScroll: true });
}
function closeDrawer() {
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  setDocked(false);
}
// On wide screens the drawer sits beside the map instead of covering it.
function setDocked(on) {
  if (document.body.classList.contains("drawer-open") === on) return;
  document.body.classList.toggle("drawer-open", on);
  fit();
}
const usedIn = (id) => state.arch.agents.concat(state.arch.use_cases).filter((u) => pathIds(u).has(id));
const linkBtns = (ids) => ids.map((id) => `<button data-open="${esc(id)}">${esc(get(id)?.item.name || id)}</button>`).join("");

function showItem(id) {
  const e = get(id);
  if (!e) return;
  state.openId = id;
  const back = state.back ? '<button class="back" data-glossary>← Glossary</button>' : "";
  const it = e.item;
  const ucs = usedIn(id);
  const ucHtml = ucs.length ? `<h4>Paths in ${esc(state.arch.name)}</h4><div class="links">${ucs.map((u) => `<button data-uc="${esc(u.id)}">${esc(u.name)}</button>`).join("")}</div>` : "";
  const learn = it.learn ? `<h4>Learn more</h4><p><a href="${esc(it.learn)}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>` : "";
  const pv = it.preview ? ` <span class="pv">Preview</span>` : "";
  if (e.kind === "source") {
    openDrawer(`<span class="kicker">Source · ${esc(e.group)}</span><h3>${esc(it.name)}</h3><p>${esc(it.summary)}</p>
      <h4>Data out</h4><dl><dt>System</dt><dd>${esc(it.sub)}</dd><dt>Mode</dt><dd>${esc((it.mode || []).join(", "))}</dd>
      ${it.volume ? `<dt>Volume</dt><dd>${esc(it.volume)}</dd>` : ""}${it.interval ? `<dt>Interval</dt><dd>${esc(it.interval)}</dd>` : ""}</dl>
      <h4>Lands in Fabric via</h4><div class="links">${linkBtns(it.ingest || [])}</div>
      ${it.via ? `<h4>Helped by</h4><div class="links">${linkBtns(it.via)}</div>` : ""}${ucHtml}`, "var(--p-sources)");
    return;
  }
  if (e.kind === "team") { showTeam(id); return; }
  const note = state.arch.notes?.[id];
  const wl = it.wl ? state.plat.workloads[it.wl]?.name : "";
  const x = state.explain.items?.[id] || {};
  const flow = x.in || x.out ? `<div class="io">${x.in ? `<span class="io-box">${esc(x.in)}</span><span class="io-arrow">→</span>` : ""}<span class="io-box me">${esc(it.name)}</span>${x.out ? `<span class="io-arrow">→</span><span class="io-box">${esc(x.out)}</span>` : ""}</div>` : "";
  const tabs = [];
  if (x.example) tabs.push(["Example", `<p>${esc(x.example)}</p>`]);
  if (x.code) tabs.push(["Code", `<div class="code"><span class="lang">${esc(x.code.lang)}</span><pre><code>${esc(x.code.text.trimEnd())}</code></pre><button class="copy" data-copy>Copy</button></div>`]);
  if (note) tabs.push([`In ${state.arch.name}`, `<p>${esc(note)}</p>`]);
  if (it.summary && x.plain) tabs.push(["Details", `<p>${esc(it.summary)}</p>`]);
  const tabHtml = tabs.length ? `<div class="tabs" role="tablist">${tabs.map(([t], i) => `<button role="tab" data-tab="${i}" aria-selected="${i === 0}">${esc(t)}</button>`).join("")}</div>
    ${tabs.map(([, h], i) => `<div class="tabp" data-p="${i}" ${i ? "hidden" : ""}>${h}</div>`).join("")}` : "";
  const deep = detailHtml(id, it, wl);
  const teams = teamsUsing(id);
  const teamHtml = teams.length ? `<h4>Used by</h4><div class="links">${teams.map((t) => `<button data-team="${esc(t.id)}">${esc(t.name)}</button>`).join("")}</div>` : "";
  openDrawer(`${back}<span class="kicker">${esc(wl || e.group)}</span><h3>${esc(it.name)}${pv}</h3>
    ${x.plain ? `<p class="plain">${esc(x.plain)}</p>` : it.summary ? `<p class="plain">${esc(it.summary)}</p>` : ""}
    ${scopeNote(id)}${flow}${deep}${qualityHtml(id)}${tabHtml ? `<h4>Examples & context</h4>${tabHtml}` : ""}${teamHtml}${ucHtml}${learn}`, it.wl ? wlColor(it.wl) : "var(--p-teams)");
}
// Selected pillars, always in framework order
const pillars = () => (state.waf.pillars || []).filter((p) => state.qs.includes(p.id));
function renderQbar() {
  const all = state.waf.pillars || [];
  $("#qbar").innerHTML = all.length ? `<span class="q-label">Quality lens</span>${all.map((p) =>
    `<button class="q-chip" data-qp="${esc(p.id)}" aria-pressed="${state.qs.includes(p.id)}" style="--qc:${p.color}" title="${esc(p.name)}"><i></i>${esc(p.short || p.name)}</button>`).join("")}
    ${state.qs.length ? `<button class="q-clear" data-qp="">Clear</button>` : '<span class="q-hint">Select one or more Well-Architected pillars</span>'}` : "";
}
const learnLink = (url, label = "Microsoft Learn") => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : "";
// How a component supports each Well-Architected pillar. The active lens comes first.
function qualityHtml(id) {
  // With pillars selected, show only those. Without a selection, show every pillar.
  const list = (state.qs.length ? pillars() : state.waf.pillars || []).filter((p) => p.items?.[id]);
  if (!list.length) return "";
  return `<h4>Quality · Well-Architected</h4>${list.map((p) => {
    const x = p.items[id];
    return `<div class="q-item" style="--qc:${p.color}"><b>${esc(p.name)}</b><p>${esc(x.how)}</p>
      ${x.config?.length ? `<ul>${x.config.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}${x.learn ? `<p class="q-src">${learnLink(x.learn)}</p>` : ""}</div>`;
  }).join("")}`;
}
function showQuality() {
  const qs = pillars();
  if (!qs.length) return;
  state.back = false;
  const a = state.arch;
  const block = (q) => {
    const notes = a.waf?.[q.id] || [];
    const comps = Object.keys(q.items || {}).filter((id) => get(id));
    return `<section class="q-pillar" style="--qc:${q.color}"><h3 class="q-h">${esc(q.name)}</h3><p class="plain">${esc(q.summary)}</p>
    ${notes.length ? `<h4>In ${esc(a.name)}</h4><ul class="q-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>${a.source ? `<p class="q-src">From the article: ${learnLink(a.source.url, a.source.title)}</p>` : ""}` : ""}
    <h4>Components that contribute</h4><div class="links">${linkBtns(comps)}</div>
    <h4>Platform settings</h4>${(q.platform || []).map((x) => `<div class="q-item"><b>${esc(x.area)}</b><p>${esc(x.text)}</p>${x.learn ? `<p class="q-src">${learnLink(x.learn)}</p>` : ""}</div>`).join("")}
    ${q.tradeoffs?.length ? `<h4>Tradeoffs</h4><ul class="q-notes trade">${q.tradeoffs.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    <p class="q-src">${learnLink(q.learn, `Well-Architected: ${q.name} for Fabric`)}</p></section>`;
  };
  openDrawer(`<span class="kicker">Quality lens · Well-Architected</span>${qs.length > 1 ? `<h3>${qs.length} pillars</h3>` : ""}${qs.map(block).join("")}`, qs[0].color);
}
function scopeNote(id) {
  const scope = archScope();
  const it = get(id)?.item || {};
  if (!scope || scope.has(id) || it.always) return "";
  if (it.practice) return `<p class="oos-note">Not named in the ${esc(state.arch.name)} article, but recommended for every Fabric platform.</p>`;
  return `<p class="oos-note">Not part of the ${esc(state.arch.name)} reference architecture. Shown for context.</p>`;
}
// Deeper sections from details.yaml: fact sheet, how it works, when to use, tips and pitfalls.
function detailHtml(id, it, wl) {
  const d = state.details?.[id];
  if (!d) return "";
  const facts = Object.entries(d.facts || {});
  const rows = [];
  if (wl) rows.push(["Workload", wl]);
  if (it.preview && !d.facts?.Status) rows.push(["Status", "Preview"]);
  rows.push(...facts.map(([k, v]) => [k.replace(/_/g, " "), v]));
  const factHtml = rows.length ? `<section class="dx facts"><h4>Fact sheet</h4><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>` : "";
  const how = d.how || [];
  const howHtml = how.length ? `<section class="dx"><h4>How it works</h4><div class="stepper" data-at="0">
    <ol class="steps">${how.map((_, i) => `<li><button data-step="${i}" aria-label="Step ${i + 1}" aria-current="${i === 0}">${i + 1}</button></li>`).join("")}</ol>
    <div class="step-body">${how.map((h, i) => `<p data-sp="${i}" ${i ? "hidden" : ""}>${esc(h)}</p>`).join("")}</div>
    <div class="step-nav"><button data-step="prev" disabled>← Back</button><span class="step-n">1 / ${how.length}</span><button data-step="next">Next →</button></div>
  </div></section>` : "";
  const alt = (a) => (a && get(a) ? ` <button class="alt" data-open="${esc(a)}">Use ${esc(get(a).item.name)}</button>` : "");
  const useHtml = d.use || d.avoid ? `<section class="dx"><h4>When to use it</h4><div class="fit">
    ${d.use ? `<div class="fit-col yes"><span class="fit-h">Good fit</span><ul>${d.use.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></div>` : ""}
    ${d.avoid ? `<div class="fit-col no"><span class="fit-h">Look elsewhere when</span><ul>${d.avoid.map((a) => `<li>${esc(a.text || a)}${alt(a.alt)}</li>`).join("")}</ul></div>` : ""}
  </div></section>` : "";
  const tipHtml = d.tips || d.traps ? `<section class="dx"><h4>Tips & pitfalls</h4><ul class="tips">
    ${(d.tips || []).map((t) => `<li class="tip"><span class="tag">Tip</span>${esc(t)}</li>`).join("")}
    ${(d.traps || []).map((t) => `<li class="trap"><span class="tag">Watch out</span>${esc(t)}</li>`).join("")}
  </ul></section>` : "";
  return factHtml + howHtml + useHtml + tipHtml;
}
function goStep(st, to) {
  const n = st.querySelectorAll("[data-sp]").length;
  const at = Math.max(0, Math.min(n - 1, to));
  st.dataset.at = at;
  st.querySelectorAll(".steps [data-step]").forEach((b, i) => { b.setAttribute("aria-current", i === at); b.classList.toggle("done", i < at); });
  st.querySelectorAll("[data-sp]").forEach((p, i) => (p.hidden = i !== at));
  st.querySelector('[data-step="prev"]').disabled = at === 0;
  st.querySelector('[data-step="next"]').disabled = at === n - 1;
  st.querySelector(".step-n").textContent = `${at + 1} / ${n}`;
}
const teamsUsing = (id) => state.plat.teams.flatMap((g) => g.items).filter((t) => (t.uses || []).includes(id));
function showTeam(id) {
  const t = get(id)?.item;
  if (!t) return;
  const byKind = {};
  (t.uses || []).forEach((u) => {
    const e = get(u);
    if (!e) return;
    const k = e.kind === "plat" ? "In Fabric" : e.kind === "cons" ? "Consumes through" : "Around Fabric";
    (byKind[k] ||= []).push(u);
  });
  const ucs = state.arch.agents.concat(state.arch.use_cases).filter((u) => u.stages.flat().some((x) => (t.uses || []).includes(x)));
  openDrawer(`<span class="kicker">Team · ${esc(get(id).group)}</span><h3>${esc(t.name)}</h3><p class="plain">${esc(t.summary || "")}</p>
    <p class="hint-line">Their components are highlighted on the map.</p>
    ${Object.entries(byKind).map(([k, ids]) => `<h4>${esc(k)}</h4><div class="links">${linkBtns(ids)}</div>`).join("")}
    ${ucs.length ? `<h4>Paths in ${esc(state.arch.name)}</h4><div class="links">${ucs.map((u) => `<button data-uc="${esc(u.id)}">${esc(u.name)}</button>`).join("")}</div>` : ""}`, "var(--p-teams)");
}

/* ---------- Medallion demo ---------- */
function showMedallion(i = 0) {
  const d = state.explain.medallion_demo;
  const st = d.stages[i];
  const bad = new Set(st.bad || []);
  openDrawer(`${state.back ? '<button class="back" data-glossary>← Glossary</button>' : ""}<span class="kicker">OneLake · concept</span><h3>Medallion architecture</h3>
    <p class="plain">Data gets better in three steps. Click a layer to see the same orders at each stage.</p>
    <div class="tabs medal-tabs" role="tablist">${d.stages.map((s, j) => `<button role="tab" class="m-${s.name.toLowerCase()}" data-medal="${j}" aria-selected="${j === i}">${esc(s.name)}</button>`).join('<span class="io-arrow">→</span>')}</div>
    <p>${esc(st.note)}</p>
    <div class="tbl-wrap"><table class="demo"><thead><tr>${st.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${st.rows.map((row, r) => `<tr class="${bad.has(r) ? "bad" : ""}">${row.map((c) => `<td>${c === "" ? '<em class="null">empty</em>' : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${bad.size ? '<p class="hint-line"><span class="bad-key"></span> Rows that the next step removes.</p>' : ""}
    <h4>Which Fabric parts do this</h4><div class="links">${linkBtns(["lakehouse", "notebook", "mlv", "dbt", "dataflow"])}</div>`, "#0f8f7e");
}

/* ---------- Glossary ---------- */
function glossaryEntries() {
  const out = (state.explain.terms || []).map((t) => ({ name: t.term, text: t.def, see: t.see, kind: "Concept" }));
  state.index.forEach((e, id) => {
    if (!["plat", "ext", "cons", "cloud"].includes(e.kind)) return;
    const x = state.explain.items?.[id];
    out.push({ name: e.item.name, text: x?.plain || e.item.summary || "", id, kind: e.kind === "plat" ? "Fabric" : e.kind === "ext" ? "External" : e.kind === "cons" ? "Consumer" : "Azure", color: e.item.wl ? wlColor(e.item.wl) : "" });
  });
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
function glossaryList(q = "") {
  const k = q.trim().toLowerCase();
  const rows = glossaryEntries().filter((g) => !k || g.name.toLowerCase().includes(k) || g.text.toLowerCase().includes(k));
  if (!rows.length) return `<p class="hint-line">No match for "${esc(q)}".</p>`;
  let letter = "";
  return rows.map((g) => {
    const L = g.name[0].toUpperCase();
    const head = L !== letter ? `<div class="gl-letter">${esc((letter = L))}</div>` : "";
    const attr = g.id ? `data-open="${esc(g.id)}" data-back="1"` : g.see === "medallion" ? `data-medal="0" data-back="1"` : "";
    const tag = `<span class="gl-tag" ${g.color ? `style="--wc:${g.color}"` : ""}>${esc(g.kind)}</span>`;
    return `${head}<div class="gl-item">${attr ? `<button class="gl-name" ${attr}>${esc(g.name)} ›</button>` : `<span class="gl-name">${esc(g.name)}</span>`}${tag}<p>${esc(g.text)}</p></div>`;
  }).join("");
}
function showGlossary(q = state.glossaryQ || "") {
  state.back = false;
  openDrawer(`<span class="kicker">Reference</span><h3>Glossary</h3>
    <p class="plain">Every component on the map plus the concepts behind it, in plain words.</p>
    <input id="gl-q" class="gl-q" type="search" placeholder="Search, for example shortcut or CDC" value="${esc(q)}" autocomplete="off" aria-label="Search the glossary">
    <div id="gl-list">${glossaryList(q)}</div>`, "var(--accent)");
  const input = $("#gl-q");
  input.addEventListener("input", () => { state.glossaryQ = input.value; $("#gl-list").innerHTML = glossaryList(input.value); });
}
function flash(id) {
  const t = $(`#canvas .tile[data-id="${CSS.escape(id)}"]`);
  if (!t) return;
  t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
}
function showUseCase(id) {
  const u = get(id)?.item;
  if (!u) return;
  const steps = u.stages.map((s) => `<li>${s.map((x) => `<button data-open="${esc(x)}" class="lnk">${esc(get(x)?.item.name || x)}</button>`).join("")}</li>`).join("");
  openDrawer(`<span class="kicker">${esc(u.type || u.area)}</span><h3>${esc(u.name)}</h3><p>${esc(u.summary)}</p>
    <h4>Path through Fabric</h4><ol>${steps}</ol>`, "var(--p-uc)");
}

/* ---------- Events ---------- */
function select(id) {
  state.sel = id || null;
  applyFocus();
  drawWires();
  writeParams();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, .tile");
  if (!b) return;
  if (b.dataset.view) { state.view = b.dataset.view; render(); return; }
  if ("quality" in b.dataset) { showQuality(); return; }
  if ("qp" in b.dataset) {
    const id = b.dataset.qp;
    state.qs = !id ? [] : state.qs.includes(id) ? state.qs.filter((x) => x !== id) : state.qs.concat(id);
    applyFocus();
    writeParams();
    // Keep an open details panel in sync with the selected pillars
    if ($("#drawer").classList.contains("open")) {
      if ($("#drawer-body .q-pillar")) state.qs.length ? showQuality() : closeDrawer();
      else if (state.openId && $("#drawer-body .q-item, #drawer-body h3")) showItem(state.openId);
    }
    return;
  }
  if (b.dataset.zoom !== undefined) {
    const z = Number(b.dataset.zoom);
    state.zoom = z === 0 ? 0 : state.zoom + z;
    fit();
    return;
  }
  if (b.id === "theme") {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    writeParams();
    return;
  }
  if (b.id === "close") { closeDrawer(); return; }
  if (b.id === "glossary" || "glossary" in b.dataset) { showGlossary(); return; }
  if (b.dataset.tab !== undefined) {
    const d = b.closest(".drawer");
    d.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-selected", t === b));
    d.querySelectorAll(".tabp").forEach((p) => (p.hidden = p.dataset.p !== b.dataset.tab));
    return;
  }
  if (b.dataset.step !== undefined) {
    const st = b.closest(".stepper");
    const at = Number(st.dataset.at);
    goStep(st, b.dataset.step === "prev" ? at - 1 : b.dataset.step === "next" ? at + 1 : Number(b.dataset.step));
    return;
  }
  if ("copy" in b.dataset) {
    navigator.clipboard?.writeText(b.parentElement.querySelector("code").innerText).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1200); }).catch(() => {});
    return;
  }
  if (b.dataset.medal !== undefined) {
    if (b.dataset.back) state.back = true;
    else if (!b.closest(".drawer")) state.back = false;
    showMedallion(Number(b.dataset.medal));
    return;
  }
  if (b.dataset.team) {
    select(b.dataset.team);
    state.back = false;
    showTeam(b.dataset.team);
    return;
  }
  if ("uc" in b.dataset) {
    const id = b.dataset.uc;
    const inDrawer = !!b.closest(".drawer");
    select(id === state.sel && !inDrawer ? null : id);
    if (id && (b.classList.contains("uc-card") || inDrawer)) showUseCase(id);
    if (!id) closeDrawer();
    return;
  }
  if (b.dataset.open) {
    state.back = !!b.dataset.back || (state.back && !!b.closest(".drawer"));
    showItem(b.dataset.open);
    flash(b.dataset.open);
    return;
  }
  if (b.dataset.id) {
    state.back = false;
    const id = b.dataset.id;
    if (get(id)?.kind === "team") {
      const on = state.sel !== id;
      select(on ? id : null);
      if (on) showTeam(id); else closeDrawer();
      return;
    }
    showItem(id);
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
window.addEventListener("resize", () => requestAnimationFrame(fit));
$("#industry").addEventListener("change", async (e) => {
  state.industry = e.target.value;
  state.sel = null;
  await loadIndustry();
});

async function loadIndustry() {
  state.arch = await loadYaml(`architectures/${state.industry}.yaml`);
  buildIndex();
  if (state.sel && !get(state.sel)) state.sel = null;
  closeDrawer();
  render();
}

async function init() {
  try {
    const [manifest, plat, explain, details, waf] = await Promise.all([
      fetch("architectures/manifest.json", { cache: "no-store" }).then((r) => r.json()),
      loadYaml("platform.yaml"),
      loadYaml("explain.yaml"),
      loadYaml("details.yaml").catch(() => ({})),
      loadYaml("waf.yaml").catch(() => ({})),
    ]);
    state.manifest = manifest;
    state.plat = plat;
    state.explain = explain || {};
    state.details = details || {};
    state.waf = waf || {};
    readParams();
    state.qs = state.qs.filter((id) => state.waf.pillars?.some((p) => p.id === id));
    if (!manifest.some((m) => m.id === state.industry)) state.industry = manifest[0].id;
    const opt = (m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`;
    const groupsOrder = [...new Set(manifest.map((m) => m.group || ""))];
    $("#industry").innerHTML = groupsOrder.map((g) => g ? `<optgroup label="${esc(g)}">${manifest.filter((m) => m.group === g).map(opt).join("")}</optgroup>` : manifest.filter((m) => !m.group).map(opt).join("")).join("");
    $("#industry").value = state.industry;
    await loadIndustry();
    if (document.fonts) document.fonts.ready.then(fit);
  } catch (err) {
    $("#canvas").innerHTML = `<p style="padding:20px">Could not load data: ${esc(err.message)}. Serve this folder over HTTP, not file://.</p>`;
    console.error(err);
  }
}
init();
