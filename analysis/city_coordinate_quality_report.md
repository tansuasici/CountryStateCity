# City coordinate and territory quality report

## Executive Summary

- **The 25 km quality gate is fully resolved.** The pinned baseline contained 636 major outliers; 4 country-polygon coordinate defects were corrected and the remaining 632 records have stable reason-code exceptions.
- **Most apparent failures are model differences, not bad points.** Crimea/Ukraine and Puerto Rico/US account for 580 of the 636 baseline cases.
- **No unresolved major outlier remains.** All 147,737 city coordinates are numeric and in range; every city row has a usable country reference geometry.

## What the audit measures

Every published city point is compared with the pinned Natural Earth Admin-0 Countries 5.1.1 geometry at 1:10m. A point outside its assigned country polygon is informational until its geodesic distance exceeds 25 km. Natural Earth uses a default de-facto worldview; CountryStateCity preserves its imported hierarchy and records worldview differences rather than silently changing political ownership.

## The baseline resolves into five explainable classes

| Resolution class | Records | Treatment |
|---|---:|---|
| Disputed/de-facto model | 332 | Documented policy exception |
| Dependency hierarchy | 255 | Versioned hierarchy decision deferred |
| Reference-scale omission | 44 | Country location independently verified |
| Corrected coordinate | 4 | Production and patch overlay updated |
| Territorial claim | 1 | Explicit claim-area exception |

The 3308 points still outside the reference polygon include small coastline and island generalization effects below the gate. They are not treated as coordinate defects.

## Applied coordinate corrections

| City ID | Record | Country | Previous coordinate | Corrected coordinate | Source |
|---:|---|---|---|---|---|
| 148461 | Juan Fernández | CL | -30.02564270, -82.05192080 | -33.61666667, -78.86666667 | wikidata-Q14454 |
| 149096 | Tain | GH | 8.18114110, -2.86487620 | 7.87100000, -2.31700000 | wikidata-Q695048 |
| 133809 | Sarupathar | IN | 26.20600000, 96.81000000 | 26.19545833, 93.86240278 | wikidata-Q638291 |
| 132750 | Lakshadweep | IN | 11.27333000, 74.04582000 | 10.56510000, 72.64564000 | geonames-9748019 |
| 107863 | Kadıköy | TR | 40.98229000, 29.09032000 | 40.98109600, 29.06514473 | openstreetmap-relation-1276548-point-on-surface |
| 107170 | Araban | TR | 37.42559000, 37.78175000 | 37.42472222, 37.69277778 | wikidata-Q623678 |
| 107171 | Araklı | TR | 40.74000000, 39.96000000 | 40.93582140, 40.05804060 | wikidata-Q764830 |
| 107191 | Arsin | TR | 40.86743000, 39.92938000 | 40.95000000, 39.93333333 | wikidata-Q2248665 |
| 107257 | Bafra | TR | 41.46082000, 35.84435000 | 41.56541944, 35.89524167 | wikidata-Q799805 |
| 107292 | Battalgazi | TR | 38.43932000, 38.45764000 | 38.42277778, 38.36555556 | wikidata-Q810916 |
| 107309 | Bağlar | TR | 37.91068000, 40.22627000 | 37.91666667, 40.18333333 | wikidata-Q812731 |
| 107314 | Başiskele | TR | 40.64574000, 29.90015000 | 40.71292760, 29.92869750 | wikidata-Q2670796 |
| 107399 | Buca | TR | 38.34813000, 27.25053000 | 38.38861111, 27.17194444 | wikidata-Q2672826 |
| 107442 | Dalaman | TR | 36.81691000, 28.87815000 | 36.76583333, 28.80277778 | wikidata-Q847295 |
| 107458 | Defne | TR | 36.23739000, 36.16364000 | 36.19972229, 36.15416718 | wikidata-Q16834782 |
| 107475 | Dereli | TR | 40.61300000, 38.39000000 | 40.73886460, 38.44911210 | wikidata-Q2670799 |
| 107485 | Develi | TR | 38.26789000, 35.59161000 | 38.39055556, 35.49222222 | wikidata-Q1012921 |
| 107529 | Dulkadiroğlu | TR | 37.58254000, 36.91973000 | 37.58333333, 36.93333333 | wikidata-Q16836177 |
| 107583 | Erciş | TR | 39.15123000, 43.33705000 | 39.03111111, 43.35972222 | wikidata-Q695365 |
| 107590 | Karadeniz Ereğli | TR | 41.23807000, 31.60581000 | 41.27955160, 31.42296720 | wikidata-Q1012887 |
| 107594 | Ergene | TR | 40.85953000, 27.27081000 | 41.18773550, 27.76777960 | wikidata-Q16957420 |
| 107621 | Eyyübiye | TR | 37.21434000, 38.79358000 | 37.14831850, 38.78299520 | wikidata-Q16957471 |
| 107641 | Finike | TR | 36.42355000, 30.06645000 | 36.30169444, 30.14550000 | wikidata-Q1012894 |
| 107660 | Gemlik | TR | 40.43510000, 29.14943000 | 40.43083333, 29.15972222 | wikidata-Q753752 |
| 107665 | Gerede | TR | 40.71364000, 32.31263000 | 40.80055556, 32.19861111 | wikidata-Q290634 |
| 107666 | Gerger | TR | 37.95000000, 39.01667000 | 38.02861111, 39.03277778 | wikidata-Q963493 |
| 107690 | Gölcük | TR | 40.70323000, 29.87216000 | 40.71692470, 29.81958800 | openstreetmap-node-251431533 |
| 107777 | Haliliye | TR | 37.14144000, 38.79599000 | 37.16748690, 38.79555970 | wikidata-Q16841546 |
| 107870 | Kale | TR | 39.03333000, 38.00000000 | 38.41611111, 38.76666667 | wikidata-Q1027176 |
| 107899 | Karakoyunlu | TR | 39.87036000, 43.63014000 | 39.97250000, 44.17277778 | wikidata-Q1023272 |
| 107903 | Karaköprü | TR | 37.18029000, 38.81109000 | 37.20465200, 38.79585110 | openstreetmap-node-2291050947 |
| 107917 | Karatay | TR | 37.94001000, 32.99828000 | 37.86805556, 32.52888889 | wikidata-Q3123558 |
| 108010 | Kocasinan | TR | 38.87959000, 35.35540000 | 38.73555556, 35.47972222 | wikidata-Q2355838 |
| 108051 | Kumluca | TR | 36.58000000, 30.30000000 | 36.36666667, 30.28333333 | wikidata-Q1004471 |
| 108095 | Küçükçekmece | TR | 41.06947000, 28.76983000 | 41.02194444, 28.77722222 | wikidata-Q639240 |
| 108165 | Maçka | TR | 40.72127000, 39.59786000 | 40.81204240, 39.61271530 | wikidata-Q938562 |
| 108169 | Melikgazi | TR | 38.77933000, 35.66076000 | 38.72027778, 35.50027778 | wikidata-Q2670975 |
| 108204 | Mezitli | TR | 36.89400000, 34.42987000 | 36.75000000, 34.53333333 | wikidata-Q1367930 |
| 108217 | Mudanya | TR | 40.33342000, 28.77218000 | 40.37527778, 28.88388889 | wikidata-Q856171 |
| 108232 | Mut | TR | 36.71842000, 33.38718000 | 36.64583333, 33.43750000 | wikidata-Q94637 |
| 108282 | Ortahisar | TR | 40.88029000, 39.88998000 | 41.00000000, 39.71670000 | wikidata-Q16258125 |
| 108293 | Osmangazi | TR | 40.15644000, 29.08753000 | 40.21916667, 29.04138889 | wikidata-Q1023140 |
| 108427 | Selçuklu | TR | 38.05761000, 32.54088000 | 37.88138900, 32.49222200 | wikidata-Q2674097 |
| 108441 | Serik | TR | 37.07743000, 31.00677000 | 36.91666667, 31.10000000 | wikidata-Q1012849 |
| 108452 | Seyhan | TR | 36.95540000, 35.21637000 | 36.98305556, 35.33277778 | wikidata-Q524349 |
| 108460 | Silivri | TR | 41.18116000, 28.19890000 | 41.07388889, 28.24638889 | wikidata-Q732028 |
| 108495 | Sultangazi | TR | 41.21792000, 28.71740000 | 41.10371000, 28.87217000 | wikidata-Q268747 |
| 108505 | Sungurlu | TR | 40.18213000, 34.28217000 | 40.16100000, 34.37700000 | wikidata-Q1012915 |
| 108522 | Süleymanpaşa | TR | 40.97990000, 27.30377000 | 40.98330000, 27.51670000 | wikidata-Q16897309 |
| 108604 | Alacakaya | TR | 38.70000000, 39.50000000 | 38.46277778, 39.86277778 | wikidata-Q1019868 |
| 108613 | Tuşba | TR | 38.48423000, 43.40218000 | 38.52117800, 43.34909300 | wikidata-Q16968873 |
| 108628 | Ulukışla | TR | 37.54592000, 34.58737000 | 37.54666667, 34.48444444 | wikidata-Q1018537 |
| 108663 | Yakutiye | TR | 40.00132000, 41.30997000 | 39.90500000, 41.27305556 | wikidata-Q2577943 |
| 108703 | Yenimahalle | TR | 39.99043000, 32.69555000 | 39.96614450, 32.80875180 | wikidata-Q1865363 |
| 108716 | Yenişehir | TR | 37.91373000, 40.20610000 | 37.93333333, 40.23333333 | wikidata-Q990218 |
| 108745 | Yüreğir | TR | 36.99205000, 35.45402000 | 36.98555556, 35.33722222 | wikidata-Q765123 |
| 108746 | Yıldırım İlçesi | TR | 40.19567000, 29.03640000 | 40.19009880, 29.09765300 | wikidata-Q2598734 |
| 108788 | Çatalca | TR | 41.29651000, 28.45419000 | 41.14250000, 28.45833333 | wikidata-Q272681 |
| 108840 | Çiğli | TR | 38.48802000, 26.96596000 | 38.49666667, 27.06388889 | wikidata-Q1908058 |
| 108848 | Çukurova | TR | 37.05627000, 35.13119000 | 37.04939000, 35.27102000 | wikidata-Q272948 |
| 108908 | İpekyolu | TR | 38.49041000, 43.34690000 | 38.49026400, 43.39730700 | wikidata-Q16848468 |
| 108912 | İscehisar | TR | 38.93900000, 30.75002000 | 38.86222222, 30.75500000 | wikidata-Q1947477 |
| 108917 | İslahiye | TR | 36.96528000, 36.70972000 | 37.02638889, 36.63222222 | wikidata-Q344115 |
| 108946 | Şehitkamil | TR | 37.17217000, 37.36974000 | 37.07472222, 37.39750000 | wikidata-Q388703 |
| 108963 | Şişli | TR | 41.12514000, 29.00013000 | 41.05944444, 28.98694444 | wikidata-Q390637 |
| 153355 | Derecik | TR | 37.38000000, 44.72000000 | 37.08125300, 44.31198100 | wikidata-Q1199986 |
| 900004 | Çamlıhemşin | TR | 41.02000000, 40.52000000 | 41.04583333, 41.00527778 | wikidata-Q2670821 |
| 900006 | Derepazarı | TR | 41.02000000, 40.52000000 | 41.02472222, 40.42555556 | wikidata-Q2670684 |
| 900100 | Ayancık | TR | 41.95000000, 34.58333000 | 41.94657190, 34.58787290 | wikidata-Q792769 |

The production JSON, compact representation, country shards, and pinned sync patch overlay all carry the same corrected values. This table also includes corrections found by stricter admin-level containment checks, which are tracked separately from the country-polygon baseline.

## Policy decisions

- Crimea remains assigned to Ukraine. The exception documents the difference between the project's de-jure owner and Natural Earth's default de-facto polygon.
- Puerto Rico remains under the imported US state hierarchy for this release. Natural Earth models it as a separate dependency polygon, while the dataset also has a separate PR country record. Any reparenting must be a versioned hierarchy migration rather than a silent coordinate fix.
- Somaliland and Northern Cyprus differences are recorded as disputed-territory source-owner exceptions.
- Chile's Antártica record is explicitly marked as a territorial claim.
- Forty-four small-island points were checked individually against OpenStreetMap administrative relations and retained as reference-scale exceptions.

## Recommended next steps

1. Keep `npm run test:city-coordinates` in CI and release gates.
2. Decide Puerto Rico and other dependency reparenting in the coverage-policy work before changing public parents.
3. Offer an explicit worldview option if future boundary products expose disputed-area polygons.

## Further questions

- Should dependency entities such as Puerto Rico become canonical top-level navigation parents in the next data-major release?
- Should the product expose both source hierarchy and ISO-territory hierarchy as separate views?

## Caveats and assumptions

- Natural Earth 1:10m is a cartographic validation source, not a cadastral or legal boundary authority.
- The 25 km threshold deliberately tolerates coastline simplification and omitted tiny islands; it is not a measure of city-centre precision.
- OpenStreetMap checks are ODbL-attributed validation snapshots dated 2026-08-06.
- The source `city` table mixes settlements and administrative entities; this audit validates coordinates and country placement, not entity type.

Machine-readable detail, including all 632 classified records, is in `analysis/city_coordinate_quality_report.json`.
