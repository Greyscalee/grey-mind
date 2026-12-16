import { computed, Injectable, signal } from '@angular/core';
import { Note, NoteView } from './note.model';

const sampleNotes: Note[] = [
  {
    id: 'rust-ownership',
    title: 'Understanding Rust Ownership',
    content: `Ownership is how Rust manages memory without a garbage collector. The compiler checks a few rules at compile time, so there is no runtime cost.

## The three rules

- Each value has a single **owner**.
- There can only be one owner at a time.
- When the owner goes out of scope, the value is **dropped**.

## Moving a value

Assigning a \`String\` to another variable moves it. The original binding can no longer be used:

\`\`\`rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1; // s1 is moved into s2

    // println!("{}", s1); // error[E0382]: borrow of moved value
    println!("{}", s2);
}
\`\`\`

> Coming from TypeScript: a move hands over the only key. It does not copy a reference.

Next: [The Rust Book, chapter 4](https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html) covers borrowing.`,
    folder: 'Rust',
    tags: ['rust', 'memory'],
    favorite: true,
    editedAt: '2026-12-15T09:20:00.000Z',
  },
  {
    id: 'rust-variables',
    title: 'Variables and Mutability',
    content: `Variables are immutable by default. Add \`mut\` when a value needs to change.

\`\`\`rust
let mut count = 0;
count += 1;
\`\`\`

## Shadowing

Declaring a new variable with the same name using \`let\` shadows the old one, and it can even change the type.`,
    folder: 'Rust',
    tags: ['rust', 'basics'],
    favorite: false,
    editedAt: '2026-12-13T15:45:00.000Z',
  },
  {
    id: 'rust-borrowing',
    title: 'Borrowing and References',
    content: `A reference lets you use a value without taking ownership of it.

- \`&T\` is a shared reference. You can have many at once.
- \`&mut T\` is a mutable reference. Only one can exist at a time.

\`\`\`rust
fn len(s: &String) -> usize {
    s.len()
}
\`\`\``,
    folder: 'Rust',
    tags: ['rust', 'memory'],
    favorite: false,
    editedAt: '2026-12-12T11:10:00.000Z',
  },
  {
    id: 'rust-traits',
    title: 'Traits vs. TypeScript Interfaces',
    content: `Both describe behavior a type must provide, but traits can also ship default method implementations.

## Key differences

- Traits are implemented explicitly with \`impl Trait for Type\`.
- TypeScript interfaces are structural, so any matching shape fits.
- Traits work as generic bounds: \`fn show<T: Display>(x: T)\`.`,
    folder: 'Rust',
    tags: ['rust', 'typescript'],
    favorite: true,
    editedAt: '2026-12-09T10:00:00.000Z',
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
  {
    id: 'postgres-indexes',
    title: 'How PostgreSQL Indexes Work',
    content:
      'A B-tree index keeps keys sorted so lookups, range scans and ORDER BY can skip a full table scan.\n\n- Use `EXPLAIN ANALYZE` to confirm the planner uses the index.\n- Every index slows down writes a little.',
    folder: 'Databases',
    tags: ['sql'],
    favorite: false,
    editedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'software-design',
    title: 'A Philosophy of Software Design, Ch. 4',
    content:
      'Deep modules hide a lot of complexity behind a simple interface. Shallow modules add interface cost without hiding much.',
    folder: 'Reading',
    tags: ['books'],
    favorite: false,
    editedAt: '2026-11-28T10:00:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class NotesStore {
  readonly notes = signal<Note[]>(sampleNotes);
  readonly view = signal<NoteView>('rust');
  readonly tagFilter = signal<string | null>(null);
  readonly sort = signal<'edited' | 'title'>('edited');
  readonly tags = computed(() => [...new Set(this.notes().flatMap((note) => note.tags))].sort());
  readonly selectedId = signal<string | null>('rust-ownership');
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
