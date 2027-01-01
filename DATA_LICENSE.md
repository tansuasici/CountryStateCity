# Data License and Attribution

The source code in this repository is licensed separately under the [MIT License](LICENSE).

The country, state, and city database in `data/`, its compact and sharded representations, and database exports produced by this project are a derivative database made available under the [Open Data Commons Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/).

## Required attribution

> Contains information from [Countries States Cities Database](https://github.com/dr5hn/countries-states-cities-database), which is made available under the [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/).

The Türkiye district layer also contains GeoNames ADM2 source identities and alternate names from [GeoNames](https://www.geonames.org/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes made by this project include current-hierarchy filtering, legacy identity matching, suffix normalization, and reviewed aliases.

Country `geonameId`, continent code, area, population, postal code format and pattern, languages, and land neighbours come from the GeoNames [countryInfo](https://download.geonames.org/export/dump/countryInfo.txt) file under CC BY 4.0, copied unchanged except that an area of 0 is stored as `null` and neighbour codes are sorted.

The `@tansuasici/country-state-city/countries-lite` entry contains country ISO codes, names and translations (ODbL v1.0, from the database above) and GeoNames land neighbours (CC BY 4.0). Its `COUNTRIES_LITE_ATTRIBUTION` export is a short source line for both; keep this notice with substantial copies of the data.

The Lakshadweep coordinate correction uses the GeoNames ADM2 record under CC BY 4.0. The reviewed Juan Fernández, Tain, and Sarupathar coordinate corrections use [Wikidata](https://www.wikidata.org/) entity revisions under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). So do 62 of the 64 reviewed Türkiye district centre corrections and the Türkiye district items (`wikiDataId`) checked against the matching OpenStreetMap relations; the revisions are listed in [`analysis/turkey_district_corrections.json`](analysis/turkey_district_corrections.json).

The Türkiye district layer's `hdxPcode` and `hdxProvincePcode` come from the [OCHA HDX Common Operational Dataset – Administrative Boundaries for Türkiye](https://data.humdata.org/dataset/cod-ab-tur) (General Command of Mapping, obtained by the Regional IM Working Group – Europe), licensed under [CC BY-IGO 3.0](https://creativecommons.org/licenses/by/3.0/igo/legalcode). Only the P-codes and names are used; the HDX geometry is not redistributed.

The reproducible global country-placement audit uses [Natural Earth Admin 0 – Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) 5.1.1, which Natural Earth makes available in the public domain. Natural Earth is a cartographic QA reference only; its default de-facto worldview is not adopted as this dataset's canonical political position.

The reviewed Sarıçam, Gölcük and Karaköprü district centre corrections, the pinned Türkiye boundary relation manifest, and the optional normalized Türkiye boundary layer contain information from [OpenStreetMap](https://www.openstreetmap.org/copyright), available under ODbL v1.0. © OpenStreetMap contributors. The boundary layer uses the documented `district-first-derived-coverage-v1` model and must retain this attribution and its derivative-geometry metadata when redistributed.

Keep this notice, the source link, and the ODbL URI with public copies or substantial extracts of the database. A publicly used derivative database may also trigger ODbL share-alike and machine-readable access obligations. See the license text for the controlling terms.

The original import did not record an exact upstream revision. That provenance gap is explicitly recorded rather than guessed. Corrections are verified against the pinned baseline in [`data/provenance.json`](data/provenance.json), and future sources without a URL, revision/date, and license are rejected by the data integrity check.

This notice documents the project's current compliance implementation; it is not legal advice. ODbL classification and distribution obligations should be reviewed by qualified counsel for the intended release model.
