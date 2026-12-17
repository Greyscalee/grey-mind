import { Component, inject, signal, ViewChild } from '@angular/core';
import { ThemePreference, ThemeService } from '../../../core/theme/theme.service';
import { Editor } from '../../notes/note-editor/note-editor';
import { NoteList } from '../../notes/note-list/note-list';
import { Note, NoteView } from '../../notes/note.model';
import { NotesStore } from '../../notes/notes.store';
import { Sidebar } from '../workspace-sidebar/workspace-sidebar';

type MobilePanel = 'navigation' | 'list' | 'editor';

@Component({
  selector: 'app-workspace',
  imports: [Sidebar, NoteList, Editor],
  template: `
    <main class="workspace" [attr.data-mobile-panel]="mobilePanel()">
      <aside class="sidebar-panel" aria-label="Navigation">
        <app-sidebar
          [view]="notes.view()"
          [theme]="theme.preference()"
          [tags]="notes.tags()"
          [activeTag]="notes.tagFilter()"
          [canCreate]="notes.loadState() === 'ready'"
          (selectView)="selectView($event)"
          (selectTag)="selectTag($event)"
          (createNote)="newNote()"
          (themeChange)="setTheme($event)"
          (closeNavigation)="mobilePanel.set('list')"
        />
      </aside>
      <section class="list-panel" aria-label="Note list">
        <app-note-list
          [notes]="notes.visibleNotes()"
          [view]="notes.view()"
          [selectedId]="notes.selectedId()"
          [activeTag]="notes.tagFilter()"
          [sort]="notes.sort()"
          [loadState]="notes.loadState()"
          [totalNotes]="notes.notes().length"
          (selectNote)="selectNote($event)"
          (retryLoad)="notes.load()"
          (toggleSort)="notes.toggleSort()"
          (openNavigation)="mobilePanel.set('navigation')"
          (createNote)="newNote()"
        />
      </section>
      <section class="editor-panel" aria-label="Note editor">
        <app-editor
          [note]="notes.selectedNote()"
          [saveStatus]="notes.saveStatus(notes.selectedId() ?? '')"
          (noteChange)="updateNote($event)"
          (toggleFavorite)="notes.toggleFavorite($event)"
          (retrySave)="notes.retrySave($event)"
          (back)="mobilePanel.set('list')"
        />
      </section>
      <div class="save-notifications" aria-label="Save notifications">
        @for (notification of notes.notifications(); track notification.noteId) {
          <div
            class="save-notification"
            [class.failed]="notification.type === 'error'"
            [attr.role]="notification.type === 'error' ? 'alert' : 'status'"
          >
            <span class="notification-title">{{ notification.title }}</span>
            <span>{{ notification.type === 'error' ? 'Couldn’t save' : 'Saved' }}</span>
            @if (notification.type === 'error') {
              <button
                type="button"
                [disabled]="notes.saveStatus(notification.noteId) === 'saving'"
                (click)="notes.retrySave(notification.noteId)"
              >
                Retry
              </button>
            }
          </div>
        }
      </div>
    </main>
  `,
})
export class Workspace {
  readonly notes = inject(NotesStore);
  readonly theme = inject(ThemeService);
  readonly mobilePanel = signal<MobilePanel>('list');
  @ViewChild(Editor) private editor?: Editor;

  selectView(view: NoteView): void {
    this.notes.selectView(view);
    this.mobilePanel.set('list');
  }

  selectTag(tag: string): void {
    this.notes.selectTag(tag);
    this.mobilePanel.set('list');
  }

  selectNote(id: string): void {
    this.notes.selectNote(id);
    this.mobilePanel.set('editor');
  }

  newNote(): void {
    if (this.notes.loadState() !== 'ready') return;
    this.notes.newNote();
    this.mobilePanel.set('editor');
    setTimeout(() => this.editor?.focusTitle());
  }

  updateNote(event: {
    id: string;
    changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>;
  }): void {
    this.notes.updateNote(event.id, event.changes);
  }

  setTheme(preference: ThemePreference): void {
    this.theme.setPreference(preference);
  }
}
