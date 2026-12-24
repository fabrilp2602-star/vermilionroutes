// Tipos de los textos legales y de cumplimiento (8 idiomas).
// Los diccionarios viven en lib/legal/locales/{locale}.ts y solo se importan en el servidor
// (páginas, API y correos). Los textos cortos de la interfaz cliente van en messages/*.json.

export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
};

export type LegalLink = { label: string; path: string };

export type LegalDocument = {
  metaTitle: string;
  metaDescription: string;
  badge: string;
  h1: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  links?: LegalLink[];
};

export type LegalCopy = {
  privacy: LegalDocument;
  terms: LegalDocument;
  cookies: LegalDocument;
  unsubscribe: {
    metaTitle: string;
    metaDescription: string;
    titleOk: string;
    bodyOk: string;
    titleInvalid: string;
    bodyInvalid: string;
    home: string;
  };
  emailFooter: { text: string; link: string };
};
