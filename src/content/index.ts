import type { AreaContent, AreaId, Lesson } from '../core/types';
import { register } from '../core/tasks';
import { arith } from './arith';
import { diagramme } from './diagramme';
import { fakten } from './fakten';
import { figuren } from './figuren';
import { konz } from './konz';
import { mednat } from './mednat';
import { muster } from './muster';
import { natwi } from './natwi';
import { quanti } from './quanti';
import { schlauch } from './schlauch';
import { text_ } from './text';

export const CONTENT: Record<AreaId, AreaContent> = { natwi, mednat, quanti, fakten, text: text_, diagramme, arith, muster, schlauch, figuren, konz };
for (const c of Object.values(CONTENT)) register(c.templates);

/** Alle Lektionen eines Bereichs einschließlich Abschlusstest */
export const lessonsOf = (a: AreaId): Lesson[] => [...CONTENT[a].lessons, { ...CONTENT[a].boss, learn: [] }];
export const lessonOf = (a: AreaId, id: string) => lessonsOf(a).find(l => l.id === id);
export const skillName = (a: AreaId, s: string) => CONTENT[a]?.skills[s] ?? s;
