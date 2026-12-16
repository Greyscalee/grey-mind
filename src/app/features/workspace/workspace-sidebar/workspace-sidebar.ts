import { Component, input, output } from '@angular/core';
import { ThemePreference } from '../../../core/theme/theme.service';
import { NoteView } from '../../notes/note.model';

@Component({
  selector: 'app-sidebar',
  template: `
    <div class="sidebar-inner">
      <div class="sidebar-top">
        <span class="wordmark">Grey<span>Mind</span></span>
        <button
          type="button"
          class="mobile-close icon-button"
          aria-label="Close navigation"
          (click)="closeNavigation.emit()"
        >
          ✕
        </button>
      </div>

      <button type="button" class="new-note" (click)="createNote.emit()">
        ＋ <span>New note</span>
      </button>

      <nav aria-label="Notes navigation" class="navigation">
        <p class="nav-heading">LIBRARY</p>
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
        <p class="nav-heading folders-heading">FOLDERS</p>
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
  readonly selectView = output<NoteView>();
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
