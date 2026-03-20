import { useState, useEffect } from 'react';
import type { Einkaufsliste, Einkaufsartikel, Personen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId, createRecordUrl, cleanFieldsForApi } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';

interface EinkaufslisteDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (fields: Einkaufsliste['fields']) => Promise<void>;
  defaultValues?: Einkaufsliste['fields'];
  einkaufsartikelList: Einkaufsartikel[];
  personenList: Personen[];
  enablePhotoScan?: boolean;
  enablePhotoLocation?: boolean;
}

export function EinkaufslisteDialog({ open, onClose, onSubmit, defaultValues, einkaufsartikelList, personenList, enablePhotoScan: _enablePhotoScan = false, enablePhotoLocation: _enablePhotoLocation = true }: EinkaufslisteDialogProps) {
  const [fields, setFields] = useState<Partial<Einkaufsliste['fields']>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setFields(defaultValues ?? {});
  }, [open, defaultValues]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const clean = cleanFieldsForApi({ ...fields }, 'einkaufsliste');
      await onSubmit(clean as Einkaufsliste['fields']);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const DIALOG_INTENT = defaultValues ? 'Einkaufsliste bearbeiten' : 'Einkaufsliste hinzufügen';

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{DIALOG_INTENT}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="artikel_ref">Artikel</Label>
            <Select
              value={extractRecordId(fields.artikel_ref) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, artikel_ref: v === 'none' ? undefined : createRecordUrl(APP_IDS.EINKAUFSARTIKEL, v) }))}
            >
              <SelectTrigger id="artikel_ref"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                {einkaufsartikelList.map(r => (
                  <SelectItem key={r.record_id} value={r.record_id}>
                    {r.fields.artikelname ?? r.record_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="person_filter">Filtern nach Person</Label>
            <Select
              value={extractRecordId(fields.person_filter) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, person_filter: v === 'none' ? undefined : createRecordUrl(APP_IDS.PERSONEN, v) }))}
            >
              <SelectTrigger id="person_filter"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                {personenList.map(r => (
                  <SelectItem key={r.record_id} value={r.record_id}>
                    {r.fields.kuerzel ?? r.record_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Abbrechen</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Speichern...' : defaultValues ? 'Speichern' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}