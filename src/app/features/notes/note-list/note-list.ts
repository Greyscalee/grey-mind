import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Note, NoteView } from '../note.model';

const viewNames: Record<NoteView, string> = {
  all: 'All Notes',
  favorites: 'Favorites',
  recent: 'Recent',
  programming: 'Programming',
  rust: 'Rust',
  angular: 'Angular',
  databases: 'Databases',
  reading: 'Reading',
};

@Component({
  selector: 'app-note-list',
  imports: [DatePipe],
  template: `
    <div class="list-header">
      <button
        type="button"
        class="mobile-menu icon-button"
        aria-label="Open navigation"
        (click)="openNavigation.emit()"
      >
        ☰
      </button>
      <div>
        <h1>{{ title }}</h1>
        <p class="muted small">
          {{ notes().length }} {{ notes().length === 1 ? 'note' : 'notes' }}
        </p>
      </div>
      <button
        type="button"
        class="sort-button"
        [attr.aria-label]="sort() === 'edited' ? 'Sort by title' : 'Sort by last edited'"
        (click)="toggleSort.emit()"
      >
        {{ sort() === 'edited' ? 'Last edited' : 'Title A–Z' }} <span aria-hidden="true">⌄</span>
      </button>
      <button
        type="button"
        class="mobile-new icon-button"
        aria-label="New note"
        (click)="createNote.emit()"
      >
        ＋
      </button>
    </div>

    <div class="note-rows" role="list" aria-label="Notes">
      @for (note of notes(); track note.id) {
        <div role="listitem">
          <button
            type="button"
            class="note-row"
            [class.selected]="note.id === selectedId()"
            [attr.aria-current]="note.id === selectedId() ? 'true' : null"
            (click)="selectNote.emit(note.id)"
          >
            <span class="row-title"
              >{{ note.title || 'Untitled note' }}
              @if (note.favorite) {
                <span class="row-star" aria-label="Favorite">★</span>
              }
            </span>
            <span class="row-excerpt">{{ excerpt(note) }}</span>
            <span class="row-date">{{ note.editedAt | date: 'MMM d, y' }}</span>
          </button>
        </div>
      } @empty {
        <div class="empty-list">
          <span aria-hidden="true">◇</span>
          <p>No notes here yet</p>
          <span class="muted small">Choose another view or create a note.</span>
        </div>
      }
    </div>
  `,
})
export class NoteList {
  readonly notes = input.required<Note[]>();
  readonly view = input.required<NoteView>();
  readonly selectedId = input<string | null>(null);
  readonly activeTag = input<string | null>(null);
  readonly sort = input<'edited' | 'title'>('edited');
  readonly selectNote = output<string>();
  readonly toggleSort = output<void>();
  readonly openNavigation = output<void>();
  readonly createNote = output<void>();

  get title(): string {
    return this.activeTag() ? `# ${this.activeTag()}` : viewNames[this.view()];
  }

  excerpt(note: Note): string {
    return (
      note.content
        .replace(/[^\p{L}\p{N}\s.,!?-]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 100) || 'Empty draft'
    );
  }
}
