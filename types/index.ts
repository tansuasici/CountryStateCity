export type CountryTranslationLocale =
  | 'de'
  | 'en'
  | 'es'
  | 'fa'
  | 'fr'
  | 'hr'
  | 'it'
  | 'ja'
  | 'ko'
  | 'nl'
  | 'pt'
  | 'pt-BR'
  | 'tr'
  | 'zh-CN';
export type CountryTranslationAlias = 'br' | 'cn' | 'kr';

export type ContinentCode = 'AF' | 'AN' | 'AS' | 'EU' | 'NA' | 'OC' | 'SA';

export interface Country {
  id: number;
  name: string;
  iso3: string;
  iso2: string;
  numericCode: string;
  phoneCode: string;
  capital: string;
  currency: string;
  currencyName: string;
  currencySymbol: string;
  tld: string;
  native: string;
  region: string;
  regionId?: number;
  subregion: string;
  subregionId?: number;
  nationality?: string;
  timezones: Timezone[];
  translations: Record<CountryTranslationLocale, string | null>;
  translationMissingLocales: CountryTranslationLocale[];
  translationSource: string;
  latitude: number | null;
  longitude: number | null;
  emoji: string;
  emojiU: string;
  codeAuthority: string;
  codeStatus: 'officially-assigned' | 'user-assigned';
  metadataSource: string;
  metadataVerifiedAt: string;
  /** GeoNames feature id of the country (GeoNames countryInfo, CC BY 4.0). */
  geonameId: number;
  /** GeoNames continent code: AF, AN, AS, EU, NA, OC or SA. */
  continentCode: ContinentCode;
  /** Area in square kilometres; `null` when the source gives none. */
  area: number | null;
  /** GeoNames population figure, without a reference year; 0 means no permanent population. */
  population: number | null;
  /** Postal code pattern, `#` for a digit and `@` for a letter (for example `#####`). */
  postalCodeFormat: string | null;
  /** Regular expression for a whole postal code; `null` when the country has none. */
  postalCodeRegex: string | null;
  /** Language tags, most spoken first (for example `['tr-TR', 'ku']`). */
  languages: string[];
  /** ISO 3166-1 alpha-2 codes of countries that share a land border. */
  neighbours: string[];
}

export type EntityType = 'administrative-area' | 'settlement';
export type LifecycleStatus = 'current' | 'historical' | 'review-required';

export interface GeographicEntityClassification {
  entityType: EntityType;
  administrativeLevel: number | null;
  placeType: string;
  parentId: number;
  lifecycleStatus: LifecycleStatus;
  validFrom: string | null;
  validTo: string | null;
  classificationConfidence:
    'source-or-explicit-rule' | 'name-inferred' | 'country-default' | 'source-collection-default';
  entityLevelSource: string;
}

export type StateType =
  | 'autonomous province'
  | 'autonomous region'
  | 'canton'
  | 'capital district'
  | 'capital territory'
  | 'city'
  | 'county'
  | 'decentralized regional entity'
  | 'department'
  | 'dependency'
  | 'district'
  | 'european collectivity'
  | 'federal dependency'
  | 'free municipal consortium'
  | 'governorate'
  | 'metropolitan city'
  | 'metropolitan collectivity with special status'
  | 'metropolitan department'
  | 'metropolitan region'
  | 'municipality'
  | 'overseas collectivity'
  | 'overseas region'
  | 'overseas territory'
  | 'province'
  | 'region'
  | 'special administrative region'
  | 'special municipality'
  | 'state'
  | 'territory';

export interface State extends GeographicEntityClassification {
  id: number;
  name: string;
  countryId: number;
  countryCode: string;
  countryName: string;
  stateCode: string;
  type: StateType | null;
  typeStatus: 'available' | 'unknown';
  typeReasonCode: 'source-type-missing' | null;
  typeSource: string;
  latitude: number | null;
  longitude: number | null;
  coordinateType:
    'point-on-surface' | 'source-point-unspecified' | 'child-place-median' | 'unavailable';
  coordinateSource: string;
  coordinateVerifiedAt: string | null;
  coordinateValidation: string;
  coordinateStatus: 'verified' | 'derived' | 'exception' | 'review-required';
}

export interface City extends GeographicEntityClassification {
  id: number;
  name: string;
  stateId: number;
  stateCode: string;
  stateName: string;
  countryId: number;
  countryCode: string;
  countryName: string;
  latitude: number;
  longitude: number;
  wikiDataId: string;
}

export interface AdministrativeAreaQuery {
  countryCode?: string;
  level?: number;
  lifecycleStatus?: LifecycleStatus | 'all';
  sourceLayer?: 'state' | 'city' | 'all';
}

export interface SettlementQuery {
  countryCode?: string;
  stateId?: number;
  lifecycleStatus?: LifecycleStatus | 'all';
}

export interface Timezone {
  zoneName: string;
  gmtOffset: number;
  gmtOffsetName: string;
  abbreviation: string;
  tzName: string;
  observedAt: string;
  offsetSource: string;
  zoneNameAuthority: 'IANA Time Zone Database';
  labelStatus: 'legacy-descriptive-not-authoritative';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
