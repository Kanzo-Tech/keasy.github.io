-- What the housing story must hold before it is published, over the tables build.sql wrote.
-- Each check fails the run with error(); the ones that only report print what the page has to say.
.mode line
CREATE VIEW spain AS FROM '../../../public/stories/housing/spain.parquet';
CREATE VIEW provinces AS FROM '../../../public/stories/housing/provinces.parquet';
CREATE VIEW municipalities AS FROM '../../../public/stories/housing/municipalities.parquet';

-- The 52 provinces add up to Spain, so steps 1 and 2 read provinces and lose nothing.
SELECT CASE WHEN count(*) = 52 AND sum(p.vacant) = (SELECT vacant FROM spain) AND sum(p.dwellings) = (SELECT dwellings FROM spain)
  THEN 'provinces add up to Spain: ' || sum(p.vacant) || ' vacant of ' || sum(p.dwellings)
  ELSE error('provinces do not add up to Spain') END AS check_provinces FROM provinces p;

-- No province's municipalities add up to more than the province.
SELECT CASE WHEN count(*) = 0 THEN 'no province is exceeded by its municipalities'
  ELSE error(count(*) || ' provinces are exceeded by their municipalities') END AS check_municipalities
FROM (SELECT province_code, sum(vacant) v, sum(dwellings) d FROM municipalities GROUP BY 1) m
JOIN provinces p ON p.code = m.province_code WHERE m.v > p.vacant OR m.d > p.dwellings;

-- What the INE leaves out at municipality level: the page says it beside every municipal figure.
SELECT count(*) AS published_municipalities, min(dwellings) AS smallest_published,
       (SELECT vacant FROM spain) - sum(vacant) AS vacant_in_unpublished_municipalities
FROM municipalities;

-- Every municipality of over 10,000 inhabitants with a rent index has its census row.
SELECT count(*) AS municipalities_with_rent_index FROM municipalities WHERE rent_index_2024 IS NOT NULL;

-- Open question: what the INE's asterisk after a name means. Not published until it is known.
SELECT count(*) AS municipalities_with_asterisk FROM municipalities WHERE ine_asterisk;
