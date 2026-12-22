const FLAVOR_ACCENT_MAP: Record<string, string> = {
  'obsidian cocoa': '#FF5A1F',
  'cold brew espresso': '#C98A5B',
  'vanilla bean': '#E8DFCF',
  'blood orange': '#FF5A1F',
  'acid lime': '#D4FF3A',
  'salted citrus': '#D4FF3A',
  'charred grapefruit': '#FF6B4A',
  'unflavored': '#C5CBD4',
  'unflavored pure': '#C5CBD4',
  'dark chocolate': '#D47B42',
  '30-day supply': '#D4FF3A',
  '90-day supply': '#FF5A1F',
};

export function getFlavorAccentHex(flavor?: string, fallback = '#FF5A1F'): string {
  if (!flavor) return fallback;
  const key = flavor.trim().toLowerCase();
  if (FLAVOR_ACCENT_MAP[key]) return FLAVOR_ACCENT_MAP[key];
  if (key.includes('lime') || key.includes('citrus')) return '#D4FF3A';
  if (key.includes('vanilla')) return '#E8DFCF';
  if (key.includes('coffee') || key.includes('espresso') || key.includes('brew')) return '#C98A5B';
  if (key.includes('grapefruit') || key.includes('berry')) return '#FF6B4A';
  if (key.includes('unflav')) return '#C5CBD4';
  return fallback;
}
