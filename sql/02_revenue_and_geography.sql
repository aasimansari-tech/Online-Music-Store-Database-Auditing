-- ============================================================================
-- 02_revenue_and_geography.sql
-- Macro-Revenue Metrics, Geographic Distribution & Customer Lifetime Value
-- ============================================================================

-- 1. Geographic Revenue Distribution by Country
SELECT
    i.billing_country AS country,
    COUNT(DISTINCT i.customer_id) AS active_customers,
    COUNT(i.invoice_id) AS total_invoices,
    ROUND(SUM(i.total), 2) AS total_revenue,
    ROUND(AVG(i.total), 2) AS avg_order_value
FROM invoice i
GROUP BY i.billing_country
ORDER BY total_revenue DESC;

-- 2. Top-Grossing Cities for Targeted Marketing Budgets
SELECT
    i.billing_city AS city,
    i.billing_country AS country,
    COUNT(i.invoice_id) AS invoice_count,
    ROUND(SUM(i.total), 2) AS city_revenue
FROM invoice i
GROUP BY i.billing_city, i.billing_country
ORDER BY city_revenue DESC
LIMIT 15;

-- 3. Customer Value Lifetime Profile (VIP Patron Identification)
SELECT
    c.customer_id,
    c.first_name || ' ' || c.last_name AS customer_name,
    c.country,
    c.city,
    COUNT(i.invoice_id) AS purchase_frequency,
    ROUND(SUM(i.total), 2) AS lifetime_value,
    ROUND(AVG(i.total), 2) AS avg_ticket_size,
    DENSE_RANK() OVER (ORDER BY SUM(i.total) DESC) AS clv_rank
FROM customer c
JOIN invoice i ON c.customer_id = i.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name, c.country, c.city
ORDER BY lifetime_value DESC;
