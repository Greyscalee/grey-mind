import { computed, Injectable, signal } from '@angular/core';
import { Note, NoteView } from './note.model';

const sampleNotes: Note[] = [
  {
    id: 'rust-ownership',
    title: 'Understanding Rust Ownership',
    content: `# Understanding Rust Ownership

Ownership is Rust's way of managing memory without a garbage collector.

## The three rules

- Each value has an owner.
- There can only be one owner at a time.
- When the owner goes out of scope, the value is dropped.

\`\`\`rust
let name = String::from("GreyMind");
let moved = name;
println!("{moved}");
\`\`\`

Read more in [The Rust Book](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html).`,
    folder: 'Rust',
    tags: ['rust', 'memory', 'fundamentals'],
    favorite: true,
    editedAt: '2026-12-15T09:20:00.000Z',
  },
  {
    id: 'rust-variables',
    title: 'Variables and Mutability',
    content: `# Variables and Mutability

Variables are immutable by default. Add \`mut\` when a binding needs to change.

\`\`\`rust
let mut count = 1;
count += 1;
\`\`\``,
    folder: 'Rust',
    tags: ['rust', 'basics'],
    favorite: false,
    editedAt: '2026-12-13T15:45:00.000Z',
  },
  {
    id: 'rust-borrowing',
    title: 'Borrowing and References',
    content: `# Borrowing and References

References let a function use a value without taking ownership.

- Shared references: \`&T\`
- Mutable references: \`&mut T\``,
    folder: 'Rust',
    tags: ['rust', 'ownership'],
    favorite: false,
    editedAt: '2026-12-12T11:10:00.000Z',
  },
  {
    id: 'angular-signals',
    title: 'Angular Signals',
    content: `# Angular Signals

Signals hold reactive values. Use \`computed\` for derived state.`,
    folder: 'Angular',
    tags: ['angular', 'reactivity'],
    favorite: false,
    editedAt: '2026-12-10T08:00:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class NotesStore {
  readonly notes = signal<Note[]>(sampleNotes);
  readonly view = signal<NoteView>('rust');
  readonly selectedId = signal<string | null>('rust-ownership');
  readonly selectedNote = computed(
    () => this.notes().find((note) => note.id === this.selectedId()) ?? null,
  );
  readonly visibleNotes = computed(() => {
    const view = this.view();
    const notes = this.notes().filter((note) => {
      if (view === 'favorites') return note.favorite;
      if (view === 'rust' || view === 'angular') return note.folder.toLowerCase() === view;
      return true;
    });
    return view === 'recent'
      ? [...notes].sort((a, b) => b.editedAt.localeCompare(a.editedAt))
      : notes;
  });

  selectView(view: NoteView): void {
    this.view.set(view);
    if (!this.visibleNotes().some((note) => note.id === this.selectedId())) {
      this.selectedId.set(this.visibleNotes()[0]?.id ?? null);
    }
  }

  selectNote(id: string): void {
    this.selectedId.set(id);
  }

  newNote(): void {
    const folder: Note['folder'] = this.view() === 'angular' ? 'Angular' : 'Rust';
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
