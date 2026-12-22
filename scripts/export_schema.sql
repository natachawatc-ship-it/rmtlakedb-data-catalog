-- ============================================================================
-- RMTLakeDB (DB3) Schema Export Query for:
--   1. Schemas starting with bi_pm / bi.pm
--   2. Schema dbo where TABLE_NAME starts with KPI (or MS_KPI)
-- ============================================================================
-- Run this query in Microsoft Fabric SQL Query Editor, SSMS, or Azure Data Studio
-- connected to database [RMTLAKEDB], export the result as CSV, and click
-- "นำเข้า harvest.json / CSV Schema" in the Data Catalog (#model page) to
-- auto-group and browse every bi_pm* / bi.pm* and dbo.KPI* table & column.
-- ============================================================================

SELECT
    t.TABLE_SCHEMA,
    t.TABLE_NAME,
    t.TABLE_TYPE,
    c.ORDINAL_POSITION,
    c.COLUMN_NAME,
    CASE
        WHEN c.CHARACTER_MAXIMUM_LENGTH IS NOT NULL AND c.CHARACTER_MAXIMUM_LENGTH > 0
            THEN c.DATA_TYPE + '(' + CAST(c.CHARACTER_MAXIMUM_LENGTH AS VARCHAR(10)) + ')'
        WHEN c.NUMERIC_PRECISION IS NOT NULL AND c.DATA_TYPE IN ('decimal', 'numeric')
            THEN c.DATA_TYPE + '(' + CAST(c.NUMERIC_PRECISION AS VARCHAR(10)) + ',' + CAST(ISNULL(c.NUMERIC_SCALE, 0) AS VARCHAR(10)) + ')'
        ELSE c.DATA_TYPE
    END AS DATA_TYPE
FROM INFORMATION_SCHEMA.TABLES t
JOIN INFORMATION_SCHEMA.COLUMNS c
  ON t.TABLE_SCHEMA = c.TABLE_SCHEMA
 AND t.TABLE_NAME   = c.TABLE_NAME
WHERE LOWER(t.TABLE_SCHEMA) LIKE 'bi_pm%'
   OR LOWER(t.TABLE_SCHEMA) LIKE 'bi.pm%'
   OR (
        LOWER(t.TABLE_SCHEMA) = 'dbo'
        AND (LOWER(t.TABLE_NAME) LIKE 'kpi%' OR LOWER(t.TABLE_NAME) LIKE 'ms_kpi%')
      )
ORDER BY
    t.TABLE_SCHEMA,
    t.TABLE_NAME,
    c.ORDINAL_POSITION;
