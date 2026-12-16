export type NoteView =
  'all' | 'favorites' | 'recent' | 'programming' | 'rust' | 'angular' | 'databases' | 'reading';

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: 'Rust' | 'Angular' | 'Databases' | 'Reading';
  tags: string[];
  favorite: boolean;
  editedAt: string;
}
