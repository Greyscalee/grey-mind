import { Component, input, output } from '@angular/core';
import { ThemePreference } from '../../../core/theme/theme.service';
import { NoteView } from '../../notes/note.model';

@Component({
  selector: 'app-sidebar',
  template: `
    <div class="sidebar-inner">
      <div class="sidebar-top">
        <span class="brand-lockup">
          <svg class="brand-mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="6" fill="currentColor" />
            <path
              d="M15.3 8.7A4.6 4.6 0 1 0 16.6 12H12.6"
              fill="none"
              stroke="var(--panel)"
              stroke-width="2.2"
              stroke-linecap="round"
            />
          </svg>
          <span class="wordmark">GreyMind</span>
          <span class="version-badge">v0.1</span>
        </span>
        <button
          type="button"
          class="mobile-close icon-button"
          aria-label="Close navigation"
          (click)="closeNavigation.emit()"
        >
          ✕
        </button>
      </div>

      <button type="button" class="new-note" [disabled]="!canCreate()" (click)="createNote.emit()">
        <span aria-hidden="true">＋</span><span>New note</span>
      </button>

      <nav aria-label="Notes navigation" class="navigation">
        @for (item of views; track item.id) {
          <button
            type="button"
            class="nav-item"
            [class.active]="view() === item.id"
            (click)="selectView.emit(item.id)"
          >
            <span aria-hidden="true">{{ item.icon }}</span><span>{{ item.label }}</span>
          </button>
        }
        <h2 class="nav-heading folders-heading">Folders</h2>
        <button
          type="button"
          class="nav-item"
          [class.active]="view() === 'programming'"
          (click)="selectView.emit('programming')"
        >
          <span aria-hidden="true">▾</span><span>Programming</span>
        </button>
        <button
          type="button"
          class="nav-item nested"
          [class.active]="view() === 'rust'"
          (click)="selectView.emit('rust')"
        >
          <span aria-hidden="true">#</span><span>Rust</span>
        </button>
        <button
          type="button"
          class="nav-item nested"
          [class.active]="view() === 'angular'"
          (click)="selectView.emit('angular')"
        >
          <span aria-hidden="true">#</span><span>Angular</span>
        </button>
        <button
          type="button"
          class="nav-item"
          [class.active]="view() === 'databases'"
          (click)="selectView.emit('databases')"
        >
          <span aria-hidden="true">▱</span><span>Databases</span>
        </button>
        <button
          type="button"
          class="nav-item"
          [class.active]="view() === 'reading'"
          (click)="selectView.emit('reading')"
        >
          <span aria-hidden="true">▱</span><span>Reading</span>
        </button>
        <h2 class="nav-heading tags-heading">Tags</h2>
        <div class="sidebar-tags" aria-label="Filter by tag">
          @for (tag of tags(); track tag) {
            <button
              type="button"
              class="tag-chip"
              [class.active]="activeTag() === tag"
              [attr.aria-pressed]="activeTag() === tag"
              (click)="selectTag.emit(tag)"
            >
              # {{ tag }}
            </button>
          }
        </div>
      </nav>

      <div class="sidebar-footer">
        <label for="theme-choice">Appearance</label>
        <select id="theme-choice" [value]="theme()" (change)="setTheme($event)">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
    </div>
  `,
})
export class Sidebar {
  readonly view = input.required<NoteView>();
  readonly theme = input.required<ThemePreference>();
  readonly tags = input.required<string[]>();
  readonly activeTag = input<string | null>(null);
  readonly canCreate = input(true);
  readonly selectView = output<NoteView>();
  readonly selectTag = output<string>();
  readonly createNote = output<void>();
  readonly themeChange = output<ThemePreference>();
  readonly closeNavigation = output<void>();

  readonly views: { id: NoteView; label: string; icon: string }[] = [
    { id: 'all', label: 'All Notes', icon: '▤' },
    { id: 'favorites', label: 'Favorites', icon: '☆' },
    { id: 'recent', label: 'Recent', icon: '◷' },
  ];

  setTheme(event: Event): void {
    this.themeChange.emit((event.target as HTMLSelectElement).value as ThemePreference);
  }
}
