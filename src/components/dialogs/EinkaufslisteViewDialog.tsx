import type { Einkaufsliste, Einkaufsartikel, Personen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { IconPencil } from '@tabler/icons-react';

interface EinkaufslisteViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Einkaufsliste | null;
  onEdit: (record: Einkaufsliste) => void;
  einkaufsartikelList: Einkaufsartikel[];
  personenList: Personen[];
}

export function EinkaufslisteViewDialog({ open, onClose, record, onEdit, einkaufsartikelList, personenList }: EinkaufslisteViewDialogProps) {
  function getEinkaufsartikelDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return einkaufsartikelList.find(r => r.record_id === id)?.fields.artikelname ?? '—';
  }

  function getPersonenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return personenList.find(r => r.record_id === id)?.fields.kuerzel ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Einkaufsliste anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Artikel</Label>
            <p className="text-sm">{getEinkaufsartikelDisplayName(record.fields.artikel_ref)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Filtern nach Person</Label>
            <p className="text-sm">{getPersonenDisplayName(record.fields.person_filter)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}