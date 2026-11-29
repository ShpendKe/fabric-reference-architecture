# Fabric Reference Architectures

Interactive Microsoft Fabric reference architectures by industry. Pick an industry, switch between a simplified and a detailed view, and select a use case to trace its path from source systems through OneLake to reports, agents, and alerts.

This is an unofficial community project. It is inspired by the idea of interactive industry reference architectures, but the code and content here are written from scratch.

Live: <https://shpendke.github.io/fabric-reference-architecture/>

## Run locally

The page loads YAML with `fetch`, so it needs an HTTP server:

```bash
python3 -m http.server 3310 --directory app
```

Then open <http://localhost:3310>.

## URL parameters

| Parameter | Values | Default |
|---|---|---|
| `industry` | Any `id` from `architectures/manifest.json` | First entry |
| `view` | `simple`, `detailed` | `detailed` |
| `uc` | A use case `id` from the industry file | none |
| `theme` | `light`, `dark` | system setting |

Example: `?industry=banking&view=simple&uc=fraud&theme=dark`

## Add an industry

1. Copy `app/architectures/retail.yaml` to a new file and change the `id`.
2. Fill in `sources` (systems, data out, and which Fabric item ingests them), `platform` (one line per Fabric item you use, explained for this industry), and `use_cases` (each with a `path` of source and component ids).
3. Add the file to `app/architectures/manifest.json`.

Shared Fabric items, layers, and Microsoft Learn links live in `app/components.yaml`. Only items listed under `platform` are shown for an industry.

## Structure

```
app/
  index.html          page shell
  styles.css          layout, light and dark tokens
  app.js              renderer: columns, wires, use case focus, detail drawer
  components.yaml     Fabric items, layers, governance
  architectures/      one YAML per industry + manifest.json
```

## Disclaimer

Volumes and intervals are illustrative ranges, not benchmarks. Microsoft, Microsoft Fabric, Power BI, and other product names are trademarks of their owners.
