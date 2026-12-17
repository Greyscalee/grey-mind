import { Injectable } from '@angular/core';
import { greymindDb } from '../../core/database/greymind-db';
import type { Note } from './note.model';

@Injectable({ providedIn: 'root' })
export class NotesRepository {
  readAll(): Promise<Note[]> {
    return greymindDb.notes.toArray();
  }

  async put(note: Note): Promise<void> {
    await greymindDb.notes.put(note);
  }
}
