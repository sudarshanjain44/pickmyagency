const COUNTRY_FLAGS: Record<string, string> = {
  'united states': '🇺🇸',
  usa: '🇺🇸',
  us: '🇺🇸',
  india: '🇮🇳',
  'united kingdom': '🇬🇧',
  uk: '🇬🇧',
  'united arab emirates': '🇦🇪',
  uae: '🇦🇪',
  netherlands: '🇳🇱',
  'hong kong': '🇭🇰',
  australia: '🇦🇺',
  canada: '🇨🇦',
  germany: '🇩🇪',
  poland: '🇵🇱',
  singapore: '🇸🇬',
};

export function getLocationFlag(countryOrHq?: string | null, fallbackRegion?: string | null): string {
  const raw = (countryOrHq || '').trim().toLowerCase();
  if (raw) {
    if (COUNTRY_FLAGS[raw]) return COUNTRY_FLAGS[raw];
    for (const [key, flag] of Object.entries(COUNTRY_FLAGS)) {
      if (raw.includes(key)) return flag;
    }
  }
  const reg = (fallbackRegion || '').toLowerCase();
  if (reg.includes('india')) return '🇮🇳';
  if (reg.includes('us-onshore') || reg.includes('north america')) return '🇺🇸';
  return '🌐';
}
