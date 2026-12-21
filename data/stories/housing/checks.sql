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

-- What the INE leaves out at town level: the page says it beside every town figure.
SELECT count(*) AS published_towns, min(dwellings) AS smallest_published,
       (SELECT sum(vacant) FROM provinces) - sum(vacant) AS vacant_in_unpublished_towns
FROM towns;

-- The towns of over 10,000 inhabitants with a rent index (none in the Basque Country or Navarre).
SELECT count(*) AS towns_with_rent_index FROM towns WHERE rentIndex IS NOT NULL;

-- Open question: what the INE's asterisk after a name means. Not published until it is known.
SELECT count(*) AS towns_with_asterisk FROM towns WHERE ineAsterisk;
