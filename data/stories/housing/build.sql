-- The housing story's tables, from the files fetch.sh checked: raw/ in, ../../../public/stories/housing/ out.
-- Run from this folder: duckdb < build.sql. Every figure the page shows is a query over these
-- outputs, so a number in the story is never typed: it is read here, from the INE's own rows.
INSTALL excel; LOAD excel;

-- INE 59531: one row per (area, measure). The area is the MetaData entry that is not the measure.
CREATE TEMP TABLE census AS
SELECT area.T3_Variable AS level, area.Codigo AS code, area.Nombre AS label, measure.Codigo AS measure, value
FROM (
  SELECT list_filter(MetaData, lambda m: m.T3_Variable <> 'Consumo eléctrico')[1] AS area,
         list_filter(MetaData, lambda m: m.T3_Variable = 'Consumo eléctrico')[1] AS measure,
         Data[1].Valor AS value
  FROM read_json('raw/census-2021-dwellings.json', format = 'array', maximum_object_size = 100000000)
);

CREATE TEMP TABLE dwellings AS
PIVOT (SELECT * FROM census WHERE measure IN ('viviendastotales', 'viviendasvacias', 'viviendasdeusoesporadico'))
ON measure USING first(value) GROUP BY level, code, label;

-- INE 59060: the rent index, total, every year it has; the story reads 2024 against 2015 = 100.
CREATE TEMP TABLE rent AS
SELECT list_filter(MetaData, lambda m: m.T3_Variable = 'Municipios')[1].Codigo AS code, d.Anyo AS year, d.Valor AS rent_index
FROM read_json('raw/rent-index-municipalities.json', format = 'array', maximum_object_size = 100000000),
     unnest(Data) AS t(d)
WHERE list_filter(MetaData, lambda m: m.T3_Variable = 'Tipo de dato')[1].Nombre = 'Índice'
  AND list_filter(MetaData, lambda m: m.T3_Variable = 'Tamaño de la vivienda')[1].Nombre = 'Total';

-- VTE tabla 5, district sheet: tourist dwellings per district, summed to the municipality.
CREATE TEMP TABLE tourist AS
SELECT MUN AS code, sum(TRY_CAST("vivienda turistica" AS BIGINT)) AS tourist_dwellings
FROM read_xlsx('raw/tourist-dwellings-2026-05.xlsx', sheet = 'Distrito', all_varchar = true)
GROUP BY MUN;

COPY (
  SELECT code, regexp_replace(label, '^\d+\s+', '') AS province,
         viviendastotales::BIGINT AS dwellings, viviendasvacias::BIGINT AS vacant,
         viviendasdeusoesporadico::BIGINT AS occasional
  FROM dwellings WHERE level = 'Provincias' ORDER BY code
) TO '../../../public/stories/housing/provinces.parquet' (FORMAT parquet);

COPY (
  SELECT d.code, trim(regexp_replace(regexp_replace(d.label, '^\d+\s+', ''), '\s*\*$', '')) AS municipality,
         d.label LIKE '%*' AS ine_asterisk, left(d.code, 2) AS province_code,
         d.viviendastotales::BIGINT AS dwellings, d.viviendasvacias::BIGINT AS vacant,
         d.viviendasdeusoesporadico::BIGINT AS occasional,
         r.rent_index AS rent_index_2024, coalesce(t.tourist_dwellings, 0) AS tourist_dwellings_2026
  FROM dwellings d
  LEFT JOIN rent r ON r.code = d.code AND r.year = 2024
  LEFT JOIN tourist t ON t.code = d.code
  WHERE d.level = 'Municipios' ORDER BY d.code
) TO '../../../public/stories/housing/municipalities.parquet' (FORMAT parquet);

COPY (
  SELECT viviendastotales::BIGINT AS dwellings, viviendasvacias::BIGINT AS vacant,
         viviendasdeusoesporadico::BIGINT AS occasional
  FROM dwellings WHERE level = 'Total Nacional'
) TO '../../../public/stories/housing/spain.parquet' (FORMAT parquet);
