# 4.0 planı

Taslak, 2026-12-13. Amaç: npm paketinde gelecekteki veri eklemelerine yer açmak ve kırıcı değişiklikleri tek bir sürümde toplamak.

## Neden 4.0

- Paket 3,94 / 4,00 MB sıkıştırılmış, 23,83 / 24,00 MB açık (PR #70 sonrası). Kalan pay yaklaşık 3.000 şehir.
- Paketin %72'si `data/city-optimized.json` (12,0 MB açık, 2,87 MB sıkıştırılmış).
- Bu dosya `@tansuasici/country-state-city/data/cities.optimized.json` adıyla ve `{i,n,s,c,la,lo,w}` alanlarıyla belgelenmiş (README, npm README, `content/docs/installation.mdx`). Biçimini değiştirmek doğrudan okuyanları kırar.
- İki dosyayı birlikte taşımak mümkün değil: 2,87 + 1,89 MB bütçeyi aşar, `package-budget.json` de tek şehir kopyası şartı koyuyor.

Kırmadan yapılabilecek tek adım kaldı: veri JSON'larını sıkıştırmak (yaklaşık 25 kB sıkıştırılmış kazanç). Sürüm kimliğini değiştirdiği ve farkları okunmaz yaptığı için önerilmiyor.

## Kararlar (2026-12-13)

- 3.3.0 hazırlık sürümü yok; doğrudan 4.0. Geçiş notları 4.0 ile gelir. PR #70 (MCP inceltmesi) 4.0'a girer.
- 4.0 kapsamı: Aşama 1 + Aşama 2'deki A, B, C, D ve F. E kırıcı olmadığı için ayrı yapılabilir.

## Aşama 1: 4.0 çekirdeği (kesin)

Şehir verisi sütun biçimine geçer.

- **Yeni dosya:** `data/cities.columnar.json`, yeni dışa açık yol `./data/cities.columnar.json`. Eski yol kaldırılır; eski içe aktarmalar sessizce farklı veri almak yerine açık hata verir.
- **Biçim:** adlar tek bir satır sonuyla birleştirilmiş metin, kimlikler fark kodlu, ülke/il kimlikleri tekrar kodlu (run-length), koordinatlar ×1e4 tam sayı olarak fark kodlu, Wikidata kimlikleri sayı (yoksa 0). Dosyada `format` ve `formatVersion` alanı olur.
- **Kayıpsız:** çözülünce bugünkü diziyle birebir aynı, satır sırası değişmez (Fable ölçümü).
- **Çözücü:** paketten `decodeCities(columnar)` olarak dışa açılır (yaklaşık 1 kB), dosyayı doğrudan okuyanlar da kullanabilir.
- **Kazanç:** tahmin 2,9 MB sıkıştırılmış / 14,3 MB açıktı. Adım 1 sonrası ölçülen: paket 3,94 → 2,96 MB sıkıştırılmış, 23,8 → 16,6 MB açık (63 dosya). Yaklaşık 85.000 şehirlik yer açılır. Tarayıcı paketine giren şehir verisi 12,0 MB → 4,75 MB.
- **Ayrıştırma süresi:** tek ölçümde 160 ms → 93 ms.

Etkilenen dosyalar: `countrystatecity-npm/src/index.ts`, `index.browser.ts`, `scripts/lib/data-artifacts.mjs`, `scripts/lib/data-manifest.mjs`, `scripts/validate-data-integrity.mjs`, `scripts/test-packed-entrypoints.mjs`, `scripts/build-hosted-api.mjs`, `countrystatecity-api/src/data-store.ts`, `data/package-budget.json` (`requiredFiles`, `singleCopyDatasets`), README'ler, `installation.mdx`, `data/README.md`.

## Aşama 2: 4.0'a eklenen kırıcı değişiklikler

A, B, C, D ve F seçildi.

| #   | Değişiklik                                                                                                                             | Kazanç                                          | Kimi etkiler                                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| A   | Çalışma zamanında okunmayan 32 dışa açık JSON'u (politikalar, raporlar, manifestler) paketten çıkarıp sitenin sürümlü adreslerine taşı | ~487 kB sıkıştırılmış, ~4,5 MB açık             | Bu dosyaları paketten içe aktaranlar                  |
| B   | Türkiye sınır özetini (`overview.json`) paketten çıkar; zaten sitede sürümlü adreste var                                               | ~167 kB, ~1 MB (A'nın içinde)                   | Haritayı paketten yükleyenler                         |
| C   | MCP sunucusunu ayrı pakete taşı (`@tansuasici/country-state-city-mcp`)                                                                 | ~222 kB, ~0,9 MB                                | `./mcp` yolu ve `country-state-city-mcp` komutu       |
| D   | Koordinatları metin yerine sayı yap                                                                                                    | Biraz bellek                                    | Koordinatı metin bekleyen her kod                     |
| E   | İl kayıtlarına `publicId` (`csc:state:*`) ekle                                                                                         | —                                               | Yalnızca ek alan; kırıcı değil, 3.x'te de yapılabilir |
| F   | Tarayıcıda şehirleri tembel yükle (`await` gerektiren API)                                                                             | Ülke/il kullananlar şehir verisini hiç indirmez | Şehir metodlarını çağıran tarayıcı kodu               |

A + B + C + Aşama 1 birlikte: paket yaklaşık 2,26 MB sıkıştırılmış, 10 MB açık, 24 dosya (tahmin; açık boyut tahmini Aşama 1'de 2,3 MB düşük çıktı). F tarayıcı paketini küçültür ama npm paketinin boyutunu değiştirmez.

F için not: tarayıcıda şehir metodları `Promise` döndürür; Node tarafında da aynı imza kullanılmalı ki iki giriş noktası aynı API'yi sunsun. Bu, şehir metodlarını çağıran her kodu etkileyen en büyük değişiklik; geçiş sayfasında önce-sonra örnekleriyle anlatılmalı.

## Aşama 3: yayın

1. `content/docs/migration-v3-v4.mdx`: kaldırılan yollar, yeni dosya biçimi, `decodeCities` örneği, kod örnekleri.
2. Sürüm farkı ve değişiklik akışı (`data:version-diff`).
3. Bütçeleri yeni boyuta göre düşür (yer açmak bütçeyi gevşetmek değil, düşürüp pay bırakmak olmalı).
4. 3.x için destek süresi kararı (örneğin 6 ay yalnızca veri düzeltmeleri).

## Riskler

- `cities.optimized.json`'u doğrudan okuyan kullanıcıların sayısı bilinmiyor (aylık yaklaşık 3.000 indirme).
- Barındırılan API ve site aynı veri hattını kullanıyor; şehir dosyası değişikliği onları da etkiler. Site kendi şehir parçalarını (`data:web-city-shards`) ürettiği için doğrudan etkilenmemeli; doğrulanmalı.
- Sütun biçiminin hatası tüm şehir verisini bozar; çözülen dizinin bugünküyle birebir eşleştiği bir test zorunlu olmalı.

## Açık kararlar

1. ~~3.x ne kadar süre desteklensin?~~ Karar (2026-12-14): 4.0 çıkınca 3.x düzeltme almaz. Geçiş sayfası ve sürüm notu bunu açıkça yazar.
2. ~~F: Node tarafındaki şehir metodları da `async` olsun mu?~~ Karar (2026-12-14): evet, iki girişte de async. `getStats()` manifestten okur ve senkron kalır. `exportData` ve `getAdministrativeAreas` ülke/il/ilçe verisi için de async kalır (tek tip imza; karar 2026-12-14).
3. ~~C: ayrı MCP paketinin komut adı aynı kalsın mı?~~ Karar (2026-12-14): evet, `country-state-city-mcp`.

## Uygulama sırası

1. Aşama 1 (sütun biçimi) ve D (sayısal koordinat): ikisi de şehir verisini değiştiriyor, birlikte yapılır.
2. F (tembel yükleme): API imzaları.
3. A + B (rapor dosyaları ve sınır özeti).
4. C (MCP paketi): yeni npm paketi ve yayın akışı.
5. Aşama 3 (geçiş sayfası, bütçeler, yayın).
