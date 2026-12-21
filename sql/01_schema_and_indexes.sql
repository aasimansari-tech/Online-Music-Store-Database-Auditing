-- ============================================================================
-- 01_schema_and_indexes.sql
-- Online Music Store Database Auditing (PostgreSQL / pgAdmin4)
-- Normalized 3NF Relational Schema + Foreign-Key & Composite Indexing
-- ============================================================================

-- 1. CUSTOMER & BILLING INGESTION SILO
CREATE TABLE IF NOT EXISTS customer (
    customer_id     SERIAL PRIMARY KEY,
    first_name      VARCHAR(40) NOT NULL,
    last_name       VARCHAR(20) NOT NULL,
    company         VARCHAR(80),
    address         VARCHAR(70),
    city            VARCHAR(40),
    state           VARCHAR(40),
    country         VARCHAR(40) NOT NULL,
    postal_code     VARCHAR(10),
    phone           VARCHAR(24),
    email           VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS invoice (
    invoice_id          SERIAL PRIMARY KEY,
    customer_id         INT NOT NULL REFERENCES customer(customer_id) ON DELETE RESTRICT,
    invoice_date        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    billing_address     VARCHAR(70),
    billing_city        VARCHAR(40),
    billing_state       VARCHAR(40),
    billing_country     VARCHAR(40) NOT NULL,
    billing_postal_code VARCHAR(10),
    total               NUMERIC(10, 2) NOT NULL CHECK (total >= 0)
);

-- 2. MEDIA CATALOG LAYER
CREATE TABLE IF NOT EXISTS artist (
    artist_id   SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS album (
    album_id    SERIAL PRIMARY KEY,
    title       VARCHAR(160) NOT NULL,
    artist_id   INT NOT NULL REFERENCES artist(artist_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS genre (
    genre_id    SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS media_type (
    media_type_id   SERIAL PRIMARY KEY,
    name            VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS track (
    track_id        SERIAL PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    album_id        INT REFERENCES album(album_id) ON DELETE SET NULL,
    media_type_id   INT NOT NULL REFERENCES media_type(media_type_id),
    genre_id        INT REFERENCES genre(genre_id),
    composer        VARCHAR(220),
    milliseconds    INT NOT NULL CHECK (milliseconds > 0),
    bytes           INT,
    unit_price      NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

CREATE TABLE IF NOT EXISTS invoice_line (
    invoice_line_id SERIAL PRIMARY KEY,
    invoice_id      INT NOT NULL REFERENCES invoice(invoice_id) ON DELETE CASCADE,
    track_id        INT NOT NULL REFERENCES track(track_id) ON DELETE RESTRICT,
    unit_price      NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    quantity        INT NOT NULL CHECK (quantity > 0)
);

-- 3. CURATED CONTENT LAYER
CREATE TABLE IF NOT EXISTS playlist (
    playlist_id SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS playlist_track (
    playlist_id INT NOT NULL REFERENCES playlist(playlist_id) ON DELETE CASCADE,
    track_id    INT NOT NULL REFERENCES track(track_id) ON DELETE CASCADE,
    PRIMARY KEY (playlist_id, track_id)
);

-- ============================================================================
-- PERFORMANCE INDEXES (Prevent Sequential Scans & Support Hash/Merge Joins)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_invoice_customer_id      ON invoice(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoice_billing_geo      ON invoice(billing_country, billing_city);
CREATE INDEX IF NOT EXISTS idx_invoice_line_invoice_id  ON invoice_line(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_line_track_id    ON invoice_line(track_id);
CREATE INDEX IF NOT EXISTS idx_track_album_id           ON track(album_id);
CREATE INDEX IF NOT EXISTS idx_track_genre_id           ON track(genre_id);
CREATE INDEX IF NOT EXISTS idx_album_artist_id          ON album(artist_id);
CREATE INDEX IF NOT EXISTS idx_playlist_track_track_id  ON playlist_track(track_id);
