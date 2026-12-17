import { computed, inject, Injectable, signal } from '@angular/core';
import { Note, NoteView } from './note.model';
import { NotesRepository } from './notes.repository';

export type NotesLoadState = 'loading' | 'ready' | 'error';
export type NoteSaveStatus = 'saving' | 'saved' | 'error';
export interface SaveNotification {
  noteId: string;
  title: string;
  type: 'success' | 'error';
}

const saveDelayMs = 500;

@Injectable({ providedIn: 'root' })
export class NotesStore {
  private readonly repository = inject(NotesRepository);
  private readonly versions = new Map<string, number>();
  private readonly saveTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly successTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly inFlight = new Set<string>();

  readonly notes = signal<Note[]>([]);
  readonly saveStatuses = signal<Record<string, NoteSaveStatus>>({});
  readonly notifications = signal<SaveNotification[]>([]);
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
    window.addEventListener('pagehide', () => this.flushPending());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flushPending();
    });
  }

  saveStatus(id: string): NoteSaveStatus {
    return this.saveStatuses()[id] ?? 'saved';
  }

  async load(): Promise<void> {
    this.loadState.set('loading');
    try {
      const notes = await this.repository.readAll();
      const newest = [...notes].sort((a, b) => b.editedAt.localeCompare(a.editedAt))[0];
      this.notes.set(notes);
      this.saveStatuses.set({});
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
    const previousId = this.selectedId();
    this.tagFilter.set(null);
    this.view.set(view);
    if (!this.visibleNotes().some((note) => note.id === this.selectedId())) {
      this.selectedId.set(this.visibleNotes()[0]?.id ?? null);
    }
    if (previousId && previousId !== this.selectedId()) this.flushPending(previousId);
  }

  selectTag(tag: string): void {
    const previousId = this.selectedId();
    this.view.set('all');
    this.tagFilter.set(this.tagFilter() === tag ? null : tag);
    if (!this.visibleNotes().some((note) => note.id === this.selectedId())) {
      this.selectedId.set(this.visibleNotes()[0]?.id ?? null);
    }
    if (previousId && previousId !== this.selectedId()) this.flushPending(previousId);
  }

  toggleSort(): void {
    this.sort.update((sort) => (sort === 'edited' ? 'title' : 'edited'));
  }

  toggleFavorite(id: string): void {
    if (!this.notes().some((note) => note.id === id)) return;
    this.notes.update((notes) =>
      notes.map((note) =>
        note.id === id
          ? { ...note, favorite: !note.favorite, editedAt: new Date().toISOString() }
          : note,
      ),
    );
    this.queueSave(id);
  }

  selectNote(id: string): void {
    const previousId = this.selectedId();
    if (previousId && previousId !== id) this.flushPending(previousId);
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
    this.flushPending(this.selectedId());
    this.selectedId.set(note.id);
    this.queueSave(note.id, true);
  }

  updateNote(id: string, changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>): void {
    if (!this.notes().some((note) => note.id === id)) return;
    this.notes.update((notes) =>
      notes.map((note) =>
        note.id === id ? { ...note, ...changes, editedAt: new Date().toISOString() } : note,
      ),
    );
    this.queueSave(id);
  }

  retrySave(id: string): void {
    if (this.saveStatus(id) !== 'error') return;
    this.setSaveStatus(id, 'saving');
    void this.persist(id);
  }

  private queueSave(id: string, immediate = false): void {
    this.versions.set(id, (this.versions.get(id) ?? 0) + 1);
    this.setSaveStatus(id, 'saving');
    this.notifications.update((items) =>
      items.filter((item) => item.noteId !== id || item.type !== 'success'),
    );
    this.clearSaveTimer(id);
    if (immediate) {
      void this.persist(id);
    } else {
      this.saveTimers.set(
        id,
        setTimeout(() => void this.persist(id), saveDelayMs),
      );
    }
  }

  private flushPending(id?: string | null): void {
    const ids = id ? [id] : [...this.saveTimers.keys()];
    for (const pendingId of ids) {
      if (this.saveTimers.has(pendingId)) {
        this.clearSaveTimer(pendingId);
        void this.persist(pendingId);
      }
    }
  }

  private clearSaveTimer(id: string): void {
    const timer = this.saveTimers.get(id);
    if (timer) clearTimeout(timer);
    this.saveTimers.delete(id);
  }

  private async persist(id: string): Promise<void> {
    this.clearSaveTimer(id);
    if (this.inFlight.has(id)) return;
    const note = this.notes().find((item) => item.id === id);
    if (!note) return;
    const version = this.versions.get(id) ?? 0;
    this.inFlight.add(id);
    try {
      await this.repository.put(note);
      if (this.versions.get(id) === version) {
        this.setSaveStatus(id, 'saved');
        this.showNotification({
          noteId: id,
          title: note.title || 'Untitled note',
          type: 'success',
        });
      }
    } catch {
      if (this.versions.get(id) === version) {
        this.setSaveStatus(id, 'error');
        this.showNotification({ noteId: id, title: note.title || 'Untitled note', type: 'error' });
      }
    } finally {
      this.inFlight.delete(id);
      if (this.versions.get(id) !== version && !this.saveTimers.has(id)) void this.persist(id);
    }
  }

  private setSaveStatus(id: string, status: NoteSaveStatus): void {
    this.saveStatuses.update((statuses) => ({ ...statuses, [id]: status }));
  }

  private showNotification(notification: SaveNotification): void {
    const previousTimer = this.successTimers.get(notification.noteId);
    if (previousTimer) clearTimeout(previousTimer);
    this.successTimers.delete(notification.noteId);
    this.notifications.update((items) => [
      ...items.filter((item) => item.noteId !== notification.noteId),
      notification,
    ]);
    if (notification.type === 'success') {
      this.successTimers.set(
        notification.noteId,
        setTimeout(() => {
          this.notifications.update((items) =>
            items.filter((item) => item.noteId !== notification.noteId || item.type !== 'success'),
          );
          this.successTimers.delete(notification.noteId);
        }, 4000),
      );
    }
  }
}
