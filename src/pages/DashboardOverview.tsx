import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichEinkaufsartikel } from '@/lib/enrich';
import type { EnrichedEinkaufsartikel } from '@/types/enriched';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EinkaufsartikelDialog } from '@/components/dialogs/EinkaufsartikelDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import {
  IconAlertCircle,
  IconPlus,
  IconShoppingCart,
  IconCircleCheck,
  IconTrash,
  IconPencil,
  IconUser,
  IconUsers,
  IconFilter,
} from '@tabler/icons-react';
import type { Einkaufsartikel } from '@/types/app';

export default function DashboardOverview() {
  const {
    personen, einkaufsartikel,
    personenMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedEinkaufsartikel = enrichEinkaufsartikel(einkaufsartikel, { personenMap });

  const [selectedPersonId, setSelectedPersonId] = useState<string | 'all'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnrichedEinkaufsartikel | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnrichedEinkaufsartikel | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedPersonId === 'all') return enrichedEinkaufsartikel;
    return enrichedEinkaufsartikel.filter(item => {
      if (!item.fields.zugewiesene_person) return selectedPersonId === 'unassigned';
      const url = item.fields.zugewiesene_person;
      return url.endsWith(selectedPersonId);
    });
  }, [enrichedEinkaufsartikel, selectedPersonId]);

  const openItems = useMemo(() => filteredItems.filter(i => !i.fields.erledigt), [filteredItems]);
  const doneItems = useMemo(() => filteredItems.filter(i => i.fields.erledigt), [filteredItems]);
  const totalOpen = useMemo(() => enrichedEinkaufsartikel.filter(i => !i.fields.erledigt).length, [enrichedEinkaufsartikel]);
  const totalDone = useMemo(() => enrichedEinkaufsartikel.filter(i => i.fields.erledigt).length, [enrichedEinkaufsartikel]);

  const handleToggleDone = async (item: EnrichedEinkaufsartikel) => {
    await LivingAppsService.updateEinkaufsartikelEntry(item.record_id, {
      erledigt: !item.fields.erledigt,
    });
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteEinkaufsartikelEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  const handleSubmit = async (fields: Einkaufsartikel['fields']) => {
    if (editRecord) {
      await LivingAppsService.updateEinkaufsartikelEntry(editRecord.record_id, fields);
    } else {
      const enriched: Einkaufsartikel['fields'] = { ...fields };
      if (selectedPersonId !== 'all' && selectedPersonId !== 'unassigned' && !enriched.zugewiesene_person) {
        enriched.zugewiesene_person = createRecordUrl(APP_IDS.PERSONEN, selectedPersonId);
      }
      await LivingAppsService.createEinkaufsartikelEntry(enriched);
    }
    setDialogOpen(false);
    setEditRecord(null);
    fetchAll();
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground truncate">Einkaufsliste</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {totalOpen === 0 ? 'Alles erledigt!' : `${totalOpen} Artikel noch offen`}
          </p>
        </div>
        <Button
          onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          className="shrink-0"
        >
          <IconPlus size={16} className="shrink-0" />
          <span>Artikel hinzufügen</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard
          title="Offen"
          value={String(totalOpen)}
          description="Noch zu kaufen"
          icon={<IconShoppingCart size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Erledigt"
          value={String(totalDone)}
          description="Bereits gekauft"
          icon={<IconCircleCheck size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Personen"
          value={String(personen.length)}
          description="Einkäufer"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Person filter */}
      {personen.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <IconFilter size={14} className="text-muted-foreground shrink-0" />
          <button
            onClick={() => setSelectedPersonId('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedPersonId === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            Alle
          </button>
          {personen.map(p => (
            <button
              key={p.record_id}
              onClick={() => setSelectedPersonId(p.record_id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedPersonId === p.record_id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {p.fields.kuerzel || p.fields.vorname || p.fields.nachname || 'Person'}
            </button>
          ))}
          <button
            onClick={() => setSelectedPersonId('unassigned')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedPersonId === 'unassigned'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            Nicht zugewiesen
          </button>
        </div>
      )}

      {/* Open items */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
          Noch zu kaufen ({openItems.length})
        </h2>

        {openItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3 rounded-2xl border border-dashed border-border bg-muted/30">
            <IconCircleCheck size={40} stroke={1.5} className="text-muted-foreground" />
            <p className="text-sm text-muted-foreground text-center">
              {selectedPersonId === 'all' ? 'Keine offenen Artikel' : 'Keine offenen Artikel für diese Person'}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setEditRecord(null); setDialogOpen(true); }}
            >
              <IconPlus size={14} className="shrink-0" />
              Artikel hinzufügen
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {openItems.map(item => (
              <ShoppingItem
                key={item.record_id}
                item={item}
                onToggle={() => handleToggleDone(item)}
                onEdit={() => { setEditRecord(item); setDialogOpen(true); }}
                onDelete={() => setDeleteTarget(item)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Done items */}
      {doneItems.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Erledigt ({doneItems.length})
          </h2>
          <div className="space-y-2 opacity-60">
            {doneItems.map(item => (
              <ShoppingItem
                key={item.record_id}
                item={item}
                onToggle={() => handleToggleDone(item)}
                onEdit={() => { setEditRecord(item); setDialogOpen(true); }}
                onDelete={() => setDeleteTarget(item)}
                done
              />
            ))}
          </div>
        </div>
      )}

      {/* Dialogs */}
      <EinkaufsartikelDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={handleSubmit}
        defaultValues={editRecord?.fields}
        personenList={personen}
        enablePhotoScan={AI_PHOTO_SCAN['Einkaufsartikel']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Einkaufsartikel']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Artikel löschen"
        description={`Möchtest du "${deleteTarget?.fields.artikelname ?? 'diesen Artikel'}" wirklich löschen?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function ShoppingItem({
  item,
  onToggle,
  onEdit,
  onDelete,
  done = false,
}: {
  item: EnrichedEinkaufsartikel;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  done?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-2xl border bg-card transition-colors ${done ? 'border-border/50' : 'border-border hover:bg-accent/30'}`}>
      {/* Checkbox toggle */}
      <button
        onClick={onToggle}
        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
          done
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border hover:border-primary'
        }`}
        aria-label={done ? 'Als offen markieren' : 'Als erledigt markieren'}
      >
        {done && <IconCircleCheck size={14} />}
      </button>

      {/* Item name */}
      <span className={`flex-1 min-w-0 font-medium truncate ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
        {item.fields.artikelname || 'Unbenannter Artikel'}
      </span>

      {/* Assigned person badge */}
      {item.zugewiesene_personName && (
        <Badge variant="secondary" className="shrink-0 gap-1 text-xs hidden sm:flex">
          <IconUser size={11} className="shrink-0" />
          <span className="truncate max-w-[80px]">{item.zugewiesene_personName}</span>
        </Badge>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Bearbeiten"
        >
          <IconPencil size={15} className="shrink-0" />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          aria-label="Löschen"
        >
          <IconTrash size={15} className="shrink-0" />
        </button>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
