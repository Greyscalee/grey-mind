import { DatePipe } from '@angular/common';
import { Component, computed, ElementRef, input, output, signal, ViewChild } from '@angular/core';
import { renderMarkdown } from '../../../shared/markdown/markdown';
import { Note } from '../note.model';
import type { NoteSaveStatus } from '../notes.store';

@Component({
  selector: 'app-editor',
  imports: [DatePipe],
  template: `
    @if (note(); as current) {
      <div class="editor-shell">
        <div class="editor-toolbar">
          <button type="button" class="back-button" (click)="back.emit()">
            ← <span>Notes</span>
          </button>
          <span class="breadcrumb"
            ><span aria-hidden="true">▱</span>
            @if (current.folder === 'Rust' || current.folder === 'Angular') {
              Programming <span aria-hidden="true">/</span>
            }
            {{ current.folder }}</span
          >
          <span class="session-status" [class.save-error]="saveStatus() === 'error'" role="status">
            @if (saveStatus() === 'saving') {
              Saving…
            } @else if (saveStatus() === 'error') {
              Couldn’t save
            } @else {
              Saved
            }
          </span>
          @if (saveStatus() === 'error') {
            <button type="button" class="save-retry" (click)="retrySave.emit(current.id)">
              Retry
            </button>
          }
          <button
            type="button"
            class="favorite-button icon-button"
            [attr.aria-label]="current.favorite ? 'Remove from Favorites' : 'Add to Favorites'"
            [attr.aria-pressed]="current.favorite"
            (click)="toggleFavorite.emit(current.id)"
          >
            {{ current.favorite ? '★' : '☆' }}
          </button>
        </div>

        <div class="editor-document">
          <input
            #titleField
            class="title-input"
            type="text"
            aria-label="Note title"
            placeholder="Untitled note"
            [value]="current.title"
            (input)="updateTitle(current.id, $event)"
          />
          <div class="tags-line">
            @for (tag of current.tags; track tag) {
              <span class="editor-tag"
                >{{ tag }}
                <button
                  type="button"
                  [attr.aria-label]="'Remove tag ' + tag"
                  (click)="removeTag(current, tag)"
                >
                  ×
                </button></span
              >
            }
            <input
              type="text"
              aria-label="Add a tag"
              placeholder="+ Add tag"
              [value]="tagDraft()"
              (input)="tagDraft.set($any($event.target).value)"
              (keydown.enter)="addTag(current, $event)"
            />
            <span class="note-meta"
              >Edited {{ current.editedAt | date: 'MMM d, y' }} · {{ wordCount() }} words</span
            >
          </div>

          <div class="editor-tabs-bar">
            <div class="editor-tabs" role="tablist" aria-label="Editor mode">
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="mode() === 'write'"
                [class.active]="mode() === 'write'"
                (click)="mode.set('write')"
              >
                Write
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="mode() === 'preview'"
                [class.active]="mode() === 'preview'"
                (click)="mode.set('preview')"
              >
                Preview
              </button>
            </div>
          </div>

          @if (mode() === 'write') {
            <div class="editor-content-panel">
              <textarea
                class="markdown-input"
                aria-label="Markdown content"
                spellcheck="false"
                placeholder="Start writing in Markdown..."
                [value]="current.content"
                (input)="updateContent(current.id, $event)"
              ></textarea>
            </div>
          } @else {
            <div class="editor-content-panel">
              @if (current.content.trim()) {
                <div class="markdown-preview" [innerHTML]="preview()"></div>
              } @else {
                <p class="empty-preview">
                  Nothing to preview yet. Switch to Write and add some Markdown.
                </p>
              }
            </div>
          }
        </div>
      </div>
    } @else {
      <div class="empty-editor">Select a note to start writing.</div>
    }
  `,
})
export class Editor {
  readonly note = input<Note | null>(null);
  readonly saveStatus = input<NoteSaveStatus>('saved');
  readonly noteChange = output<{
    id: string;
    changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>;
  }>();
  readonly back = output<void>();
  readonly toggleFavorite = output<string>();
  readonly retrySave = output<string>();
  readonly mode = signal<'write' | 'preview'>('preview');
  readonly tagDraft = signal('');
  readonly preview = computed(() => renderMarkdown(this.note()?.content ?? ''));
  readonly wordCount = computed(
    () => this.note()?.content.trim().split(/\s+/).filter(Boolean).length ?? 0,
  );

  @ViewChild('titleField') private titleField?: ElementRef<HTMLInputElement>;

  focusTitle(): void {
    this.mode.set('write');
    this.titleField?.nativeElement.focus();
  }

  updateTitle(id: string, event: Event): void {
    this.noteChange.emit({ id, changes: { title: (event.target as HTMLInputElement).value } });
  }

  updateContent(id: string, event: Event): void {
    this.noteChange.emit({ id, changes: { content: (event.target as HTMLTextAreaElement).value } });
  }

  addTag(note: Note, event: Event): void {
    event.preventDefault();
    const tag = this.tagDraft().trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-');
    if (tag && !note.tags.includes(tag)) {
      this.noteChange.emit({ id: note.id, changes: { tags: [...note.tags, tag] } });
    }
    this.tagDraft.set('');
  }

  removeTag(note: Note, tag: string): void {
    this.noteChange.emit({
      id: note.id,
      changes: { tags: note.tags.filter((item) => item !== tag) },
    });
  }
}
