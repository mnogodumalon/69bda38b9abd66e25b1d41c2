// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Personen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kuerzel?: string;
    vorname?: string;
    nachname?: string;
  };
}

export interface Einkaufsartikel {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    zugewiesene_person?: string; // applookup -> URL zu 'Personen' Record
    erledigt?: boolean;
    artikelname?: string;
  };
}

export interface Einkaufsliste {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    artikel_ref?: string; // applookup -> URL zu 'Einkaufsartikel' Record
    person_filter?: string; // applookup -> URL zu 'Personen' Record
  };
}

export const APP_IDS = {
  PERSONEN: '69bda375b04cbabf21f1889f',
  EINKAUFSARTIKEL: '69bda37943a4d05c80a908d3',
  EINKAUFSLISTE: '69bda3799e41eb88a6d5bf78',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'personen': {
    'kuerzel': 'string/text',
    'vorname': 'string/text',
    'nachname': 'string/text',
  },
  'einkaufsartikel': {
    'zugewiesene_person': 'applookup/select',
    'erledigt': 'bool',
    'artikelname': 'string/text',
  },
  'einkaufsliste': {
    'artikel_ref': 'applookup/select',
    'person_filter': 'applookup/select',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreatePersonen = StripLookup<Personen['fields']>;
export type CreateEinkaufsartikel = StripLookup<Einkaufsartikel['fields']>;
export type CreateEinkaufsliste = StripLookup<Einkaufsliste['fields']>;