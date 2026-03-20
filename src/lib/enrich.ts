import type { EnrichedEinkaufsartikel, EnrichedEinkaufsliste } from '@/types/enriched';
import type { Einkaufsartikel, Einkaufsliste, Personen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface EinkaufsartikelMaps {
  personenMap: Map<string, Personen>;
}

export function enrichEinkaufsartikel(
  einkaufsartikel: Einkaufsartikel[],
  maps: EinkaufsartikelMaps
): EnrichedEinkaufsartikel[] {
  return einkaufsartikel.map(r => ({
    ...r,
    zugewiesene_personName: resolveDisplay(r.fields.zugewiesene_person, maps.personenMap, 'vorname', 'nachname'),
  }));
}

interface EinkaufslisteMaps {
  einkaufsartikelMap: Map<string, Einkaufsartikel>;
  personenMap: Map<string, Personen>;
}

export function enrichEinkaufsliste(
  einkaufsliste: Einkaufsliste[],
  maps: EinkaufslisteMaps
): EnrichedEinkaufsliste[] {
  return einkaufsliste.map(r => ({
    ...r,
    artikel_refName: resolveDisplay(r.fields.artikel_ref, maps.einkaufsartikelMap, 'artikelname'),
    person_filterName: resolveDisplay(r.fields.person_filter, maps.personenMap, 'vorname', 'nachname'),
  }));
}
