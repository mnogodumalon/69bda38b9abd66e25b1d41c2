import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Personen, Einkaufsartikel, Einkaufsliste } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [personen, setPersonen] = useState<Personen[]>([]);
  const [einkaufsartikel, setEinkaufsartikel] = useState<Einkaufsartikel[]>([]);
  const [einkaufsliste, setEinkaufsliste] = useState<Einkaufsliste[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [personenData, einkaufsartikelData, einkaufslisteData] = await Promise.all([
        LivingAppsService.getPersonen(),
        LivingAppsService.getEinkaufsartikel(),
        LivingAppsService.getEinkaufsliste(),
      ]);
      setPersonen(personenData);
      setEinkaufsartikel(einkaufsartikelData);
      setEinkaufsliste(einkaufslisteData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const personenMap = useMemo(() => {
    const m = new Map<string, Personen>();
    personen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [personen]);

  const einkaufsartikelMap = useMemo(() => {
    const m = new Map<string, Einkaufsartikel>();
    einkaufsartikel.forEach(r => m.set(r.record_id, r));
    return m;
  }, [einkaufsartikel]);

  return { personen, setPersonen, einkaufsartikel, setEinkaufsartikel, einkaufsliste, setEinkaufsliste, loading, error, fetchAll, personenMap, einkaufsartikelMap };
}