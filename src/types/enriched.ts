import type { Einkaufsartikel, Einkaufsliste } from './app';

export type EnrichedEinkaufsartikel = Einkaufsartikel & {
  zugewiesene_personName: string;
};

export type EnrichedEinkaufsliste = Einkaufsliste & {
  artikel_refName: string;
  person_filterName: string;
};
