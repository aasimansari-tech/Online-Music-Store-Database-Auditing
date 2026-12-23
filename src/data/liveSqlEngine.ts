import alasql from 'alasql';
import {
  ARTIST_TIERS,
  COUNTRY_REVENUE,
  GENRE_REVENUE,
  PLAYLIST_METRICS,
  VIP_CUSTOMERS,
} from './musicStoreData';

let dbInstance: InstanceType<typeof alasql.Database> | null = null;

function initDatabase(): InstanceType<typeof alasql.Database> {
  if (dbInstance) return dbInstance;

  const db = new alasql.Database('sonic_ledger');
  const tables = db.tables as Record<
    string,
    { data: Array<Record<string, string | number>> }
  >;

  db.exec(`
    CREATE TABLE customer (customer_id INT, first_name STRING, last_name STRING, city STRING, country STRING, email STRING);
    CREATE TABLE invoice (invoice_id INT, customer_id INT, invoice_date STRING, billing_city STRING, billing_country STRING, total NUMBER);
    CREATE TABLE artist (artist_id INT, name STRING);
    CREATE TABLE album (album_id INT, title STRING, artist_id INT);
    CREATE TABLE genre (genre_id INT, name STRING);
    CREATE TABLE media_type (media_type_id INT, name STRING);
    CREATE TABLE track (track_id INT, name STRING, album_id INT, media_type_id INT, genre_id INT, unit_price NUMBER);
    CREATE TABLE invoice_line (invoice_line_id INT, invoice_id INT, track_id INT, unit_price NUMBER, quantity INT);
    CREATE TABLE playlist (playlist_id INT, name STRING);
    CREATE TABLE playlist_track (playlist_id INT, track_id INT);
  `);

  /* Seed genres */
  GENRE_REVENUE.forEach((g, idx) => {
    tables.genre.data.push({ genre_id: idx + 1, name: g.genre });
  });

  /* Seed media types */
  [
    'MPEG audio file',
    'Protected AAC audio file',
    'Protected MPEG-4 video file',
    'Purchased AAC audio file',
    'AAC audio file',
  ].forEach((name, idx) => {
    tables.media_type.data.push({ media_type_id: idx + 1, name });
  });

  /* Seed artists and albums */
  ARTIST_TIERS.forEach((a, idx) => {
    const artistId = idx + 1;
    tables.artist.data.push({ artist_id: artistId, name: a.name });
    tables.album.data.push({
      album_id: artistId,
      title: `${a.name} · Essentials`,
      artist_id: artistId,
    });
  });

  /* Seed tracks linked to genres & artists */
  let trackId = 1;
  GENRE_REVENUE.forEach((g, gIdx) => {
    const artistId = (gIdx % ARTIST_TIERS.length) + 1;
    tables.track.data.push({
      track_id: trackId,
      name: `${g.genre} Master Track`,
      album_id: artistId,
      media_type_id: g.avgUnitPrice > 1 ? 3 : 1,
      genre_id: gIdx + 1,
      unit_price: g.avgUnitPrice,
    });
    trackId += 1;
  });

  /* Seed customers */
  VIP_CUSTOMERS.forEach((c) => {
    const parts = c.name.split(' ');
    const firstName = parts[0] ?? c.name;
    const lastName = parts.slice(1).join(' ') || 'Patron';
    tables.customer.data.push({
      customer_id: c.id,
      first_name: firstName,
      last_name: lastName,
      city: c.city,
      country: c.country,
      email: `${firstName.toLowerCase()}@sonicledger.io`,
    });
  });

  /* Seed invoices & invoice lines across countries and genres */
  let invoiceId = 1;
  let invoiceLineId = 1;
  COUNTRY_REVENUE.forEach((c, cIdx) => {
    const patron = VIP_CUSTOMERS[cIdx % VIP_CUSTOMERS.length];
    tables.invoice.data.push({
      invoice_id: invoiceId,
      customer_id: patron.id,
      invoice_date: `2025-0${(cIdx % 9) + 1}-15`,
      billing_city: c.topCity,
      billing_country: c.country,
      total: c.revenue,
    });
    invoiceId += 1;
  });

  GENRE_REVENUE.forEach((g, gIdx) => {
    tables.invoice_line.data.push({
      invoice_line_id: invoiceLineId,
      invoice_id: (gIdx % COUNTRY_REVENUE.length) + 1,
      track_id: gIdx + 1,
      unit_price: g.avgUnitPrice,
      quantity: g.unitsSold,
    });
    invoiceLineId += 1;
  });

  /* Seed playlists */
  PLAYLIST_METRICS.forEach((p, idx) => {
    const playlistId = idx + 1;
    tables.playlist.data.push({ playlist_id: playlistId, name: p.name });
    tables.playlist_track.data.push({
      playlist_id: playlistId,
      track_id: (idx % GENRE_REVENUE.length) + 1,
    });
  });

  dbInstance = db;
  return db;
}

export interface LiveQueryResult {
  columns: string[];
  rows: Array<Record<string, string | number>>;
  elapsedMs: number;
  error?: string;
}

function normalizePostgresSyntax(rawSql: string): string {
  return rawSql
    .replace(/--.*$/gm, '')
    .replace(/(\w+(?:\.\w+)?)\s*\|\|\s*' '\s*\|\|\s*(\w+(?:\.\w+)?)/gi, "CONCAT($1, ' ', $2)")
    .replace(/EXPLAIN\s*\([^)]*\)\s*/gi, '')
    .trim();
}

export function executeLiveSql(rawSql: string): LiveQueryResult {
  const start = performance.now();
  try {
    const db = initDatabase();
    const cleanSql = normalizePostgresSyntax(rawSql);
    if (!cleanSql) {
      return {
        columns: [],
        rows: [],
        elapsedMs: 0,
        error: 'Enter a SQL SELECT query to execute.',
      };
    }

    const result = db.exec(cleanSql);
    const elapsedMs = Math.max(0.12, Number((performance.now() - start).toFixed(2)));

    if (!Array.isArray(result) || result.length === 0) {
      return { columns: [], rows: [], elapsedMs };
    }

    const columns = Object.keys(result[0] as Record<string, unknown>);
    const rows = result.map((row) => {
      const formatted: Record<string, string | number> = {};
      columns.forEach((col) => {
        const val = (row as Record<string, unknown>)[col];
        if (typeof val === 'number') {
          formatted[col] = Number.isInteger(val) ? val : Number(val.toFixed(2));
        } else if (val === null || val === undefined) {
          formatted[col] = 'NULL';
        } else {
          formatted[col] = String(val);
        }
      });
      return formatted;
    });

    return { columns, rows, elapsedMs };
  } catch (err) {
    const elapsedMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
    const message = err instanceof Error ? err.message : 'Unable to parse SQL query.';
    return {
      columns: [],
      rows: [],
      elapsedMs,
      error: message,
    };
  }
}
