#!/usr/bin/env python3
"""Validate the YAML content in app/ before it is deployed.

Checks:
  1. Every YAML file parses with a strict YAML 1.1 parser (PyYAML) and has no duplicate keys.
  2. Required fields exist on every component, source, use case, agent, team, and pillar.
  3. Every id that is referenced (stages, ingest, via, scope, uses, notes, details, explain, waf)
     resolves to a known component, and every component id is unique.
  4. architectures/manifest.json and the architecture files match.

Usage: python3 scripts/validate_yaml.py [app-dir]
Exits with 1 and lists every problem when a check fails.
"""

import json
import re
import sys
from pathlib import Path

import yaml

APP = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "app")
errors: list[str] = []


def err(where: str, msg: str) -> None:
    errors.append(f"{where}: {msg}")


class StrictLoader(yaml.SafeLoader):
    """SafeLoader that rejects duplicate keys instead of keeping the last one."""


def _mapping(loader, node, deep=False):
    seen = set()
    for key_node, _ in node.value:
        key = loader.construct_object(key_node, deep=deep)
        if key in seen:
            raise yaml.constructor.ConstructorError(
                None, None, f"duplicate key {key!r}", key_node.start_mark)
        seen.add(key)
    return loader.construct_mapping(node, deep)


StrictLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, _mapping)


def load(path: Path):
    rel = path.relative_to(APP)
    try:
        data = yaml.load(path.read_text(encoding="utf-8"), Loader=StrictLoader)
    except yaml.YAMLError as e:
        err(str(rel), f"YAML parse error\n{e}")
        return None
    if not isinstance(data, dict):
        err(str(rel), "top level must be a mapping")
        return None
    return data


def require(where: str, obj, fields) -> None:
    if not isinstance(obj, dict):
        err(where, f"expected a mapping, got {type(obj).__name__}")
        return
    for f in fields:
        v = obj.get(f)
        if v is None or v == "" or v == {}:
            err(where, f"missing required field '{f}'")


def as_list(where: str, value, what: str) -> list:
    if value is None:
        return []
    if not isinstance(value, list):
        err(where, f"'{what}' must be a list")
        return []
    return value


def groups_items(where: str, groups) -> list:
    """Yield (where, item) for a list of { group, items } blocks."""
    out = []
    for gi, g in enumerate(as_list(where, groups, "groups")):
        gw = f"{where}[{gi}]"
        require(gw, g, ["group", "items"])
        if isinstance(g, dict):
            for ii, it in enumerate(as_list(gw, g.get("items"), "items")):
                out.append((f"{gw}.items[{ii}] ({it.get('id', '?') if isinstance(it, dict) else '?'})", it))
    return out


# ---------- platform.yaml ----------

COMPONENT = ["id", "name", "icon", "wl", "summary"]
known: dict[str, str] = {}  # id -> where it is defined (platform-wide)


def define(where: str, item, ids: dict[str, str]) -> None:
    if not isinstance(item, dict) or not isinstance(item.get("id"), str):
        return
    i = item["id"]
    if i in ids:
        err(where, f"duplicate id '{i}' (also defined at {ids[i]})")
    else:
        ids[i] = where


def icons_in_app() -> set[str]:
    src = (APP / "app.js").read_text(encoding="utf-8")
    block = re.search(r"const ICONS = \{(.*?)\n\};", src, re.S)
    return set(re.findall(r"^\s{2}([a-z0-9_]+):", block.group(1), re.M)) if block else set()


ICONS = icons_in_app()
if not ICONS:
    err("app.js", "could not find the ICONS map, icon names are not checked")


def check_component(where: str, it, required=COMPONENT, workloads=None) -> None:
    require(where, it, required)
    if not isinstance(it, dict):
        return
    if ICONS and it.get("icon") and it["icon"] not in ICONS:
        err(where, f"unknown icon '{it['icon']}'")
    if workloads is not None and it.get("wl") and it["wl"] not in workloads:
        err(where, f"unknown workload '{it['wl']}'")
    if "learn" in it and not str(it["learn"]).startswith("https://"):
        err(where, f"learn link must start with https://, got '{it['learn']}'")


plat = load(APP / "platform.yaml") or {}
W = "platform.yaml"
workloads = plat.get("workloads") or {}
if not isinstance(workloads, dict) or not workloads:
    err(W, "missing 'workloads'")
    workloads = {}
for k, v in workloads.items():
    require(f"{W}.workloads.{k}", v, ["name", "color"])

teams: list = []
for where, it in groups_items(f"{W}.external_ingestion", plat.get("external_ingestion")):
    check_component(where, it, workloads=workloads)
    define(where, it, known)

phases = plat.get("platform") or {}
if not phases:
    err(W, "missing 'platform'")
for name, ph in phases.items():
    pw = f"{W}.platform.{name}"
    require(pw, ph, ["title"])
    if not isinstance(ph, dict):
        continue
    items = [(f"{pw}.items[{i}]", it) for i, it in enumerate(as_list(pw, ph.get("items"), "items"))]
    if "groups" in ph:
        items += groups_items(f"{pw}.groups", ph["groups"])
    if not items:
        err(pw, "has no items")
    for where, it in items:
        check_component(where, it, workloads=workloads)
        define(where, it, known)
    for i, m in enumerate(as_list(pw, ph.get("medallion"), "medallion")):
        require(f"{pw}.medallion[{i}]", m, ["name", "sub"])
    for i, f in enumerate(as_list(pw, ph.get("formats"), "formats")):
        require(f"{pw}.formats[{i}]", f, ["name"])

for where, it in groups_items(f"{W}.consumers", plat.get("consumers")):
    check_component(where, it, workloads=workloads)
    define(where, it, known)
for where, it in groups_items(f"{W}.cloud", plat.get("cloud")):
    check_component(where, it, workloads=workloads)
    define(where, it, known)
for where, it in groups_items(f"{W}.teams", plat.get("teams")):
    check_component(where, it, ["id", "name", "icon", "summary", "uses"])
    define(where, it, known)
    teams.append((where, it))

# ---------- architectures ----------

MEDALLION = re.compile(r"^(bronze|silver|gold)\??$")
MODES = {"batch", "cdc", "stream"}
pillar_ids: set[str] = set()
arch_ids: dict[str, dict[str, str]] = {}  # arch id -> its own ids (sources, consumers_extra)


def check_refs(where: str, ids, scope_ids, what: str) -> None:
    for x in ids:
        if not isinstance(x, str):
            err(where, f"{what}: '{x}' is not a string")
        elif x not in scope_ids:
            err(where, f"{what}: unknown id '{x}'")


def check_path(where: str, u, ids, agent: bool) -> None:
    require(where, u, ["id", "name", "type" if agent else "area", "summary", "stages"])
    if not isinstance(u, dict):
        return
    stages = u.get("stages")
    if not isinstance(stages, list) or not stages:
        err(where, "'stages' must be a non-empty list of lists")
        return
    for si, st in enumerate(stages):
        if not isinstance(st, list) or not st:
            err(where, f"stage {si + 1} must be a non-empty list")
            continue
        check_refs(where, st, ids, f"stage {si + 1}")
    for m in as_list(where, u.get("medallion"), "medallion"):
        if not isinstance(m, str) or not MEDALLION.match(m):
            err(where, f"medallion: '{m}' must be bronze, silver, or gold, with an optional trailing '?' (quote it)")


manifest_path = APP / "architectures" / "manifest.json"
try:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError) as e:
    err("architectures/manifest.json", f"cannot read: {e}")
    manifest = []

listed = set()
for i, m in enumerate(manifest):
    require(f"architectures/manifest.json[{i}]", m, ["id", "label", "group"])
    if isinstance(m, dict) and m.get("id"):
        if m["id"] in listed:
            err("architectures/manifest.json", f"duplicate id '{m['id']}'")
        listed.add(m["id"])
        if not (APP / "architectures" / f"{m['id']}.yaml").exists():
            err("architectures/manifest.json", f"'{m['id']}' has no file architectures/{m['id']}.yaml")
for f in sorted((APP / "architectures").glob("*.y*ml")):
    if f.stem not in listed:
        err(f"architectures/{f.name}", "not listed in manifest.json")

waf = load(APP / "waf.yaml") or {}
for i, p in enumerate(as_list("waf.yaml", waf.get("pillars"), "pillars")):
    pw = f"waf.yaml.pillars[{i}]"
    require(pw, p, ["id", "short", "name", "color", "summary"])
    if isinstance(p, dict):
        pillar_ids.add(p.get("id"))

for f in sorted((APP / "architectures").glob("*.y*ml")):
    rel = f"architectures/{f.name}"
    a = load(f)
    if a is None:
        continue
    require(rel, a, ["id", "name", "description", "sources", "use_cases"])
    if a.get("id") != f.stem:
        err(rel, f"id '{a.get('id')}' does not match the file name '{f.stem}'")
    if a.get("kind") == "reference":
        require(rel, a, ["source", "scope"])
        require(f"{rel}.source", a.get("source") or {}, ["title", "url"])

    own: dict[str, str] = {}
    sources = groups_items(f"{rel}.sources", a.get("sources"))
    for where, it in sources:
        check_component(where, it, ["id", "name", "sub", "icon", "mode", "ingest", "summary"])
        define(where, it, own)
    extra = a.get("consumers_extra")
    if extra is not None:
        require(f"{rel}.consumers_extra", extra, ["group", "items"])
        for i, it in enumerate(as_list(rel, (extra or {}).get("items"), "consumers_extra.items")):
            where = f"{rel}.consumers_extra.items[{i}]"
            check_component(where, it, workloads=workloads)
            define(where, it, own)
    for i in set(own) & set(known):
        err(rel, f"id '{i}' is already defined in platform.yaml ({known[i]})")
    ids = {**known, **own}

    for where, it in sources:
        if not isinstance(it, dict):
            continue
        modes = as_list(where, it.get("mode"), "mode")
        for m in modes:
            if m not in MODES:
                err(where, f"unknown mode '{m}', use one of {sorted(MODES)}")
        check_refs(where, as_list(where, it.get("ingest"), "ingest"), known, "ingest")
        check_refs(where, as_list(where, it.get("via"), "via"), known, "via")

    paths: dict[str, str] = {}
    for key, agent in (("agents", True), ("use_cases", False)):
        for i, u in enumerate(as_list(rel, a.get(key), key)):
            where = f"{rel}.{key}[{i}] ({u.get('id', '?') if isinstance(u, dict) else '?'})"
            check_path(where, u, ids, agent)
            if isinstance(u, dict) and u.get("id"):
                if u["id"] in paths:
                    err(where, f"duplicate path id '{u['id']}' (also {paths[u['id']]})")
                paths[u["id"]] = where
                if u["id"] in ids:
                    err(where, f"path id '{u['id']}' clashes with a component id")

    check_refs(f"{rel}.scope", as_list(rel, a.get("scope"), "scope"), ids, "scope")
    for k in (a.get("notes") or {}):
        if k not in ids:
            err(f"{rel}.notes", f"unknown id '{k}'")
    for k, v in (a.get("waf") or {}).items():
        if k not in pillar_ids:
            err(f"{rel}.waf", f"unknown pillar '{k}'")
        as_list(f"{rel}.waf.{k}", v, k)
    arch_ids[a.get("id", f.stem)] = own

# ids that exist in at least one architecture (sources, consumers_extra)
any_ids = set(known).union(*arch_ids.values()) if arch_ids else set(known)

# ---------- teams ----------
for where, t in teams:
    if isinstance(t, dict):
        check_refs(where, as_list(where, t.get("uses"), "uses"), known, "uses")

# ---------- waf.yaml items ----------
for i, p in enumerate(as_list("waf.yaml", waf.get("pillars"), "pillars")):
    if not isinstance(p, dict):
        continue
    pw = f"waf.yaml.pillars[{i}] ({p.get('id')})"
    for j, x in enumerate(as_list(pw, p.get("platform"), "platform")):
        require(f"{pw}.platform[{j}]", x, ["area", "text"])
    for k, v in (p.get("items") or {}).items():
        if k not in any_ids:
            err(f"{pw}.items", f"unknown id '{k}'")
        require(f"{pw}.items.{k}", v, ["how"])

# ---------- details.yaml ----------
details = load(APP / "details.yaml") or {}
for k, v in details.items():
    if k not in known:
        err("details.yaml", f"unknown id '{k}'")
    if not isinstance(v, dict):
        err(f"details.yaml.{k}", "must be a mapping")
        continue
    for a in as_list(f"details.yaml.{k}", v.get("avoid"), "avoid"):
        if isinstance(a, dict):
            require(f"details.yaml.{k}.avoid", a, ["text"])
            if a.get("alt") and a["alt"] not in known:
                err(f"details.yaml.{k}.avoid", f"unknown alt id '{a['alt']}'")

# ---------- explain.yaml ----------
explain = load(APP / "explain.yaml") or {}
for k, v in (explain.get("items") or {}).items():
    if k not in any_ids:
        err("explain.yaml.items", f"unknown id '{k}'")
    require(f"explain.yaml.items.{k}", v, ["plain"])
for i, t in enumerate(as_list("explain.yaml", explain.get("terms"), "terms")):
    require(f"explain.yaml.terms[{i}]", t, ["term", "def"])
    if isinstance(t, dict) and t.get("see") not in (None, "medallion"):
        err(f"explain.yaml.terms[{i}]", f"unknown see '{t['see']}'")
demo = explain.get("medallion_demo")
if demo:
    for i, s in enumerate(as_list("explain.yaml.medallion_demo", demo.get("stages"), "stages")):
        sw = f"explain.yaml.medallion_demo.stages[{i}]"
        require(sw, s, ["name", "columns", "rows"])
        if isinstance(s, dict):
            n = len(s.get("columns") or [])
            for r, row in enumerate(s.get("rows") or []):
                if len(row) != n:
                    err(sw, f"row {r + 1} has {len(row)} values, expected {n}")

# ---------- result ----------
if errors:
    print(f"YAML validation failed with {len(errors)} problem(s):\n")
    for e in errors:
        print(f"- {e}")
    sys.exit(1)
print(f"YAML validation passed: {len(known)} platform ids, {len(arch_ids)} architectures.")
