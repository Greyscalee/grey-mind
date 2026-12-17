import Dexie, { type EntityTable } from 'dexie';
import type { Note } from '../../features/notes/note.model';

const db = new Dexie('GreyMind') as Dexie & {
  notes: EntityTable<Note, 'id'>;
};

db.version(1).stores({
  notes: 'id, editedAt, folder, favorite, *tags',
});

export const greymindDb = db;
