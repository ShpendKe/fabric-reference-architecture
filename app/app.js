/* Fabric Reference Architectures: data-driven renderer.
   Each industry is one YAML file in architectures/. Shared Fabric
   building blocks live in components.yaml. */

const WORKLOAD_COLOR = {
  "Data Factory": "--w-datafactory",
  "OneLake": "--w-onelake",
  "Real-Time Intelligence": "--w-rti",
  "Data Engineering": "--w-de",
  "Data Warehouse": "--w-dw",
  "Data Science": "--w-ds",
  "Power BI": "--w-pbi",
  "Databases": "--w-db",
};
const colorOf = (workload) => `var(${WORKLOAD_COLOR[workload] || "--w-x"})`;

const state = {
  manifest: [],
  lib: null,          // components.yaml
  arch: null,         // current scenario
  scenario: null,
  view: "detailed",
  uc: null,
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function loadYaml(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return jsyaml.load(await res.text());
}

/* URL state */
function readParams() {
  const p = new URLSearchParams(location.search);
  state.scenario = p.get("industry") || state.manifest[0].id;
  state.view = p.get("view") === "simple" ? "simple" : "detailed";
  state.uc = p.get("uc");
  const theme = p.get("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
}
function writeParams() {
  const p = new URLSearchParams();
  p.set("industry", state.scenario);
  p.set("view", state.view);
  if (state.uc) p.set("uc", state.uc);
  const t = document.documentElement.dataset.theme;
  if (t) p.set("theme", t);
  history.replaceState(null, "", `?${p}`);
}

/* Lookups */
const compById = (id) => state.lib.components.find((c) => c.id === id);
const sourceById = (id) => {
  for (const g of state.arch.sources) for (const t of g.tiles) if (t.id === id) return { ...t, group: g.group };
  return null;
};
const activePath = () => {
  const uc = state.arch.use_cases.find((u) => u.id === state.uc);
  return uc ? new Set(uc.path) : null;
};

/* Rendering */
function render() {
  const { arch, lib, view } = state;
  $("#title").textContent = arch.name;
  $("#desc").textContent = arch.description;
  document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));

  // Use case chips
  const chips = [`<button class="chip" data-uc="" aria-pressed="${!state.uc}">All components</button>`]
    .concat(arch.use_cases.map((u) => `<button class="chip" data-uc="${esc(u.id)}" aria-pressed="${state.uc === u.id}">${esc(u.name)}</button>`));
  $("#usecases").innerHTML = chips.join("");
  const uc = arch.use_cases.find((u) => u.id === state.uc);
  $("#uc-summary").textContent = uc ? uc.summary : "Pick a use case to trace its path through Fabric.";

  // Columns
  const used = Object.keys(arch.platform || {});
  const html = [renderSources()];
  for (const layer of lib.layers) {
    const comps = lib.components.filter((c) => c.layer === layer.id && used.includes(c.id));
    const tiles = comps.map((c) => componentTile(c)).join("");
    const body = layer.id === "store"
      ? `<div class="store-box"><span class="lbl">OneLake · Delta Parquet</span>${tiles}</div>`
      : tiles;
    html.push(`<div class="col ${layer.id}" data-layer="${layer.id}">
      <div class="col-head"><h3>${esc(layer.name)}</h3><p>${esc(layer.hint)}</p></div>${body}</div>`);
  }
  const diagram = $("#diagram");
  diagram.querySelectorAll(".col").forEach((n) => n.remove());
  diagram.insertAdjacentHTML("beforeend", html.join(""));

  // Governance band
  $("#gov").innerHTML = `<span class="gov-label">Govern & operate</span>` +
    lib.governance.map((g) => `<button class="tile" data-gov="${esc(g.id)}" style="--wc:var(--w-onelake)"><span class="name">${esc(g.name)}</span></button>`).join("");

  applyFocus();
  requestAnimationFrame(drawWires);
  writeParams();
}

function renderSources() {
  const groups = state.arch.sources.map((g) => {
    if (state.view === "simple") {
      const ids = g.tiles.map((t) => t.id).join(" ");
      return `<button class="tile" data-group="${esc(g.group)}" data-ids="${esc(ids)}">
        <span class="name">${esc(g.group)}</span>
        <span class="meta">${g.tiles.map((t) => esc(t.name)).join(" · ")}</span></button>`;
    }
    return `<div class="group"><div class="group-name">${esc(g.group)}</div>${g.tiles.map(sourceTile).join("")}</div>`;
  });
  return `<div class="col sources" data-layer="sources">
    <div class="col-head"><h3>Sources</h3><p>Systems this industry runs on</p></div>${groups.join("")}</div>`;
}

function sourceTile(t) {
  const badges = (t.mode || []).map((m) => `<span class="badge ${m}">${m}</span>`).join("");
  return `<button class="tile" data-source="${esc(t.id)}" data-ids="${esc(t.id)}">
    <span class="name">${esc(t.name)}</span>
    <span class="meta">${esc(t.category)}</span>
    <span class="badges">${badges}<span class="badge">${esc(t.interval)}</span></span></button>`;
}

function componentTile(c) {
  const note = state.view === "detailed" ? `<span class="note">${esc(state.arch.platform[c.id])}</span>` : "";
  return `<button class="tile" data-comp="${esc(c.id)}" data-ids="${esc(c.id)}" style="--wc:${colorOf(c.workload)}">
    <span class="name">${esc(c.name)}</span>
    <span class="meta">${esc(c.workload)}</span>${note}</button>`;
}

function applyFocus() {
  const path = activePath();
  const diagram = $("#diagram");
  diagram.classList.toggle("focus", !!path);
  diagram.querySelectorAll(".tile[data-ids]").forEach((el) => {
    const on = path && el.dataset.ids.split(" ").some((id) => path.has(id));
    el.classList.toggle("on", !!on);
    el.classList.toggle("dim", !!path && !on);
  });
}

/* Wires: sources to their ingest route, and the use case path between layers */
function drawWires() {
  const svg = $("#wires");
  const box = $("#diagram").getBoundingClientRect();
  if (getComputedStyle(svg).display === "none") return;
  const path = activePath();
  const anchor = (el, side) => {
    const r = el.getBoundingClientRect();
    return { x: (side === "r" ? r.right : r.left) - box.left, y: r.top + r.height / 2 - box.top };
  };
  const curve = (a, b) => {
    const dx = Math.max(18, (b.x - a.x) / 2);
    return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
  };
  const tileFor = (id) => $(`#diagram .tile[data-comp="${id}"]`);
  const out = [];

  // Source to ingest
  $("#diagram").querySelectorAll(".col.sources .tile").forEach((el) => {
    const ids = el.dataset.ids.split(" ");
    const targets = new Set(ids.flatMap((id) => sourceById(id)?.ingest || []));
    for (const t of targets) {
      const to = tileFor(t);
      if (!to) continue;
      const hot = path && ids.some((id) => path.has(id)) && path.has(t);
      out.push(`<path class="${hot ? "hot" : ""}" d="${curve(anchor(el, "r"), anchor(to, "l"))}"/>`);
    }
  });

  // Layer to layer, only for the selected use case
  if (path) {
    const layers = state.lib.layers.map((l) => [...$("#diagram").querySelectorAll(`.col.${l.id} .tile[data-comp]`)].filter((el) => path.has(el.dataset.comp)));
    for (let i = 0; i < layers.length - 1; i++) {
      for (const a of layers[i]) for (const b of layers[i + 1]) {
        out.push(`<path class="hot" d="${curve(anchor(a, "r"), anchor(b, "l"))}"/>`);
      }
    }
  }
  // Draw cold wires first so hot ones sit on top
  out.sort((a, b) => a.includes("hot") - b.includes("hot"));
  svg.innerHTML = out.join("");
}

/* Drawer */
function openDrawer(html, color) {
  const d = $("#drawer");
  $("#drawer-body").innerHTML = html;
  d.style.setProperty("--wc", color || "var(--muted)");
  d.classList.add("open");
  d.setAttribute("aria-hidden", "false");
  $("#close").focus();
}
function closeDrawer() {
  const d = $("#drawer");
  d.classList.remove("open");
  d.setAttribute("aria-hidden", "true");
}
const usedIn = (id) => state.arch.use_cases.filter((u) => u.path.includes(id));
const ucLinks = (id) => {
  const list = usedIn(id);
  return list.length ? `<h4>Use cases</h4><div class="links">${list.map((u) => `<button data-uc="${esc(u.id)}">${esc(u.name)}</button>`).join("")}</div>` : "";
};

function showSource(id) {
  const t = sourceById(id);
  const ingest = (t.ingest || []).map((c) => `<button data-comp="${esc(c)}">${esc(compById(c)?.name || c)}</button>`).join("");
  openDrawer(`<span class="kicker">Source · ${esc(t.group)}</span>
    <h3>${esc(t.name)}</h3>
    <p>${esc(t.summary)}</p>
    <h4>Data out</h4>
    <dl><dt>Type</dt><dd>${esc(t.category)}</dd>
      <dt>Mode</dt><dd>${esc((t.mode || []).join(", "))}</dd>
      <dt>Volume</dt><dd>${esc(t.volume)}</dd>
      <dt>Interval</dt><dd>${esc(t.interval)}</dd></dl>
    <h4>Lands in Fabric via</h4><div class="links">${ingest}</div>
    ${ucLinks(id)}`);
}

function showComponent(id) {
  const c = compById(id);
  openDrawer(`<span class="kicker">${esc(c.workload)}</span>
    <h3>${esc(c.name)}</h3>
    <p>${esc(c.summary)}</p>
    <h4>In ${esc(state.arch.name.toLowerCase())}</h4>
    <p>${esc(state.arch.platform[id])}</p>
    ${ucLinks(id)}
    <h4>Learn more</h4>
    <p><a href="${esc(c.learn)}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>`, colorOf(c.workload));
}

function showGov(id) {
  const g = state.lib.governance.find((x) => x.id === id);
  openDrawer(`<span class="kicker">Govern & operate</span>
    <h3>${esc(g.name)}</h3><p>${esc(g.summary)}</p>
    <h4>Learn more</h4>
    <p><a href="${esc(g.learn)}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>`, "var(--w-onelake)");
}

/* Events */
function selectUseCase(id) {
  state.uc = id || null;
  render();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.view) { state.view = b.dataset.view; render(); return; }
  if (b.id === "theme") {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "light" : "dark";
    writeParams();
    return;
  }
  if (b.id === "close") { closeDrawer(); return; }
  if ("uc" in b.dataset) { selectUseCase(b.dataset.uc); return; }
  if (b.dataset.source) return showSource(b.dataset.source);
  if (b.dataset.comp) return showComponent(b.dataset.comp);
  if (b.dataset.gov) return showGov(b.dataset.gov);
  if (b.dataset.group) {
    // Simplified view: a group click switches to detailed to show its systems
    state.view = "detailed";
    render();
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
window.addEventListener("resize", () => requestAnimationFrame(drawWires));

$("#scenario").addEventListener("change", async (e) => {
  state.scenario = e.target.value;
  state.uc = null;
  await loadScenario();
});

async function loadScenario() {
  state.arch = await loadYaml(`architectures/${state.scenario}.yaml`);
  if (state.uc && !state.arch.use_cases.some((u) => u.id === state.uc)) state.uc = null;
  closeDrawer();
  render();
}

async function init() {
  try {
    const [manifest, lib] = await Promise.all([
      fetch("architectures/manifest.json", { cache: "no-store" }).then((r) => r.json()),
      loadYaml("components.yaml"),
    ]);
    state.manifest = manifest;
    state.lib = lib;
    readParams();
    if (!manifest.some((m) => m.id === state.scenario)) state.scenario = manifest[0].id;
    $("#scenario").innerHTML = manifest.map((m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join("");
    $("#scenario").value = state.scenario;
    await loadScenario();
  } catch (err) {
    $("#diagram").innerHTML = `<p>Could not load data: ${esc(err.message)}. Serve this folder over HTTP, not file://.</p>`;
  }
}
init();
