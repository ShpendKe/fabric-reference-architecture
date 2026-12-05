# Fabric Reference Architectures

Interactive Microsoft Fabric reference architectures by industry and pattern. Pick an industry or a Microsoft reference architecture, switch between a simplified and a detailed view, and select a use case to trace its path from source systems through OneLake to reports, agents, and alerts.

This is an unofficial community project. It is inspired by the idea of interactive industry reference architectures, but the code and content here are written from scratch.

Live: <https://shpendke.github.io/fabric-reference-architecture/>

## Microsoft reference architectures

Four entries follow articles in the Azure Architecture Center. Each shows the article's components and data flows. Components the article doesn't use are dimmed, and a link in the bar under the header opens the article.

| Entry | Article |
|---|---|
| Greenfield lakehouse | [Greenfield lakehouse on Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/greenfield-lakehouse-fabric) |
| Analytics end-to-end | [Analytics end-to-end with Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/dataplate2e/data-platform-end-to-end) |
| Data warehousing & analytics | [Data warehousing and analytics in Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/data-warehouse) |
| Enterprise BI | [Use Microsoft Fabric to design an enterprise BI solution](https://learn.microsoft.com/azure/architecture/example-scenario/analytics/enterprise-bi-microsoft-fabric) |

The industry examples (Manufacturing, Retail, Banking) are community examples built on the same platform. They aren't taken from a Microsoft article.

## Run locally

The page loads YAML with `fetch`, so it needs an HTTP server:

```bash
python3 -m http.server 3310 --directory app
```

Then open <http://localhost:3310>.

## Validate content

The deploy workflow checks the YAML before it publishes the page, and also runs on pull requests. Run the same check locally:

```bash
pip install pyyaml==6.0.3
python3 scripts/validate_yaml.py
```

It parses every file with a strict YAML parser (PyYAML), rejects duplicate keys, checks required fields, and makes sure every id in `stages`, `ingest`, `via`, `scope`, `uses`, `notes`, `details.yaml`, `explain.yaml`, and `waf.yaml` points to a known component. Use case and agent ids must not reuse a component id. Quote values that end in `?`, for example `medallion: ["bronze?"]`.

## URL parameters

| Parameter | Values | Default |
|---|---|---|
| `industry` | Any `id` from `architectures/manifest.json` | First entry |
| `view` | `simple`, `detailed` | `detailed` |
| `uc` | A use case `id` from the industry file | none |
| `q` | Quality lens pillars, comma-separated: `rel`, `sec`, `cost`, `ops`, `perf`, or `none` | all |
| `theme` | `light`, `dark` | system setting |

Example: `?industry=banking&view=simple&uc=fraud&theme=dark`

## Layout

The page follows the shape of an interactive reference architecture poster:

- **Sources** by data type (structured, semi-structured, unstructured, streaming and IoT, external, industry standards), with **External ingestion** helpers below them
- **Agents & business use cases** across the full width at the top, because each one spans sources, Fabric, and consumers. **Teams & personas** sit above them as a filter row. Teams are the people who build and use the platform, not a step in the data flow
- **Microsoft Fabric** in the center, as phases from left to right like the Microsoft reference architectures:
  1. **Ingest:** mirroring, shortcuts, copy jobs, pipelines, and streaming
  2. **Store · OneLake:** lakehouse, warehouse, eventhouse, SQL database, and Cosmos DB, with the medallion layers and open formats
  3. **Process:** compute that reads OneLake and writes back, such as notebooks, dataflows, dbt, KQL, and AI functions
  4. **Serve:** business context (Fabric IQ), agents, endpoints, and actions
- **Govern & secure** and **Copilot** as a band under all phases, because they apply to every path. Components in use stay visible while a path is selected. The same applies to Microsoft Entra ID, which every Fabric tenant uses, and to the Operate group (infrastructure as code, Git and deployment pipelines, workspace monitoring, capacity metrics). In a reference architecture, operations the article does not name show as recommended (dashed) instead of out of scope
- **Consumers** on the right. Business users reach data through Serve. Technical teams work in Process and Store directly
- **Azure & integrations** at the bottom

Select a use case or agent to highlight its path and draw the flow from source to consumer. The bar under the header lists the steps and the description in both views. Select a step there to open that component's details. Dots move along the path step by step. When a step stores data (lakehouse, warehouse, eventhouse, mirroring, shortcuts, SQL or Cosmos DB), the Store · OneLake phase lights up, and mirroring or shortcuts show a dashed line into OneLake. Animations are off when the system asks for reduced motion.
Select a team to highlight the components that role works with and the paths it takes part in. The bar under the header lists the components and the team's description.

## Quality lens

The **Quality lens** chips under the header show the pillars of the [Azure Well-Architected Framework for Microsoft Fabric](https://learn.microsoft.com/azure/well-architected/microsoft-fabric/overview): Reliability, Security, Cost Optimization, Operational Excellence, and Performance Efficiency.

- All pillars are on by default. Every component that supports a pillar gets a colored dot for it in its top-right corner. Turn pillars off to see fewer dots, or use **All** and **None**.
- **Quality details** in the bar under the header lists the platform settings that have no tile of their own (capacity, workspaces, tenant), the tradeoffs, and for a Microsoft reference architecture the considerations from its article.
- Every component's details show how it supports each pillar and what to configure, with a Microsoft Learn link. With pillars selected, the details show only those pillars. Without a selection, they show all of them.

The content lives in `app/waf.yaml`. Reference architectures add the article's considerations under `waf`, keyed by pillar id.

Select a component to read a plain-language explanation, an input and output flow, an example, and for many components a short code sample. Select Bronze, Silver, or Gold to step through a small medallion example. The **Glossary** button lists every component and the main concepts with search.

## Add an industry

1. Copy `app/architectures/retail.yaml` to a new file and change the `id`.
2. Fill in:
   - `sources`: groups of systems with `mode`, `volume`, `interval`, `ingest` (Fabric ingest item ids), and optional `via` (external ingestion ids)
   - `agents` and `use_cases`: each has `stages`, a list of steps where every step is a list of ids. Add `medallion` with the layers the path really uses, for example `[bronze, silver, gold]` or `[gold]`. A trailing `?` marks a layer the source calls optional (`[bronze?]`). Medallion is an optional pattern, so paths without the field leave it dim
   - `consumers_extra`: optional industry-specific consumers
   - `notes`: one line per Fabric item that explains its role in this industry
3. Add the file to `app/architectures/manifest.json` with a `group`.

A reference architecture uses the same fields plus `kind: reference`, `source` (title and url of the article), `scope` (the component ids the article uses), and optional `panel_title` and `use_case_label`.

Shared Fabric items, teams, consumers, and Azure services live in `app/platform.yaml`. Every item links to Microsoft Learn. Items with `preview: true` are documented as preview on Microsoft Learn. Each team lists the components it `uses`.

Plain-language explanations, examples, code samples, glossary terms, and the medallion example live in `app/explain.yaml`, keyed by the same ids. The deeper detail per Fabric component (fact sheet, how it works as a step-through, when to use it and when not, tips and pitfalls) lives in `app/details.yaml`.

## Structure

```
app/
  index.html          page shell
  styles.css          layout, light and dark tokens
  app.js              renderer: panels, icons, wires, use case paths, zoom, drawer
  platform.yaml       Fabric platform, external ingestion, teams, consumers, Azure services
  explain.yaml        Plain-language explanations, examples, code samples, glossary
  details.yaml        Fact sheet, how it works, when to use, tips and pitfalls per component
  waf.yaml            Quality lens: Well-Architected pillars, platform settings, tradeoffs, and per-component guidance
  architectures/      one YAML per industry or reference architecture + manifest.json
```

## Disclaimer

Volumes and intervals are illustrative ranges, not benchmarks. Microsoft, Microsoft Fabric, Power BI, and other product names are trademarks of their owners.
