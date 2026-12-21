# SonicLedger — Online Music Store Database Auditing

**Relational Query Optimization & Consumer Insights** built with **PostgreSQL / pgAdmin4** SQL pipelines and an interactive **React + TypeScript + Tailwind CSS** relational observatory UI.

## Project Structure

```text
P2/
├── sql/
│   ├── 01_schema_and_indexes.sql           # 3NF normalized schema + B-Tree indexes
│   ├── 02_revenue_and_geography.sql        # Macro-revenue, countries, cities & CLV
│   ├── 03_catalog_and_genre_optimization.sql # Genre demand, artist tiering & playlists
│   └── 04_query_optimization_benchmarks.sql  # EXPLAIN (ANALYZE, BUFFERS) & CTE audits
├── src/
│   ├── components/
│   │   ├── AcousticCanvas.tsx              # Spatial ambient wave telemetry canvas
│   │   ├── ObservatoryView.tsx             # Geographic dot-map & vinyl genre spectrum
│   │   ├── SchemaTopologyView.tsx          # Interactive 3-silo 3NF schema & FK explorer
│   │   ├── SqlLabView.tsx                  # SQL Studio + EXPLAIN ANALYZE cost tree
│   │   └── InsightsView.tsx                # CLV VIP Patron Ledger & Artist Tiering
│   ├── data/
│   │   └── musicStoreData.ts               # Normalized dataset & SQL presets
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
└── package.json
```

## Key Analytical Pillars

1. **Schema Comprehension & Joins:** Three normalized silos (*Customer & Billing Ingestion*, *Media Catalog Layer*, *Curated Content Layer*) backed by 8 B-Tree indexes to eliminate Cartesian products.
2. **Macro-Revenue & Market Penetration:** Geographic revenue telemetry by country and city, paired with Customer Lifetime Value (`DENSE_RANK()`) profiling.
3. **Media Catalog Optimization:** Genre popularity mapping ($\sum \text{Unit Price} \times \text{Quantity}$), artist performance tiering, and playlist attribution.

## Local Development

```bash
npm install
npm run dev
```

To verify TypeScript and production bundle:

```bash
npm run build
```
