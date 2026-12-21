-- ============================================================================
-- 04_query_optimization_benchmarks.sql
-- Audit Patterns: Avoiding Cartesian Products & Verifying Index-Backed Joins
-- ============================================================================

-- Verify execution plan for multi-table genre revenue aggregation
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT
    g.name AS genre_name,
    SUM(il.unit_price * il.quantity) AS total_revenue
FROM invoice_line il
INNER JOIN track t ON il.track_id = t.track_id
INNER JOIN genre g ON t.genre_id = g.genre_id
GROUP BY g.name
ORDER BY total_revenue DESC;

-- Country-top-genre audit using CTE + Window Function (zero redundant scans)
WITH genre_by_country AS (
    SELECT
        c.country,
        g.name AS genre_name,
        SUM(il.quantity) AS purchases,
        ROUND(SUM(il.unit_price * il.quantity), 2) AS revenue,
        ROW_NUMBER() OVER (
            PARTITION BY c.country
            ORDER BY SUM(il.quantity) DESC, SUM(il.unit_price * il.quantity) DESC
        ) AS rn
    FROM invoice_line il
    JOIN invoice i ON il.invoice_id = i.invoice_id
    JOIN customer c ON i.customer_id = c.customer_id
    JOIN track t ON il.track_id = t.track_id
    JOIN genre g ON t.genre_id = g.genre_id
    GROUP BY c.country, g.name
)
SELECT country, genre_name AS dominant_genre, purchases, revenue
FROM genre_by_country
WHERE rn = 1
ORDER BY revenue DESC;
