import type { Card } from 'ts-fsrs';

export type ItemType = 'flashcard' | 'mcq' | 'ordering' | 'freetext';

interface BaseItem {
  id: string;
  /** Tõsta ainult siis, kui õige vastus muutub. Siis algab selle küsimuse kordamine otsast. */
  version: number;
  type: ItemType;
  topic: string;
  safetyCritical: boolean;
  question: string;
  /** Üks lause, mida näidatakse pärast vastamist. */
  explanation: string;
  /** Mida tuleb harjutada väljas, juhendajaga (äpp seda ei õpeta). */
  fieldPractice?: string;
  source: string;
  author: string;
  reviewer: string;
  /** Meditsiiniline ülevaatus on tegemata (tabelis ylevaataja = "OOTAB ÜLEVAATUST"). */
  reviewPending?: boolean;
  /** AAAA-KK-PP */
  reviewBy: string;
}

export interface FlashcardItem extends BaseItem {
  type: 'flashcard';
  answer: string;
}

export interface McqItem extends BaseItem {
  type: 'mcq';
  answer: string;
  distractors: string[];
  /** Vale variandi tekst -> lühike põhjendus, miks see on vale (tabelis valede_selgitused). */
  whyWrong?: Record<string, string>;
}

export interface OrderingItem extends BaseItem {
  type: 'ordering';
  /** Õiges järjekorras. */
  steps: string[];
}

/** Vaba vastus: kasutaja kirjutab vastuse ise, äpp kontrollib võtmeosi (src/lib/freetext.ts). */
export interface FreeTextItem extends BaseItem {
  type: 'freetext';
  /** Näidisvastus, mida näidatakse pärast vastamist. */
  answer: string;
  /** Osad, mis peavad vastuses olema selles järjekorras. Iga osa on lubatud kujude loend. */
  keyParts: string[][];
  /** Sõnad, mille olemasolu teeb vastuse alati valeks (nt KORDA). */
  forbidden: string[];
}

export type Item = FlashcardItem | McqItem | OrderingItem | FreeTextItem;

export interface Pack {
  id: string;
  title: string;
  /** Valdkond avalehe valikus, nt "Meditsiin" või "Side" (meta.json: "valdkond"). */
  area: string;
  description: string;
  placeholder: boolean;
  /** Vähemalt üks küsimus ootab ülevaatust. */
  reviewPending?: boolean;
  /** Hoiatus, mida näidatakse, kuni ülevaatus on tegemata (meta.json: "ylevaatuse_hoiatus"). */
  reviewNotice?: string;
  generatedAt: string;
  items: Item[];
}

/** Kõik äpiga kaasas olevad teemapakid (public/content/pakid.json). */
export interface PackIndex {
  generatedAt: string;
  packs: Pack[];
}

/** Kindlusenupp ohutuskriitilistel küsimustel. */
export type Confidence = 'sure' | 'unsure' | 'guess';

/** Mis juhtus ühel vastamisel. */
export type Outcome =
  | { kind: 'self'; grade: 1 | 2 | 3 | 4 } // mälukaart: kasutaja hindab ise (Again..Easy)
  | { kind: 'checked'; correct: boolean; confidence?: Confidence }; // valik / järjestus

export interface ItemProgress {
  itemId: string;
  itemVersion: number;
  card: Card;
  /** Viimati vastati valesti, kuigi kasutaja oli kindel. Selline kaart tuleb järjekorras ette. */
  confidentError: boolean;
}

export interface ReviewEntry {
  itemId: string;
  itemVersion: number;
  /** ISO aeg */
  at: string;
  rating: number;
  correct: boolean | null;
  confidence?: Confidence;
}
