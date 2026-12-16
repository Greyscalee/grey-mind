import { Component, computed, ElementRef, input, output, signal, ViewChild } from '@angular/core';
import { renderMarkdown } from '../../../shared/markdown/markdown';
import { Note } from '../note.model';

@Component({
  selector: 'app-editor',
  template: `
    @if (note(); as current) {
      <div class="editor-shell">
        <div class="editor-toolbar">
          <button type="button" class="back-button" (click)="back.emit()">
            ← <span>Notes</span>
          </button>
          <span class="breadcrumb"
            >Programming <span aria-hidden="true">/</span> {{ current.folder }}</span
          >
          <span class="session-status">Session draft</span>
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
            <span class="tags-label">TAGS</span>
            <input
              type="text"
              aria-label="Tags, separated by commas"
              placeholder="Add tags, separated by commas"
              [value]="current.tags.join(', ')"
              (change)="updateTags(current.id, $event)"
            />
          </div>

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

          @if (mode() === 'write') {
            <textarea
              class="markdown-input"
              aria-label="Markdown content"
              spellcheck="false"
              placeholder="Start writing in Markdown..."
              [value]="current.content"
              (input)="updateContent(current.id, $event)"
            ></textarea>
          } @else {
            <div class="markdown-preview" [innerHTML]="preview()"></div>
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
  readonly noteChange = output<{
    id: string;
    changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>;
  }>();
  readonly back = output<void>();
  readonly mode = signal<'write' | 'preview'>('write');
  readonly preview = computed(() => renderMarkdown(this.note()?.content ?? ''));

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

  updateTags(id: string, event: Event): void {
    const tags = (event.target as HTMLInputElement).value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    this.noteChange.emit({ id, changes: { tags } });
  }
}
