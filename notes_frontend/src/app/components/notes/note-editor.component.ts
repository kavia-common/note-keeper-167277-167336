import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Note } from '../../models/note.model';

/**
 * PUBLIC_INTERFACE
 * NoteEditorComponent provides UI to edit a selected note.
 */
@Component({
  selector: 'app-note-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './note-editor.component.html',
  styleUrl: './note-editor.component.css',
})
export class NoteEditorComponent {
  @Input() set note(value: Note | null) {
    this._note = value;
    this.title.set(value?.title ?? '');
    this.content.set(value?.content ?? '');
    this.folder.set(value?.folder ?? '');
  }
  get note() { return this._note; }
  private _note: Note | null = null;

  @Input() saving = false;
  @Output() save = new EventEmitter<{ title: string; content: string; folder?: string | null }>();
  @Output() delete = new EventEmitter<void>();

  title = signal('');
  content = signal('');
  folder = signal<string | null>('');

  dirty = computed(() => {
    if (!this._note) return true;
    return this.title() !== (this._note.title || '') ||
           this.content() !== (this._note.content || '') ||
           (this.folder() || '') !== (this._note.folder || '');
  });

  trySave() {
    this.save.emit({ title: this.title(), content: this.content(), folder: this.folder() || null });
  }

  tryDelete() {
    const g: any = typeof globalThis !== 'undefined' ? (globalThis as any) : {};
    const ok = g.confirm ? g.confirm('Delete this note? This action cannot be undone.') : true;
    if (ok) {
      this.delete.emit();
    }
  }
}
