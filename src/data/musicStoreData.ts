export type SiloId = 'billing' | 'catalog' | 'curated';

export interface SchemaColumn {
  name: string;
  type: string;
  key?: 'PK' | 'FK' | 'PK/FK';
  ref?: string;
}

export interface SchemaTable {
  id: string;
  name: string;
  silo: SiloId;
  siloLabel: string;
  rows: number;
  indexes: string[];
  description: string;
  x: number;
  y: number;
  columns: SchemaColumn[];
}

export interface SchemaEdge {
  from: string;
  to: string;
  label: string;
  cardinality: '1:N' | 'M:N';
}

export interface GenreMetric {
  genre: string;
  revenue: number;
  unitsSold: number;
  avgUnitPrice: number;
  sharePct: number;
  yoyDelta: number;
  accent: string;
}

export interface CountryMetric {
  country: string;
  code: string;
  customers: number;
  invoices: number;
  revenue: number;
  avgOrder: number;
  topGenre: string;
  // Normalized 0-100 coordinates on our custom spatial dot-map
  mapX: number;
  mapY: number;
  topCity: string;
  topCityRevenue: number;
}

export interface CustomerPatron {
  id: number;
  name: string;
  city: string;
  country: string;
  invoices: number;
  lifetimeValue: number;
  avgTicket: number;
  favoriteGenre: string;
  tier: 'Obsidian VIP' | 'Gold Patron' | 'Core Listener';
}

export interface ArtistTier {
  rank: number;
  name: string;
  albumsSold: number;
  tracksPurchased: number;
  revenue: number;
  primaryGenre: string;
  tier: 'Tier 1 · Front-Page Promo' | 'Tier 2 · Editorial Spotlight' | 'Tier 3 · Long-Tail';
}

export interface PlaylistMetric {
  name: string;
  curatedTracks: number;
  downstreamPurchases: number;
  attributedRevenue: number;
}

export interface ExplainNode {
  step: string;
  detail: string;
  cost: string;
  rows: number;
  timeMs: number;
  usesIndex?: boolean;
}

export interface SqlPreset {
  id: string;
  title: string;
  category: 'Revenue Pipeline' | 'Geography' | 'Catalog & Genre' | 'CLV & Patrons' | 'Query Audit';
  summary: string;
  sql: string;
  indexedMs: number;
  unindexedMs: number;
  cartesianSafe: boolean;
  explainPlan: ExplainNode[];
  columns: string[];
  rows: Array<Record<string, string | number>>;
}

export const SCHEMA_TABLES: SchemaTable[] = [
  {
    id: 'customer',
    name: 'customer',
    silo: 'billing',
    siloLabel: 'Customer & Billing Ingestion',
    rows: 59,
    indexes: ['customer_pkey', 'customer_email_key'],
    description: 'User profile demographics, billing location, and unique contact identifiers.',
    x: 70,
    y: 75,
    columns: [
      { name: 'customer_id', type: 'SERIAL', key: 'PK' },
      { name: 'first_name', type: 'VARCHAR(40)' },
      { name: 'last_name', type: 'VARCHAR(20)' },
      { name: 'city', type: 'VARCHAR(40)' },
      { name: 'country', type: 'VARCHAR(40)' },
      { name: 'email', type: 'VARCHAR(60)' },
    ],
  },
  {
    id: 'invoice',
    name: 'invoice',
    silo: 'billing',
    siloLabel: 'Customer & Billing Ingestion',
    rows: 412,
    indexes: ['invoice_pkey', 'idx_invoice_customer_id', 'idx_invoice_billing_geo'],
    description: 'Transaction headers recording billing geography, timestamp, and order total.',
    x: 70,
    y: 250,
    columns: [
      { name: 'invoice_id', type: 'SERIAL', key: 'PK' },
      { name: 'customer_id', type: 'INT', key: 'FK', ref: 'customer' },
      { name: 'invoice_date', type: 'TIMESTAMP' },
      { name: 'billing_city', type: 'VARCHAR(40)' },
      { name: 'billing_country', type: 'VARCHAR(40)' },
      { name: 'total', type: 'NUMERIC(10,2)' },
    ],
  },
  {
    id: 'invoice_line',
    name: 'invoice_line',
    silo: 'billing',
    siloLabel: 'Customer & Billing Ingestion',
    rows: 2240,
    indexes: ['invoice_line_pkey', 'idx_invoice_line_invoice_id', 'idx_invoice_line_track_id'],
    description: 'Granular item-level purchase logs bridging billing transactions to media tracks.',
    x: 290,
    y: 250,
    columns: [
      { name: 'invoice_line_id', type: 'SERIAL', key: 'PK' },
      { name: 'invoice_id', type: 'INT', key: 'FK', ref: 'invoice' },
      { name: 'track_id', type: 'INT', key: 'FK', ref: 'track' },
      { name: 'unit_price', type: 'NUMERIC(10,2)' },
      { name: 'quantity', type: 'INT' },
    ],
  },
  {
    id: 'track',
    name: 'track',
    silo: 'catalog',
    siloLabel: 'Media Catalog Layer',
    rows: 3503,
    indexes: ['track_pkey', 'idx_track_album_id', 'idx_track_genre_id'],
    description: 'Core digital media catalog with duration, byte size, and unit pricing.',
    x: 520,
    y: 205,
    columns: [
      { name: 'track_id', type: 'SERIAL', key: 'PK' },
      { name: 'name', type: 'VARCHAR(200)' },
      { name: 'album_id', type: 'INT', key: 'FK', ref: 'album' },
      { name: 'media_type_id', type: 'INT', key: 'FK', ref: 'media_type' },
      { name: 'genre_id', type: 'INT', key: 'FK', ref: 'genre' },
      { name: 'unit_price', type: 'NUMERIC(10,2)' },
    ],
  },
  {
    id: 'album',
    name: 'album',
    silo: 'catalog',
    siloLabel: 'Media Catalog Layer',
    rows: 347,
    indexes: ['album_pkey', 'idx_album_artist_id'],
    description: 'Release-level grouping connecting tracks to recording artists.',
    x: 750,
    y: 75,
    columns: [
      { name: 'album_id', type: 'SERIAL', key: 'PK' },
      { name: 'title', type: 'VARCHAR(160)' },
      { name: 'artist_id', type: 'INT', key: 'FK', ref: 'artist' },
    ],
  },
  {
    id: 'artist',
    name: 'artist',
    silo: 'catalog',
    siloLabel: 'Media Catalog Layer',
    rows: 275,
    indexes: ['artist_pkey'],
    description: 'Master creator registry used for performance tiering and front-page promos.',
    x: 965,
    y: 75,
    columns: [
      { name: 'artist_id', type: 'SERIAL', key: 'PK' },
      { name: 'name', type: 'VARCHAR(120)' },
    ],
  },
  {
    id: 'genre',
    name: 'genre',
    silo: 'catalog',
    siloLabel: 'Media Catalog Layer',
    rows: 25,
    indexes: ['genre_pkey'],
    description: 'Musical taxonomy powering demand profiling and catalog acquisition.',
    x: 750,
    y: 235,
    columns: [
      { name: 'genre_id', type: 'SERIAL', key: 'PK' },
      { name: 'name', type: 'VARCHAR(120)' },
    ],
  },
  {
    id: 'media_type',
    name: 'media_type',
    silo: 'catalog',
    siloLabel: 'Media Catalog Layer',
    rows: 5,
    indexes: ['media_type_pkey'],
    description: 'Audio/video encoding format classification (MPEG, AAC, Protected AAC).',
    x: 750,
    y: 375,
    columns: [
      { name: 'media_type_id', type: 'SERIAL', key: 'PK' },
      { name: 'name', type: 'VARCHAR(120)' },
    ],
  },
  {
    id: 'playlist_track',
    name: 'playlist_track',
    silo: 'curated',
    siloLabel: 'Curated Content Layer',
    rows: 8715,
    indexes: ['playlist_track_pkey', 'idx_playlist_track_track_id'],
    description: 'Composite junction table resolving M:N playlist-to-track curation.',
    x: 290,
    y: 75,
    columns: [
      { name: 'playlist_id', type: 'INT', key: 'PK/FK', ref: 'playlist' },
      { name: 'track_id', type: 'INT', key: 'PK/FK', ref: 'track' },
    ],
  },
  {
    id: 'playlist',
    name: 'playlist',
    silo: 'curated',
    siloLabel: 'Curated Content Layer',
    rows: 18,
    indexes: ['playlist_pkey'],
    description: 'Editorial and mood-based track collections.',
    x: 520,
    y: 55,
    columns: [
      { name: 'playlist_id', type: 'SERIAL', key: 'PK' },
      { name: 'name', type: 'VARCHAR(120)' },
    ],
  },
];

export const SCHEMA_EDGES: SchemaEdge[] = [
  { from: 'customer', to: 'invoice', label: 'customer_id', cardinality: '1:N' },
  { from: 'invoice', to: 'invoice_line', label: 'invoice_id', cardinality: '1:N' },
  { from: 'invoice_line', to: 'track', label: 'track_id', cardinality: '1:N' },
  { from: 'track', to: 'album', label: 'album_id', cardinality: '1:N' },
  { from: 'album', to: 'artist', label: 'artist_id', cardinality: '1:N' },
  { from: 'track', to: 'genre', label: 'genre_id', cardinality: '1:N' },
  { from: 'track', to: 'media_type', label: 'media_type_id', cardinality: '1:N' },
  { from: 'playlist', to: 'playlist_track', label: 'playlist_id', cardinality: '1:N' },
  { from: 'playlist_track', to: 'track', label: 'track_id', cardinality: 'M:N' },
];

export const GENRE_REVENUE: GenreMetric[] = [
  { genre: 'Rock', revenue: 826.65, unitsSold: 835, avgUnitPrice: 0.99, sharePct: 35.5, yoyDelta: 14.2, accent: '#E5A93C' },
  { genre: 'Latin', revenue: 382.14, unitsSold: 386, avgUnitPrice: 0.99, sharePct: 16.4, yoyDelta: 9.8, accent: '#D97736' },
  { genre: 'Metal', revenue: 261.36, unitsSold: 264, avgUnitPrice: 0.99, sharePct: 11.2, yoyDelta: 6.4, accent: '#C89B6E' },
  { genre: 'Alternative & Punk', revenue: 241.56, unitsSold: 244, avgUnitPrice: 0.99, sharePct: 10.4, yoyDelta: 11.1, accent: '#34D399' },
  { genre: 'TV Shows', revenue: 93.53, unitsSold: 47, avgUnitPrice: 1.99, sharePct: 4.0, yoyDelta: 18.5, accent: '#A78BFA' },
  { genre: 'Jazz', revenue: 79.20, unitsSold: 80, avgUnitPrice: 0.99, sharePct: 3.4, yoyDelta: 4.1, accent: '#60A5FA' },
  { genre: 'Blues', revenue: 60.39, unitsSold: 61, avgUnitPrice: 0.99, sharePct: 2.6, yoyDelta: 2.9, accent: '#38BDF8' },
  { genre: 'Drama', revenue: 57.71, unitsSold: 29, avgUnitPrice: 1.99, sharePct: 2.5, yoyDelta: 7.3, accent: '#F472B6' },
  { genre: 'R&B/Soul', revenue: 40.59, unitsSold: 41, avgUnitPrice: 0.99, sharePct: 1.7, yoyDelta: 5.6, accent: '#FB923C' },
  { genre: 'Classical', revenue: 40.59, unitsSold: 41, avgUnitPrice: 0.99, sharePct: 1.7, yoyDelta: 3.2, accent: '#E2E8F0' },
  { genre: 'Reggae', revenue: 29.70, unitsSold: 30, avgUnitPrice: 0.99, sharePct: 1.3, yoyDelta: 1.9, accent: '#4ADE80' },
  { genre: 'Pop', revenue: 27.72, unitsSold: 28, avgUnitPrice: 0.99, sharePct: 1.2, yoyDelta: 8.4, accent: '#FBBF24' },
];

export const COUNTRY_REVENUE: CountryMetric[] = [
  { country: 'USA', code: 'US', customers: 13, invoices: 91, revenue: 523.06, avgOrder: 5.75, topGenre: 'Rock', mapX: 22, mapY: 40, topCity: 'Mountain View', topCityRevenue: 77.22 },
  { country: 'Canada', code: 'CA', customers: 8, invoices: 56, revenue: 303.96, avgOrder: 5.43, topGenre: 'Rock', mapX: 21, mapY: 26, topCity: 'Toronto', topCityRevenue: 49.62 },
  { country: 'France', code: 'FR', customers: 5, invoices: 35, revenue: 195.10, avgOrder: 5.57, topGenre: 'Rock', mapX: 48, mapY: 34, topCity: 'Paris', topCityRevenue: 77.22 },
  { country: 'Brazil', code: 'BR', customers: 5, invoices: 35, revenue: 190.10, avgOrder: 5.43, topGenre: 'Latin', mapX: 33, mapY: 66, topCity: 'São Paulo', topCityRevenue: 75.24 },
  { country: 'Germany', code: 'DE', customers: 4, invoices: 28, revenue: 156.48, avgOrder: 5.59, topGenre: 'Rock', mapX: 52, mapY: 31, topCity: 'Berlin', topCityRevenue: 75.24 },
  { country: 'United Kingdom', code: 'GB', customers: 3, invoices: 21, revenue: 112.86, avgOrder: 5.37, topGenre: 'Rock', mapX: 45, mapY: 29, topCity: 'London', topCityRevenue: 75.24 },
  { country: 'Czech Republic', code: 'CZ', customers: 2, invoices: 14, revenue: 90.24, avgOrder: 6.45, topGenre: 'Rock', mapX: 54, mapY: 33, topCity: 'Prague', topCityRevenue: 90.24 },
  { country: 'Portugal', code: 'PT', customers: 2, invoices: 14, revenue: 77.24, avgOrder: 5.52, topGenre: 'Rock', mapX: 44, mapY: 39, topCity: 'Lisbon', topCityRevenue: 39.62 },
  { country: 'India', code: 'IN', customers: 2, invoices: 13, revenue: 75.26, avgOrder: 5.79, topGenre: 'Rock', mapX: 69, mapY: 49, topCity: 'Delhi', topCityRevenue: 38.62 },
  { country: 'Australia', code: 'AU', customers: 1, invoices: 7, revenue: 37.62, avgOrder: 5.37, topGenre: 'Rock', mapX: 83, mapY: 73, topCity: 'Sidney', topCityRevenue: 37.62 },
];

export const VIP_CUSTOMERS: CustomerPatron[] = [
  { id: 6, name: 'Helena Holý', city: 'Prague', country: 'Czech Republic', invoices: 7, lifetimeValue: 49.62, avgTicket: 7.09, favoriteGenre: 'Rock', tier: 'Obsidian VIP' },
  { id: 26, name: 'Richard Cunningham', city: 'Fort Worth', country: 'USA', invoices: 7, lifetimeValue: 47.62, avgTicket: 6.80, favoriteGenre: 'Rock', tier: 'Obsidian VIP' },
  { id: 57, name: 'Luis Rojas', city: 'Santiago', country: 'Chile', invoices: 7, lifetimeValue: 46.62, avgTicket: 6.66, favoriteGenre: 'Latin', tier: 'Obsidian VIP' },
  { id: 45, name: 'Ladislav Kovács', city: 'Budapest', country: 'Hungary', invoices: 7, lifetimeValue: 45.62, avgTicket: 6.52, favoriteGenre: 'Rock', tier: 'Obsidian VIP' },
  { id: 46, name: 'Hugh O\'Reilly', city: 'Dublin', country: 'Ireland', invoices: 7, lifetimeValue: 45.62, avgTicket: 6.52, favoriteGenre: 'Rock', tier: 'Obsidian VIP' },
  { id: 28, name: 'Julia Barnett', city: 'Salt Lake City', country: 'USA', invoices: 7, lifetimeValue: 43.62, avgTicket: 6.23, favoriteGenre: 'Alternative & Punk', tier: 'Gold Patron' },
  { id: 24, name: 'Frank Ralston', city: 'Chicago', country: 'USA', invoices: 7, lifetimeValue: 43.62, avgTicket: 6.23, favoriteGenre: 'Metal', tier: 'Gold Patron' },
  { id: 37, name: 'Fynn Zimmermann', city: 'Frankfurt', country: 'Germany', invoices: 7, lifetimeValue: 43.62, avgTicket: 6.23, favoriteGenre: 'Rock', tier: 'Gold Patron' },
  { id: 7, name: 'Astrid Gruber', city: 'Vienne', country: 'Austria', invoices: 7, lifetimeValue: 42.62, avgTicket: 6.09, favoriteGenre: 'Jazz', tier: 'Gold Patron' },
  { id: 25, name: 'Victor Stevens', city: 'Madison', country: 'USA', invoices: 7, lifetimeValue: 42.62, avgTicket: 6.09, favoriteGenre: 'Blues', tier: 'Core Listener' },
];

export const ARTIST_TIERS: ArtistTier[] = [
  { rank: 1, name: 'Iron Maiden', albumsSold: 21, tracksPurchased: 140, revenue: 138.60, primaryGenre: 'Metal', tier: 'Tier 1 · Front-Page Promo' },
  { rank: 2, name: 'U2', albumsSold: 10, tracksPurchased: 107, revenue: 105.93, primaryGenre: 'Rock', tier: 'Tier 1 · Front-Page Promo' },
  { rank: 3, name: 'Metallica', albumsSold: 10, tracksPurchased: 91, revenue: 90.09, primaryGenre: 'Metal', tier: 'Tier 1 · Front-Page Promo' },
  { rank: 4, name: 'Led Zeppelin', albumsSold: 14, tracksPurchased: 87, revenue: 86.13, primaryGenre: 'Rock', tier: 'Tier 1 · Front-Page Promo' },
  { rank: 5, name: 'Lost', albumsSold: 4, tracksPurchased: 41, revenue: 81.59, primaryGenre: 'TV Shows', tier: 'Tier 1 · Front-Page Promo' },
  { rank: 6, name: 'Os Paralamas Do Sucesso', albumsSold: 3, tracksPurchased: 45, revenue: 44.55, primaryGenre: 'Latin', tier: 'Tier 2 · Editorial Spotlight' },
  { rank: 7, name: 'Deep Purple', albumsSold: 11, tracksPurchased: 44, revenue: 43.56, primaryGenre: 'Rock', tier: 'Tier 2 · Editorial Spotlight' },
  { rank: 8, name: 'Faith No More', albumsSold: 4, tracksPurchased: 42, revenue: 41.58, primaryGenre: 'Alternative & Punk', tier: 'Tier 2 · Editorial Spotlight' },
  { rank: 9, name: 'Eric Clapton', albumsSold: 2, tracksPurchased: 40, revenue: 39.60, primaryGenre: 'Blues', tier: 'Tier 2 · Editorial Spotlight' },
  { rank: 10, name: 'R.E.M.', albumsSold: 4, tracksPurchased: 39, revenue: 38.61, primaryGenre: 'Alternative & Punk', tier: 'Tier 2 · Editorial Spotlight' },
];

export const PLAYLIST_METRICS: PlaylistMetric[] = [
  { name: 'Music', curatedTracks: 3290, downstreamPurchases: 2112, attributedRevenue: 2090.88 },
  { name: '90’s Music', curatedTracks: 1477, downstreamPurchases: 894, attributedRevenue: 885.06 },
  { name: 'Brazilian Music', curatedTracks: 39, downstreamPurchases: 32, attributedRevenue: 31.68 },
  { name: 'Classical', curatedTracks: 75, downstreamPurchases: 41, attributedRevenue: 40.59 },
  { name: 'Heavy Metal Classic', curatedTracks: 26, downstreamPurchases: 24, attributedRevenue: 23.76 },
];

export const SQL_PRESETS: SqlPreset[] = [
  {
    id: 'genre-revenue',
    title: 'Revenue Tracking Pipeline across Media Schema',
    category: 'Revenue Pipeline',
    summary: 'Core 3-table inner join aggregating unit_price * quantity grouped by musical genre.',
    sql: `-- Revenue Tracking Pipeline across the Media Schema
SELECT 
    g.name AS genre_name, 
    SUM(il.unit_price * il.quantity) AS total_revenue,
    SUM(il.quantity) AS units_sold
FROM invoice_line il
JOIN track t ON il.track_id = t.track_id
JOIN genre g ON t.genre_id = g.genre_id
GROUP BY g.name
ORDER BY total_revenue DESC;`,
    indexedMs: 1.42,
    unindexedMs: 18.7,
    cartesianSafe: true,
    explainPlan: [
      { step: 'Sort', detail: 'Sort Key: (sum(il.unit_price * il.quantity)) DESC', cost: '112.40..112.46', rows: 24, timeMs: 1.42 },
      { step: 'HashAggregate', detail: 'Group Key: g.name · Batches: 1', cost: '111.75..112.05', rows: 24, timeMs: 1.38 },
      { step: 'Hash Join', detail: 'Hash Cond: (t.genre_id = g.genre_id)', cost: '45.10..104.20', rows: 2240, timeMs: 1.05, usesIndex: true },
      { step: 'Index Scan', detail: 'Index Scan using idx_invoice_line_track_id on invoice_line il', cost: '0.28..68.40', rows: 2240, timeMs: 0.64, usesIndex: true },
    ],
    columns: ['genre_name', 'total_revenue', 'units_sold'],
    rows: GENRE_REVENUE.slice(0, 8).map((g) => ({
      genre_name: g.genre,
      total_revenue: `$${g.revenue.toFixed(2)}`,
      units_sold: g.unitsSold,
    })),
  },
  {
    id: 'geo-revenue',
    title: 'Geographic Revenue Distribution (Country)',
    category: 'Geography',
    summary: 'Isolates highest-grossing market regions and average ticket size for expansion planning.',
    sql: `SELECT
    i.billing_country AS country,
    COUNT(DISTINCT i.customer_id) AS active_customers,
    COUNT(i.invoice_id) AS total_invoices,
    ROUND(SUM(i.total), 2) AS total_revenue
FROM invoice i
GROUP BY i.billing_country
ORDER BY total_revenue DESC;`,
    indexedMs: 0.78,
    unindexedMs: 9.4,
    cartesianSafe: true,
    explainPlan: [
      { step: 'Sort', detail: 'Sort Key: (round(sum(total), 2)) DESC', cost: '18.20..18.26', rows: 24, timeMs: 0.78 },
      { step: 'HashAggregate', detail: 'Group Key: billing_country', cost: '16.90..17.40', rows: 24, timeMs: 0.71 },
      { step: 'Index Only Scan', detail: 'Using idx_invoice_billing_geo on invoice i', cost: '0.15..12.80', rows: 412, timeMs: 0.39, usesIndex: true },
    ],
    columns: ['country', 'active_customers', 'total_invoices', 'total_revenue'],
    rows: COUNTRY_REVENUE.slice(0, 8).map((c) => ({
      country: c.country,
      active_customers: c.customers,
      total_invoices: c.invoices,
      total_revenue: `$${c.revenue.toFixed(2)}`,
    })),
  },
  {
    id: 'clv-patrons',
    title: 'Customer Value Lifetime Profile (VIP Patrons)',
    category: 'CLV & Patrons',
    summary: 'Ranks individual purchasing totals with DENSE_RANK() to surface loyalty program candidates.',
    sql: `SELECT
    c.first_name || ' ' || c.last_name AS customer_name,
    c.country,
    COUNT(i.invoice_id) AS purchases,
    ROUND(SUM(i.total), 2) AS lifetime_value,
    DENSE_RANK() OVER (ORDER BY SUM(i.total) DESC) AS clv_rank
FROM customer c
JOIN invoice i ON c.customer_id = i.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name, c.country
ORDER BY lifetime_value DESC;`,
    indexedMs: 1.12,
    unindexedMs: 14.3,
    cartesianSafe: true,
    explainPlan: [
      { step: 'WindowAgg', detail: 'DENSE_RANK() OVER (ORDER BY sum(i.total) DESC)', cost: '31.40..32.60', rows: 59, timeMs: 1.12 },
      { step: 'HashAggregate', detail: 'Group Key: c.customer_id', cost: '28.50..29.40', rows: 59, timeMs: 0.96 },
      { step: 'Hash Join', detail: 'Hash Cond: (i.customer_id = c.customer_id)', cost: '3.20..22.10', rows: 412, timeMs: 0.61, usesIndex: true },
    ],
    columns: ['clv_rank', 'customer_name', 'country', 'purchases', 'lifetime_value'],
    rows: VIP_CUSTOMERS.slice(0, 8).map((p, idx) => ({
      clv_rank: idx + 1,
      customer_name: p.name,
      country: p.country,
      purchases: p.invoices,
      lifetime_value: `$${p.lifetimeValue.toFixed(2)}`,
    })),
  },
  {
    id: 'artist-tiering',
    title: 'Artist Performance Tiering (CTE + Window)',
    category: 'Catalog & Genre',
    summary: '4-table normalized join classifying creators into Front-Page Promo vs Editorial Spotlight.',
    sql: `WITH artist_sales AS (
    SELECT
        ar.name AS artist_name,
        SUM(il.quantity) AS tracks_purchased,
        ROUND(SUM(il.unit_price * il.quantity), 2) AS artist_revenue
    FROM invoice_line il
    JOIN track t ON il.track_id = t.track_id
    JOIN album al ON t.album_id = al.album_id
    JOIN artist ar ON al.artist_id = ar.artist_id
    GROUP BY ar.artist_id, ar.name
)
SELECT
    DENSE_RANK() OVER (ORDER BY artist_revenue DESC) AS rank,
    artist_name,
    tracks_purchased,
    artist_revenue
FROM artist_sales
ORDER BY artist_revenue DESC;`,
    indexedMs: 2.15,
    unindexedMs: 31.4,
    cartesianSafe: true,
    explainPlan: [
      { step: 'WindowAgg', detail: 'DENSE_RANK() OVER (ORDER BY artist_revenue DESC)', cost: '148.10..151.30', rows: 165, timeMs: 2.15 },
      { step: 'HashAggregate', detail: 'CTE artist_sales · Group Key: ar.artist_id', cost: '142.00..145.20', rows: 165, timeMs: 1.88 },
      { step: 'Merge Join', detail: 'Join track -> album -> artist via idx_album_artist_id', cost: '24.50..122.40', rows: 2240, timeMs: 1.32, usesIndex: true },
    ],
    columns: ['rank', 'artist_name', 'tracks_purchased', 'artist_revenue'],
    rows: ARTIST_TIERS.slice(0, 8).map((a) => ({
      rank: a.rank,
      artist_name: a.name,
      tracks_purchased: a.tracksPurchased,
      artist_revenue: `$${a.revenue.toFixed(2)}`,
    })),
  },
];
