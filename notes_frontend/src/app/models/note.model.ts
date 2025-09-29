export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  folder?: string | null;
  created_at: string; // ISO string
  updated_at: string; // ISO string
}

export interface NoteInput {
  title: string;
  content: string;
  folder?: string | null;
}
