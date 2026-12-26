-- What the affordability graph must hold before the story is published, read straight from the
-- GraphAr files in public/stories/affordability/graph (`npm run graph -- affordability <keasy's
-- example>`). Run from this directory:
--   duckdb < checks.sql
-- Each check fails the run with error(). The graph's own files are pinned in graph.sha256 beside
-- this one: `sha256sum -c graph.sha256`.
--
-- The measures are the page's (affordability.tsx), written again in SQL: a home is 90 m² at the
-- appraised value; years of pay is its price over the wage cost per worker (`salary`); the payment
-- is an 80 % loan at the year's mean rate and term, in equal monthly instalments; the entry is the
-- other 20 % and about 10 % in taxes and costs; the share bought without a mortgage is the
-- notaries' sales less their loans to buy a home, over their sales. Each figure the page quotes is a `Read` of the same
-- graph; what is checked here is what a sentence says in words.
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
  SELECT *, 90 * appraisedPerM2 / salary AS pay_years,
         100 * payment(90 * appraisedPerM2, mortgageRate, mortgageTerm) / salary AS effort,
         100 * payment(90 * appraisedPerM2, mortgageRate, mortgageTerm) / wage25to29 AS effort_young,
         100 * payment(90 * appraisedPerM2, mortgageRate, mortgageTerm) / wageMedian AS effort_median,
         0.3 * 90 * appraisedPerM2 / wage25to29 AS entry_young,
         100 * (1 - mortgagedSales / sales) AS cash
  FROM years;
CREATE VIEW by_region AS
  SELECT region_name, code,
         100 * (max(salesIndex) FILTER (year = 2025) / max(salesIndex) FILTER (year = 2013) - 1) AS sales,
         100 * (max(salary) FILTER (year = 2025) / max(salary) FILTER (year = 2013) - 1) AS wage,
         max(90 * appraisedPerM2 / salary) FILTER (year = 2026) AS pay_now,
         max(90 * appraisedPerM2 / salary) FILTER (year = 2007) AS pay_peak,
         max(100 * (1 - mortgagedSales / sales)) FILTER (year = 2025) AS cash
  FROM region_years GROUP BY ALL HAVING wage IS NOT NULL;

-- The shape of the graph: 19 regions (17 communities, Ceuta, Melilla), Spain's years 1977 to 2026,
-- each region in each year 2000 to 2026, linked to its own region, each year to the next (49 of
-- Spain's, 26 for each region), and each with its years of pay where it has a wage: the graph
-- places a year by it.
SELECT CASE WHEN (SELECT count(*) FROM regions) = 19
             AND (SELECT min(year) || '-' || max(year) || '/' || count(*) FROM years) = '1977-2026/50'
             AND count(*) = 19 * 27 AND min(year) = 2000
             AND count(*) FILTER (WHERE name <> region_name || ' ' || year) = 0
             AND count(*) FILTER (WHERE (salary IS NULL) <> (yearsOfPay IS NULL)) = 0
             AND (SELECT count(*) FROM read_parquet('../../../public/stories/affordability/graph/edge/Year_next_Year/ordered_by_source/adj_list/*/chunk*')) = 49
             AND (SELECT count(*) FROM read_parquet('../../../public/stories/affordability/graph/edge/RegionYear_next_RegionYear/ordered_by_source/adj_list/*/chunk*')) = 19 * 26
  THEN 'graph: 19 regions, Spain 1977-2026, 513 region-years, each year joined to the next'
  ELSE error('the graph is not the shape the page reads') END AS check_shape
FROM region_years;

-- "2026 is its first two quarters": the current year is January to June, and the sales index has
-- no quarter of it, so steps 2 and 4 end in 2025. The wage structure survey ends in 2024 (step 6).
SELECT CASE WHEN max(year) = 2026 AND max(quarters) FILTER (year = 2026) = 2
             AND min(quarters) FILTER (year < 2026) = 4
             AND max(year) FILTER (WHERE salesIndex IS NOT NULL) = 2025
             AND max(year) FILTER (WHERE wageMedian IS NOT NULL) = 2024
             AND max(year) FILTER (WHERE wage25to29 IS NOT NULL) = 2024
             AND min(year) FILTER (WHERE salary IS NOT NULL) = 2000
             AND min(year) FILTER (WHERE priceToIncome IS NOT NULL) = 1987
             AND count(*) FILTER (WHERE oecdPriceToIncome IS NULL) = 0
             AND max(year) FILTER (WHERE sales IS NOT NULL) = 2025 AND min(year) FILTER (WHERE sales IS NOT NULL) = 2007
             AND max(year) FILTER (WHERE companyBuyers IS NOT NULL) = 2025
  THEN 'years: 2026 is January to June; sales to 2025; the survey to 2024; pay from 2000; the OECD throughout; the notaries 2007-2025'
  ELSE error('a series has gained or lost a year: the page''s years no longer hold') END AS check_years
FROM years;

-- Hero: "the highest since 2010", in our years of pay and in the Banco de España's.
SELECT CASE WHEN max(pay_years) FILTER (year BETWEEN 2011 AND 2025) < max(pay_years) FILTER (year = 2026)
             AND max(pay_years) FILTER (year = 2010) > max(pay_years) FILTER (year = 2026)
             AND max(priceToIncome) FILTER (year BETWEEN 2011 AND 2025) < max(priceToIncome) FILTER (year = 2026)
             AND max(priceToIncome) FILTER (year = 2010) > max(priceToIncome) FILTER (year = 2026)
  THEN 'hero: the highest since 2010 by both measures'
  ELSE error('the hero''s "highest since 2010" no longer holds') END AS check_hero
FROM spain;

-- Step 1: on the OECD's price over income, the turns the chart labels and the text names: 1978 tops
-- the Transition, 1982 is its bottom, 1991 tops the first bubble, 2007 is the highest of all, 2015
-- the bottom after it; "more than twice 1982" today, and "the highest since 2010". The bank's own
-- series tops in 1991 and 2007 too ("three measures that mark the same stretches").
SELECT CASE WHEN (SELECT year FROM spain WHERE year < 1987 ORDER BY oecdPriceToIncome DESC LIMIT 1) = 1978
             AND (SELECT year FROM spain WHERE year < 1987 ORDER BY oecdPriceToIncome LIMIT 1) = 1982
             AND (SELECT year FROM spain WHERE year BETWEEN 1983 AND 2000 ORDER BY oecdPriceToIncome DESC LIMIT 1) = 1991
             AND (SELECT year FROM spain ORDER BY oecdPriceToIncome DESC LIMIT 1) = 2007
             AND (SELECT year FROM spain WHERE year > 2007 ORDER BY oecdPriceToIncome LIMIT 1) = 2015
             AND max(oecdPriceToIncome) FILTER (year = 2026) > 2 * max(oecdPriceToIncome) FILTER (year = 1982)
             AND max(oecdPriceToIncome) FILTER (year BETWEEN 2011 AND 2025) < max(oecdPriceToIncome) FILTER (year = 2026)
             AND max(oecdPriceToIncome) FILTER (year = 2010) > max(oecdPriceToIncome) FILTER (year = 2026)
             AND (SELECT year FROM spain WHERE year < 2000 ORDER BY priceToIncome DESC LIMIT 1) = 1991
             AND (SELECT year FROM spain ORDER BY priceToIncome DESC LIMIT 1) = 2007
             AND (SELECT year FROM spain WHERE pay_years IS NOT NULL ORDER BY pay_years DESC LIMIT 1) = 2007
  THEN 'step 1 reads as the page says: 1978, 1982, 1991, 2007, 2015; today ' || round(max(oecdPriceToIncome) FILTER (year = 2026) / max(oecdPriceToIncome) FILTER (year = 1982), 2) || ' times 1982'
  ELSE error('step 1''s turns no longer hold') END AS check_step1
FROM spain;

-- Step 2: from 2013 (the sales index's lowest year) to 2025, sales rose "more than three times" as
-- much as pay; in 2025 sales stand above 2007.
SELECT CASE WHEN sales > 3 * wage AND appraised > wage AND sales_vs_peak > 0
             AND (SELECT year FROM years WHERE salesIndex IS NOT NULL ORDER BY salesIndex LIMIT 1) = 2013
  THEN 'step 2 reads as the page says: sales +' || round(sales, 1) || ' % against pay +' || round(wage, 1) || ' %'
  ELSE error('step 2''s "more than three times" no longer holds') END AS check_step2
FROM (SELECT 100 * (max(salesIndex) FILTER (year = 2025) / max(salesIndex) FILTER (year = 2013) - 1) AS sales,
             100 * (max(appraisedPerM2) FILTER (year = 2025) / max(appraisedPerM2) FILTER (year = 2013) - 1) AS appraised,
             100 * (max(salary) FILTER (year = 2025) / max(salary) FILTER (year = 2013) - 1) AS wage,
             100 * (max(salesIndex) FILTER (year = 2025) / max(salesIndex) FILTER (year = 2007) - 1) AS sales_vs_peak
      FROM years);

-- Step 3: Baleares and Extremadura are the two ends of the bars; "Baleares is the only region
-- already past its 2007 peak"; and the opinion's "in Baleares and Madrid ten years or more".
SELECT CASE WHEN max(code) FILTER (WHERE rank_desc = 1) = '04' AND max(code) FILTER (WHERE rank_asc = 1) = '11'
             AND list(code) FILTER (WHERE pay_now > pay_peak) = ['04']
             AND list_sort(list(code) FILTER (WHERE pay_now >= 10)) = ['04', '13']
             AND count(*) = 17
  THEN 'step 3 reads as the page says: Baleares to Extremadura, only Baleares past 2007'
  ELSE error('step 3''s sentences no longer hold') END AS check_step3
FROM (SELECT *, rank() OVER (ORDER BY pay_now DESC) AS rank_desc, rank() OVER (ORDER BY pay_now) AS rank_asc FROM by_region);

-- Step 4: "in all 17 regions homes rose more than pay", 2013 to 2025; Extremadura is where they
-- are closest.
SELECT CASE WHEN count(*) = 17 AND count(*) FILTER (WHERE sales > wage) = 17
             AND arg_min(code, sales - wage) = '11'
  THEN 'step 4 reads as the page says: all 17, Extremadura the closest'
  ELSE error('step 4''s "all 17" no longer holds') END AS check_step4
FROM by_region;

-- Step 5: "almost half" bought without a mortgage in 2025; "more than in the bubble and fewer than
-- in the crisis" (2007 below, 2013 above, 2013 the highest); "it has fallen since, with a rise in
-- 2023"; companies buy less than in 2013, their highest.
SELECT CASE WHEN max(cash) FILTER (year = 2025) BETWEEN 45 AND 50
             AND max(cash) FILTER (year = 2007) < max(cash) FILTER (year = 2025)
             AND max(cash) FILTER (year = 2025) < max(cash) FILTER (year = 2013)
             AND (SELECT year FROM spain WHERE cash IS NOT NULL ORDER BY cash DESC LIMIT 1) = 2013
             AND regr_slope(cash, year) FILTER (year >= 2013) < 0
             AND max(cash) FILTER (year = 2023) > max(cash) FILTER (year = 2022)
             AND max(cash) FILTER (year = 2023) > max(cash) FILTER (year = 2024)
             AND max(companyBuyers) FILTER (year = 2025) < max(companyBuyers) FILTER (year = 2013)
             AND (SELECT year FROM spain ORDER BY companyBuyers DESC NULLS LAST LIMIT 1) = 2013
  THEN 'step 5 reads as the page says: ' || round(max(cash) FILTER (year = 2025), 1) || ' % without a mortgage in 2025'
  ELSE error('step 5''s shares no longer hold') END AS check_step5
FROM spain;

-- Step 5's regions: the Valencian Community buys most without a mortgage and Madrid least, with
-- Castilla-La Mancha among the three highest and the Basque Country second lowest.
SELECT CASE WHEN arg_max(code, cash) = '10' AND arg_min(code, cash) = '13'
             AND list(code ORDER BY cash DESC)[1:3] @> ['08']
             AND list(code ORDER BY cash)[2] = '16'
  THEN 'step 5''s regions read as the page says: the Valencian Community to Madrid'
  ELSE error('step 5''s regions no longer hold') END AS check_step5_regions
FROM by_region;

-- Step 6, in 2024: at 25 to 29 the payment takes more than on the median, and the entry is "more
-- than two years" of that pay; no wage of that age is negative or missing in a year the page draws.
SELECT CASE WHEN max(effort_young) FILTER (year = 2024) > max(effort_median) FILTER (year = 2024)
             AND max(entry_young) FILTER (year = 2024) > 2
             AND count(*) FILTER (WHERE year BETWEEN 2009 AND 2024 AND NOT wage25to29 > 0) = 0
  THEN 'step 6 reads as the page says: an entry of more than two years at 25 to 29'
  ELSE error('step 6''s entry no longer holds') END AS check_step6
FROM spain;
