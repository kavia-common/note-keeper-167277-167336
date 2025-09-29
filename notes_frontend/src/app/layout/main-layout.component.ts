import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../core/supabase.service';
import { NotesListComponent } from '../components/notes/notes-list.component';
import { NoteEditorComponent } from '../components/notes/note-editor.component';
import { Note } from '../models/note.model';

/**
 * PUBLIC_INTERFACE
 * MainLayoutComponent renders the application shell with navbar, sidebar and editor.
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, NotesListComponent, NoteEditorComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayoutComponent implements OnInit {
  notes = signal<Note[]>([]);
  folders = signal<string[]>([]);
  activeNote = signal<Note | null>(null);
  activeFolder = signal<string | null>(null);

  constructor(public sb: SupabaseService) {}

  async ngOnInit() {
    await this.refreshAll();
  }

  async refreshAll() {
    try {
      const [folders, notes] = await Promise.all([
        this.sb.getFolders(),
        this.sb.getNotes(this.activeFolder()),
      ]);
      this.folders.set(folders);
      this.notes.set(notes);
      if (notes.length) {
        if (this.activeNote()) {
          const updated = notes.find(n => n.id === this.activeNote()!.id) || notes[0];
          this.activeNote.set(updated);
        } else {
          this.activeNote.set(notes[0]);
        }
      } else {
        this.activeNote.set(null);
      }
    } catch (_) {
      // error handled by service
    }
  }

  async onFolderChange(folder: string | null) {
    this.activeFolder.set(folder);
    await this.refreshAll();
  }

  onSelectNote(n: Note) {
    this.activeNote.set(n);
  }

  async onCreateNote() {
    try {
      const created = await this.sb.createNote({ title: 'Untitled', content: '', folder: this.activeFolder() || null });
      await this.refreshAll();
      this.activeNote.set(created);
    } catch {}
  }

  async onSaveNote(update: { title: string; content: string; folder?: string | null }) {
    if (!this.activeNote()) return;
    try {
      const saved = await this.sb.updateNote(this.activeNote()!.id, update);
      await this.refreshAll();
      this.activeNote.set(saved);
    } catch {}
  }

  async onDeleteNote() {
    if (!this.activeNote()) return;
    try {
      await this.sb.deleteNote(this.activeNote()!.id);
      await this.refreshAll();
    } catch {}
  }

  async signOut() {
    await this.sb.signOut();
  }
}
