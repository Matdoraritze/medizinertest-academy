import type { Rng } from '../lib/rng';

export type AreaId = 'natwi' | 'mednat' | 'quanti' | 'fakten' | 'text' | 'diagramme' | 'arith' | 'muster' | 'schlauch' | 'figuren' | 'konz';
export type Diff = 1 | 2 | 3;

/** Typische Denkfehler, die einzelnen falschen Antworten zugeordnet sind. */
export type Trap =
  | 'einheit' | 'teilschritt' | 'kehrwert' | 'prozentbasis' | 'richtung' | 'zuviel' | 'absolut' | 'ablesen'
  | 'begriff' | 'formel' | 'umkehr' | 'linear' | 'seite' | 'detail' | 'person' | 'uebersehen' | 'raten';

export interface Opt { t: string; ok: boolean; why?: string; trap?: Trap; fig?: Figure }

export interface Axis { label: string; min?: number; max?: number; ticks?: number[]; log?: boolean; fmt?: (n: number) => string }
export type Figure =
  | { k: 'line'; title?: string; x: Axis; y: Axis; series: { name: string; pts: [number, number][]; dots?: boolean; step?: boolean }[]; note?: string }
  | { k: 'bar'; title?: string; cats: string[]; y: Axis; series: { name: string; vals: number[] }[]; stacked?: boolean; note?: string }
  | { k: 'scatter'; title?: string; x: Axis; y: Axis; series: { name: string; pts: [number, number][] }[]; note?: string }
  | { k: 'table'; title?: string; head: string[]; rows: string[][]; note?: string }
  | { k: 'passage'; id: string; title: string; body: string }
  | { k: 'pattern'; seed: number; kind: number; level: Diff; crop?: { x: number; y: number }; err?: number }
  | { k: 'tube'; seed: number; level: Diff; view: TubeView; pair?: boolean }
  | { k: 'blob'; seed: number; fill?: number; letters?: boolean }
  | { k: 'draw'; name: string; p?: Record<string, number | string | boolean> };
export type TubeView = 'vorne' | 'rechts' | 'links' | 'oben' | 'unten' | 'hinten';

export interface Task {
  id: string; tpl: string; seed: number;
  area: AreaId; skill: string; diff: Diff; secs: number;
  stem: string; ask?: string; figure?: Figure; statements?: string[];
  options: Opt[]; answer: number; explain: string;
}

/** Was Autor:innen schreiben: richtige Antwort + falsche Antworten mit Begründung. */
export interface Draft {
  q: string; ask?: string; fig?: Figure; statements?: string[];
  a: string | { t: string; fig?: Figure }; w: (string | [string, string?, Trap?] | { t: string; fig?: Figure; why?: string; trap?: Trap })[];
  ex: string; keep?: string[]; secs?: number; diff?: Diff;
}
export interface Template {
  id: string; area: AreaId; skill: string; diff: Diff; secs?: number;
  /** Aufgaben mit zufälligen Zahlen dürfen öfter vorkommen als feste. */
  dynamic: boolean;
  group?: string;
  make: (r: Rng, diff: Diff) => Draft;
}
export type LearnCard =
  | { k: 'text'; title: string; body: string; fig?: Figure }
  | { k: 'steps'; title: string; body?: string; steps: [string, string][] }
  | { k: 'example'; title: string; q: string; fig?: Figure; steps: string[]; result: string }
  | { k: 'widget'; title: string; body: string; w: string; p?: Record<string, unknown> }
  | { k: 'check'; q: string; fig?: Figure; opts: string[]; a: number; ex: string };

export interface Person { name: string; age: number; sex: 'm' | 'w'; job: string; trait: string; diag: string }
export type Step =
  | { t: 'task'; task: Task; filler?: boolean; back?: boolean; again?: boolean }
  | { t: 'persons'; seed: number; n: number; secs: number }
  | { t: 'figures'; seed: number; n: number; secs: number }
  | { t: 'grid'; seed: number; rule: string; diff: Diff; secs: number; points: number }
  | { t: 'break'; secs: number; text: string };

export interface Lesson {
  id: string; title: string; sub: string; learn: LearnCard[];
  /** Fähigkeiten, aus denen Übungen und Test bestehen */
  skills: string[];
  practice?: Diff[]; test?: Diff[]; pass?: number; pace?: number;
  /** eigener Ablauf für Merk- und Konzentrationsaufgaben */
  build?: (phase: 'practice' | 'test', r: Rng) => Step[];
}
export interface AreaContent { lessons: Lesson[]; boss: Omit<Lesson, 'learn'>; templates: Template[]; skills: Record<string, string> }
export interface Area {
  id: AreaId; name: string; short: string; hue: number; chroma?: number;
  exam: boolean; n: number; mins: number; secs: number; blurb: string; official: string;
}
