-- What the affordability graph must hold before the story is published, read straight from the
-- GraphAr files in public/stories/affordability/graph (`npm run graph -- affordability <keasy's
-- example>`). Run from this directory:
--   duckdb < checks.sql
-- Each check fails the run with error(). The graph's own files are pinned in graph.sha256 beside
-- this one: `sha256sum -c graph.sha256`.
--
-- The measures are the page's (affordability.tsx), written again in SQL: a home is 90 m² at the
-- appraised value; years of pay is its price over the median wage; the payment is an 80 % loan at
-- the year's mean rate and term, in equal monthly instalments; the entry is the other 20 % and
-- about 10 % in taxes and costs.
.mode line
CREATE VIEW years AS FROM read_parquet('../../../public/stories/affordability/graph/vertex/Year/*/chunk0');
CREATE VIEW regions AS FROM read_parquet('../../../public/stories/affordability/graph/vertex/Region/*/chunk0');
CREATE VIEW edges AS FROM read_parquet('../../../public/stories/affordability/graph/edge/RegionYear_region_Region/ordered_by_source/adj_list/*/chunk*');
CREATE VIEW region_years AS
  SELECT ry.*, r.name AS region_name, r.code
  FROM read_parquet('../../../public/stories/affordability/graph/vertex/RegionYear/*/chunk0') ry
  JOIN edges e ON e._graphArSrcIndex = ry._graphArVertexIndex
  JOIN regions r ON r._graphArVertexIndex = e._graphArDstIndex;
CREATE MACRO payment(price, rate, term) AS
  12 * 0.8 * price * (rate / 1200) / (1 - pow(1 + rate / 1200, -term * 12));
CREATE VIEW spain AS
  SELECT *, 90 * appraisedPerM2 AS price, 90 * appraisedPerM2 / wageMedian AS pay_years,
         100 * payment(90 * appraisedPerM2, mortgageRate, mortgageTerm) / wageMedian AS effort,
         100 * payment(90 * appraisedPerM2, mortgageRate, mortgageTerm) / wage25to29 AS effort_young,
         0.3 * 90 * appraisedPerM2 / wage25to29 AS entry_young
  FROM years;
CREATE VIEW rises AS
  SELECT region_name, code,
         100 * (max(salesIndex) FILTER (year = 2024) / max(salesIndex) FILTER (year = 2013) - 1) AS sales,
         100 * (max(wageMedian) FILTER (year = 2024) / max(wageMedian) FILTER (year = 2013) - 1) AS wage,
         max(90 * appraisedPerM2 / wageMedian) FILTER (year = 2024) AS pay_2024,
         max(90 * appraisedPerM2 / wageMedian) FILTER (year = 2013) AS pay_2013
  FROM region_years GROUP BY ALL HAVING wage IS NOT NULL;

-- The shape of the graph: 19 regions (17 communities, Ceuta, Melilla), 18 years (2008 to 2025),
-- every region in every year, and each region-year linked to the region its name names.
SELECT CASE WHEN (SELECT count(*) FROM regions) = 19 AND (SELECT count(*) FROM years) = 18
             AND count(*) = 342 AND count(*) FILTER (WHERE name <> region_name || ' ' || year) = 0
             AND (SELECT min(year) || '-' || max(year) FROM years) = '2008-2025'
  THEN 'graph: 19 regions, 18 years, 342 region-years, each linked to its own region'
  ELSE error('the graph is not 19 regions × 18 years, or a region-year is linked to another region') END AS check_shape
FROM region_years;

-- "The last wage published is 2024's": the page divides by no wage after it, and 2025 has a price.
SELECT CASE WHEN max(year) FILTER (WHERE wageMedian IS NOT NULL) = 2024
             AND max(year) FILTER (WHERE appraisedPerM2 IS NOT NULL AND salesIndex IS NOT NULL) = 2025
  THEN 'the last wage is 2024''s, the last price 2025''s'
  ELSE error('the last wage year is no longer 2024, or the last price year 2025') END AS check_last_year
FROM years;

-- Ceuta and Melilla have prices and no wages; the other 17 have both in 2024.
SELECT CASE WHEN count(*) = 17 THEN '17 communities have a 2024 wage'
  ELSE error(count(*) || ' regions have a 2024 wage, not 17') END AS check_wage_regions
FROM region_years WHERE year = 2024 AND wageMedian IS NOT NULL;

-- Hero and step 1: "7,0 years" in 2024, from 10,2 in 2008 and 7,1 in 2013; the mean is about a
-- fifth above the median.
SELECT CASE WHEN round(max(pay_years) FILTER (year = 2024), 1) = 7.0
             AND round(max(pay_years) FILTER (year = 2008), 1) = 10.2
             AND round(max(pay_years) FILTER (year = 2013), 1) = 7.1
             AND round(100 * (max(wageMean / wageMedian) FILTER (year = 2024) - 1)) = 21
  THEN 'step 1 reads as the page says: 10,2 → 7,1 → 7,0 years'
  ELSE error('step 1''s years of pay no longer hold') END AS check_step1
FROM spain;

-- Step 2: since 2013, the sales price rises "more than twice" the median wage (+65,8 % against
-- +28,7 %) and the appraised value about as much as the wage (+28 %). 2013 is the sales index's
-- lowest year, which is why the page counts from it.
SELECT CASE WHEN round(sales, 1) = 65.8 AND round(appraised, 1) = 28.0 AND round(wage, 1) = 28.7
             AND sales > 2 * wage
             AND round(sales_2025, 1) = 12.7 AND round(sales_vs_2008, 1) = 22.1
             AND (SELECT year FROM years ORDER BY salesIndex LIMIT 1) = 2013
  THEN 'step 2 reads as the page says: +65,8 % sales, +28 % appraised, +28,7 % wage'
  ELSE error('step 2''s rises no longer hold') END AS check_step2
FROM (SELECT 100 * (max(salesIndex) FILTER (year = 2024) / max(salesIndex) FILTER (year = 2013) - 1) AS sales,
             100 * (max(appraisedPerM2) FILTER (year = 2024) / max(appraisedPerM2) FILTER (year = 2013) - 1) AS appraised,
             100 * (max(wageMedian) FILTER (year = 2024) / max(wageMedian) FILTER (year = 2013) - 1) AS wage,
             100 * (max(salesIndex) FILTER (year = 2025) / max(salesIndex) FILTER (year = 2024) - 1) AS sales_2025,
             100 * (max(salesIndex) FILTER (year = 2025) / max(salesIndex) FILTER (year = 2008) - 1) AS sales_vs_2008
      FROM years);

-- Step 3: "In Baleares, 11,4 years of pay. In Extremadura, 3,9." — the two ends of the bars, and
-- only Baleares and Madrid above ten; "since 2013 only Baleares, Madrid and Canarias have added
-- about a year or more [Canarias 0,98], and eleven regions have come down".
SELECT CASE WHEN max(region_name) FILTER (WHERE rank_desc = 1) = 'Balears, Illes'
             AND round(max(pay_2024) FILTER (WHERE rank_desc = 1), 1) = 11.4
             AND max(region_name) FILTER (WHERE rank_asc = 1) = 'Extremadura'
             AND round(max(pay_2024) FILTER (WHERE rank_asc = 1), 1) = 3.9
             AND list_sort(list(code) FILTER (WHERE pay_2024 > 10)) = ['04', '13']
             AND list_sort(list(code) FILTER (WHERE round(pay_2024 - pay_2013, 1) >= 1)) = ['04', '05', '13']
             AND count(*) FILTER (WHERE pay_2024 < pay_2013) = 11
  THEN 'step 3 reads as the page says: Baleares 11,4, Extremadura 3,9, only Baleares and Madrid over ten'
  ELSE error('step 3''s ends no longer hold') END AS check_step3
FROM (SELECT *, rank() OVER (ORDER BY pay_2024 DESC) AS rank_desc, rank() OVER (ORDER BY pay_2024) AS rank_asc FROM rises);

-- Step 4: "In 16 of the 17 communities, the home rises more than the wage"; Extremadura is the one;
-- Madrid +90,8 % against +31,8 %, Baleares +86,2 % against +38,4 %, Extremadura +22 % against +25,7 %.
SELECT CASE WHEN count(*) = 17 AND count(*) FILTER (WHERE sales > wage) = 16
             AND max(region_name) FILTER (WHERE sales <= wage) = 'Extremadura'
             AND max(round(sales, 1) || '/' || round(wage, 1)) FILTER (WHERE code = '13') = '90.8/31.8'
             AND max(round(sales, 1) || '/' || round(wage, 1)) FILTER (WHERE code = '04') = '86.2/38.4'
             AND max(round(sales, 1) || '/' || round(wage, 1)) FILTER (WHERE code = '11') = '22.0/25.7'
  THEN 'step 4 reads as the page says: 16 of 17, Extremadura the exception'
  ELSE error('step 4''s sixteen of seventeen no longer holds') END AS check_step4
FROM rises;

-- Step 5: "the same years of pay, five points more of payment": 49,2 % in 2009, 28,2 % in 2021,
-- 33,6 % in 2024, the mean rate from 1,9 % to 3,3 %, and the years of pay within a tenth of a year.
SELECT CASE WHEN round(max(effort) FILTER (year = 2009), 1) = 49.2
             AND round(max(effort) FILTER (year = 2021), 1) = 28.2
             AND round(max(effort) FILTER (year = 2024), 1) = 33.6
             AND round(max(effort) FILTER (year = 2024) - max(effort) FILTER (year = 2021)) = 5
             AND round(max(mortgageRate) FILTER (year = 2021), 1) = 1.9
             AND round(max(mortgageRate) FILTER (year = 2024), 1) = 3.3
             AND abs(max(pay_years) FILTER (year = 2024) - max(pay_years) FILTER (year = 2021)) < 0.15
             AND min(year) FILTER (WHERE mortgageRate IS NOT NULL) = 2009
  THEN 'step 5 reads as the page says: 28,2 % → 33,6 %, five points'
  ELSE error('step 5''s five points no longer hold') END AS check_step5
FROM spain;

-- Step 6: for 25 to 29, the payment is 36,2 % of the wage and the entry more than two years of it;
-- no wage of that age is negative or missing in a year the page draws.
SELECT CASE WHEN round(max(effort_young) FILTER (year = 2024), 1) = 36.2
             AND max(entry_young) FILTER (year = 2024) > 2
             AND round(max(entry_young) FILTER (year = 2024), 1) = 2.3
             AND count(*) FILTER (WHERE year BETWEEN 2009 AND 2024 AND NOT wage25to29 > 0) = 0
  THEN 'step 6 reads as the page says: 36,2 %, an entry of 2,3 years'
  ELSE error('step 6''s entry no longer holds') END AS check_step6
FROM spain;
