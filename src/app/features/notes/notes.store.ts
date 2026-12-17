import { computed, inject, Injectable, signal } from '@angular/core';
import { Note, NoteView } from './note.model';
import { NotesRepository } from './notes.repository';

export type NotesLoadState = 'loading' | 'ready' | 'error';

@Injectable({ providedIn: 'root' })
export class NotesStore {
  private readonly repository = inject(NotesRepository);

  readonly notes = signal<Note[]>([]);
  readonly loadState = signal<NotesLoadState>('loading');
  readonly view = signal<NoteView>('all');
  readonly tagFilter = signal<string | null>(null);
  readonly sort = signal<'edited' | 'title'>('edited');
  readonly tags = computed(() => [...new Set(this.notes().flatMap((note) => note.tags))].sort());
  readonly selectedId = signal<string | null>(null);
  readonly selectedNote = computed(
    () => this.notes().find((note) => note.id === this.selectedId()) ?? null,
  );
  readonly visibleNotes = computed(() => {
    const view = this.view();
    const tagFilter = this.tagFilter();
    const notes = this.notes().filter((note) => {
      if (tagFilter && !note.tags.includes(tagFilter)) return false;
      if (view === 'favorites') return note.favorite;
      if (view === 'programming') return note.folder === 'Rust' || note.folder === 'Angular';
      if (view === 'rust' || view === 'angular' || view === 'databases' || view === 'reading')
        return note.folder.toLowerCase() === view;
      return true;
    });
    return [...notes].sort((a, b) =>
      this.sort() === 'title'
        ? (a.title || 'Untitled note').localeCompare(b.title || 'Untitled note')
        : b.editedAt.localeCompare(a.editedAt),
    );
  });

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loadState.set('loading');
    try {
      const notes = await this.repository.readAll();
      const newest = [...notes].sort((a, b) => b.editedAt.localeCompare(a.editedAt))[0];
      this.notes.set(notes);
      this.selectedId.set(
        notes.some((note) => note.id === this.selectedId())
          ? this.selectedId()
          : (newest?.id ?? null),
      );
      this.loadState.set('ready');
    } catch {
      this.loadState.set('error');
    }
  }

  selectView(view: NoteView): void {
    this.tagFilter.set(null);
    this.view.set(view);
    if (!this.visibleNotes().some((note) => note.id === this.selectedId())) {
      this.selectedId.set(this.visibleNotes()[0]?.id ?? null);
    }
  }

  selectTag(tag: string): void {
    this.view.set('all');
    this.tagFilter.set(this.tagFilter() === tag ? null : tag);
    if (!this.visibleNotes().some((note) => note.id === this.selectedId())) {
      this.selectedId.set(this.visibleNotes()[0]?.id ?? null);
    }
  }

  toggleSort(): void {
    this.sort.update((sort) => (sort === 'edited' ? 'title' : 'edited'));
  }

  toggleFavorite(id: string): void {
    this.notes.update((notes) =>
      notes.map((note) => (note.id === id ? { ...note, favorite: !note.favorite } : note)),
    );
  }

  selectNote(id: string): void {
    this.selectedId.set(id);
  }

  newNote(): void {
    if (this.loadState() !== 'ready') return;
    this.tagFilter.set(null);
    const folder: Note['folder'] =
      this.view() === 'angular'
        ? 'Angular'
        : this.view() === 'databases'
          ? 'Databases'
          : this.view() === 'reading'
            ? 'Reading'
            : 'Rust';
    const note: Note = {
      id: crypto.randomUUID(),
      title: '',
      content: '',
      folder,
      tags: [],
      favorite: false,
      editedAt: new Date().toISOString(),
    };
    this.notes.update((notes) => [note, ...notes]);
    if (this.view() === 'favorites') this.view.set(folder.toLowerCase() as NoteView);
    this.selectedId.set(note.id);
  }

  updateNote(id: string, changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>): void {
    this.notes.update((notes) =>
      notes.map((note) =>
        note.id === id ? { ...note, ...changes, editedAt: new Date().toISOString() } : note,
      ),
    );
  }
}
