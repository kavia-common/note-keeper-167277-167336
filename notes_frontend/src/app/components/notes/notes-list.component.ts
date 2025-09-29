import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Note } from '../../models/note.model';

/**
 * PUBLIC_INTERFACE
 * NotesListComponent shows folders and notes list, emits selection events.
 */
@Component({
  selector: 'app-notes-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notes-list.component.html',
  styleUrl: './notes-list.component.css',
})
export class NotesListComponent {
  @Input() folders: string[] = [];
  @Input() notes: Note[] = [];
  @Input() activeNoteId: string | null = null;
  @Input() activeFolder: string | null = null;

  @Output() folderChange = new EventEmitter<string | null>();
  @Output() selectNote = new EventEmitter<Note>();
  @Output() createNote = new EventEmitter<void>();

  search = signal('');

  onFolderClick(name: string | null) {
    this.folderChange.emit(name);
  }

  filteredNotes(): Note[] {
    const q = this.search().toLowerCase().trim();
    if (!q) return this.notes;
    return this.notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }
}
