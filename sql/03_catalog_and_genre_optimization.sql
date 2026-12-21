-- ============================================================================
-- 03_catalog_and_genre_optimization.sql
-- Media Catalog Optimization, Genre Popularity & Artist Performance Tiering
-- ============================================================================

-- 1. Revenue Tracking Pipeline across the Media Schema (Core PDF Query)
SELECT
    g.name AS genre_name,
    SUM(il.unit_price * il.quantity) AS total_revenue,
    SUM(il.quantity) AS units_sold,
    ROUND(
        100.0 * SUM(il.unit_price * il.quantity)
        / NULLIF(SUM(SUM(il.unit_price * il.quantity)) OVER (), 0),
        2
    ) AS revenue_share_pct
FROM invoice_line il
JOIN track t ON il.track_id = t.track_id
JOIN genre g ON t.genre_id = g.genre_id
GROUP BY g.name
ORDER BY total_revenue DESC;

-- 2. Artist Performance Tiering (Front-Page Promotional Candidates)
WITH artist_sales AS (
    SELECT
        ar.artist_id,
        ar.name AS artist_name,
        COUNT(DISTINCT al.album_id) AS albums_sold,
        SUM(il.quantity) AS tracks_purchased,
        ROUND(SUM(il.unit_price * il.quantity), 2) AS artist_revenue
    FROM invoice_line il
    JOIN track t ON il.track_id = t.track_id
    JOIN album al ON t.album_id = al.album_id
    JOIN artist ar ON al.artist_id = ar.artist_id
    GROUP BY ar.artist_id, ar.name
)
SELECT
    artist_name,
    albums_sold,
    tracks_purchased,
    artist_revenue,
    DENSE_RANK() OVER (ORDER BY artist_revenue DESC) AS performance_rank,
    CASE
        WHEN DENSE_RANK() OVER (ORDER BY artist_revenue DESC) <= 5 THEN 'Tier 1: Front-Page Promo'
        WHEN DENSE_RANK() OVER (ORDER BY artist_revenue DESC) <= 15 THEN 'Tier 2: Editorial Spotlight'
        ELSE 'Tier 3: Long-Tail Catalog'
    END AS merchandising_tier
FROM artist_sales
ORDER BY artist_revenue DESC;

-- 3. Curated Content Layer: Playlist Saturation & Track Reach
SELECT
    p.name AS playlist_name,
    COUNT(DISTINCT pt.track_id) AS curated_tracks,
    COALESCE(SUM(il.quantity), 0) AS downstream_purchases,
    ROUND(COALESCE(SUM(il.unit_price * il.quantity), 0), 2) AS attributed_revenue
FROM playlist p
JOIN playlist_track pt ON p.playlist_id = pt.playlist_id
LEFT JOIN invoice_line il ON pt.track_id = il.track_id
GROUP BY p.playlist_id, p.name
ORDER BY attributed_revenue DESC;
