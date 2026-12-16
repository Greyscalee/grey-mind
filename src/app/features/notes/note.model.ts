export type NoteView = 'all' | 'favorites' | 'recent' | 'programming' | 'rust' | 'angular';

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: 'Rust' | 'Angular';
  tags: string[];
  favorite: boolean;
  editedAt: string;
}
