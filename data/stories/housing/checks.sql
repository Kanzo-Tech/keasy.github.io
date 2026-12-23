-- What the housing graph must hold before the story is published, read straight from the GraphAr
-- files keasy exported into public/stories/housing/graph. Run from this directory:
--   duckdb < checks.sql
-- Each check fails the run with error(); the ones that only report print what the page has to say.
-- The graph's own files are pinned in graph.sha256 beside this one: `sha256sum -c graph.sha256`.
.mode line
-- A vertex's index is its row in its type's one chunk (keasy writes a type in one chunk this small).
CREATE VIEW provinces AS SELECT file_row_number AS id, * EXCLUDE file_row_number
  FROM read_parquet('../../../public/stories/housing/graph/vertex/Province/*/chunk0', file_row_number = true);
CREATE VIEW towns AS SELECT file_row_number AS id, * EXCLUDE file_row_number
  FROM read_parquet('../../../public/stories/housing/graph/vertex/Municipality/*/chunk0', file_row_number = true);
-- A town's province is its INE code's first two digits; the graph says it with an edge, and the
-- edge must agree.
CREATE VIEW edges AS FROM read_parquet('../../../public/stories/housing/graph/edge/Municipality_containedInPlace_Province/ordered_by_source/adj_list/*/chunk*');

-- The INE's national row of table 59531 (Spain, 1 January 2021). The 52 provinces add up to it, so
-- steps 1 and 2 read provinces and lose nothing.
SELECT CASE WHEN count(*) = 52 AND sum(vacant) = 3828307 AND sum(dwellings) = 26623708
  THEN 'provinces add up to Spain: ' || sum(vacant) || ' vacant of ' || sum(dwellings)
  ELSE error('provinces do not add up to Spain''s 3,828,307 vacant of 26,623,708') END AS check_provinces
FROM provinces;

-- Every town has exactly one edge to a province, and it is the province its code names.
SELECT CASE WHEN (SELECT count(*) FROM edges) = (SELECT count(*) FROM towns)
             AND count(*) FILTER (WHERE left(t.code, 2) <> p.code) = 0
  THEN 'every town is linked to its own province: ' || count(*) || ' edges'
  ELSE error('a town is not linked to the province its code names') END AS check_edges
FROM towns t
JOIN edges e ON e._graphArSrcIndex = t.id
JOIN provinces p ON p.id = e._graphArDstIndex;

-- No province's towns add up to more than the province.
SELECT CASE WHEN count(*) = 0 THEN 'no province is exceeded by its towns'
  ELSE error(count(*) || ' provinces are exceeded by their towns') END AS check_towns
FROM (SELECT left(code, 2) AS province, sum(vacant) v, sum(dwellings) d FROM towns GROUP BY 1) m
JOIN provinces p ON p.code = m.province WHERE m.v > p.vacant OR m.d > p.dwellings;

-- What the INE leaves out at town level (towns of 1,000 inhabitants or fewer): the page says it
-- beside every town figure.
SELECT count(*) AS published_towns, min(dwellings) AS smallest_published,
       (SELECT sum(vacant) FROM provinces) - sum(vacant) AS vacant_in_unpublished_towns
FROM towns;

-- The towns of over 10,000 inhabitants with a rent index (none in the Basque Country or Navarre).
SELECT count(*) AS towns_with_rent_index FROM towns WHERE rentIndex IS NOT NULL;

-- Open question: what the INE's asterisk after a name means. Not published until it is known.
SELECT count(*) AS towns_with_asterisk FROM towns WHERE ineAsterisk;

-- What the prose says in words, checked here because no chart on the page computes it. Each one
-- fails the run when the graph stops saying it, and the sentence has to change with it.

-- Step 1: "Lugo and Ourense lead" by share; Madrid, Barcelona and the Basque provinces are at the
-- bottom" by share, and "Barcelona has more empty homes than any other province, and Madrid is third".
SELECT CASE WHEN list_sort(list(name) FILTER (WHERE share_rank <= 2)) = ['Lugo', 'Ourense']
             AND list_sort(list(name) FILTER (WHERE share_rank >= 48))
                 = ['Araba/Álava', 'Barcelona', 'Bizkaia', 'Gipuzkoa', 'Madrid']
             AND max(name) FILTER (WHERE count_rank = 1) = 'Barcelona'
             AND max(name) FILTER (WHERE count_rank = 3) = 'Madrid'
  THEN 'step 2 reads as the page says' ELSE error('step 2''s sentence no longer holds') END AS check_step2
FROM (SELECT name, rank() OVER (ORDER BY vacant / dwellings DESC) share_rank,
             rank() OVER (ORDER BY vacant DESC) count_rank FROM provinces);

-- Step 2's note: the towns the INE leaves out have "about a third" of their homes empty.
SELECT CASE WHEN s BETWEEN 30 AND 36.5 THEN 'unpublished towns: ' || round(s, 1) || '% empty'
  ELSE error('the unpublished towns are not about a third empty: ' || s) END AS check_unpublished
FROM (SELECT 100.0 * ((SELECT sum(vacant) FROM provinces) - sum(vacant))
                   / ((SELECT sum(dwellings) FROM provinces) - sum(dwellings)) s FROM towns);

-- Step 1 and the opinion: "more than half of them are in the towns of over 10,000 people where the INE
-- measures rent".
SELECT CASE WHEN 2 * sum(vacant) > (SELECT sum(vacant) FROM provinces)
  THEN 'rent towns hold ' || round(100.0 * sum(vacant) / (SELECT sum(vacant) FROM provinces), 1) || '% of empty homes'
  ELSE error('the rent towns do not hold more than half the empty homes') END AS check_half
FROM towns WHERE rentIndex IS NOT NULL;

-- Step 4: "the tie is weak ... a correlation of −0.21".
SELECT CASE WHEN round(corr(rentIndex, vacant / dwellings), 2) = -0.21 THEN 'rent and empty share: r = -0.21'
  ELSE error('the correlation the note quotes is not -0.21') END AS check_correlation
FROM towns WHERE rentIndex IS NOT NULL;

-- "Even where rents rose most, one home in ten stands shut", and "in every one of those towns,
-- empty homes outnumber tourist flats"; the same for the big cities of step 5.
SELECT CASE WHEN round(100.0 * sum(vacant) / sum(dwellings)) = 10 AND count(*) FILTER (WHERE vacant <= touristDwellings) = 0
  THEN 'rent risen 30% or more: ' || round(100.0 * sum(vacant) / sum(dwellings), 1) || '% empty, every town more empty homes than tourist flats'
  ELSE error('the towns where rent rose most do not read as the page says') END AS check_rent_rose
FROM towns WHERE rentIndex >= 130;
SELECT CASE WHEN count(*) FILTER (WHERE vacant <= touristDwellings) = 0
  THEN 'every big city has more empty homes than tourist flats'
  ELSE error('a big city has as many tourist flats as empty homes') END AS check_big_cities
FROM towns WHERE dwellings >= 150000;

-- The map: every province is placed, a town is placed unless the IGN marks no capital for it (26),
-- and every point is in Spain (the Canaries to Menorca, Ceuta and Melilla to Estaca de Bares).
SELECT CASE WHEN (SELECT count(*) FROM provinces WHERE latitude IS NULL OR longitude IS NULL) = 0
             AND count(*) FILTER (WHERE latitude IS NULL) = 26
             AND count(*) FILTER (WHERE (latitude IS NULL) <> (longitude IS NULL)) = 0
             AND bool_and(latitude BETWEEN 27.6 AND 43.8 AND longitude BETWEEN -18.2 AND 4.4)
  THEN 'map: 52 provinces and ' || count(latitude) || ' towns placed, ' || count(*) FILTER (WHERE latitude IS NULL) || ' with no point'
  ELSE error('the map''s coordinates are not what the page says') END AS check_map
FROM towns;

-- The limits box and step 1's note: the INE publishes 3,139 towns, and households by tenure for 151
-- of them; every one has an income.
SELECT CASE WHEN count(*) = 3139 AND count(householdIncome) = 3139 AND count(rentedHouseholds) = 151
  THEN 'towns: 3139 published, all with an income, 151 with households by tenure'
  ELSE error('the towns published, with an income or by tenure, are not 3139 and 151') END AS check_counts
FROM towns;

-- Step 2: "where households earn least, three times as many homes stand empty" (under €30,000
-- against €45,000 or more), and the note's "a correlation of −0.45".
SELECT CASE WHEN round(poor / rich) = 3 AND r = -0.45
  THEN 'income: ' || round(poor, 1) || '% empty under 30k, ' || round(rich, 1) || '% at 45k or more; r = ' || r
  ELSE error('step 2''s "three times" or its correlation no longer holds') END AS check_income
FROM (SELECT 100.0 * sum(vacant) FILTER (WHERE householdIncome < 30000) / sum(dwellings) FILTER (WHERE householdIncome < 30000) poor,
             100.0 * sum(vacant) FILTER (WHERE householdIncome >= 45000) / sum(dwellings) FILTER (WHERE householdIncome >= 45000) rich,
             round(corr(householdIncome, vacant / dwellings), 2) r
      FROM towns);

-- Step 3 draws the big cities by empty homes per 100 renting households: each must have its
-- households by tenure, or its bar would silently vanish.
SELECT CASE WHEN count(*) FILTER (WHERE rentedHouseholds IS NULL) = 0
  THEN 'every big city has its renting households: ' || count(*)
  ELSE error('a big city has no households by tenure') END AS check_renting
FROM towns WHERE dwellings >= 150000;
