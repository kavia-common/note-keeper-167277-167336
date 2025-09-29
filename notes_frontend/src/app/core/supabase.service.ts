import { Injectable, signal } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { EnvService } from './env';
import { Note, NoteInput } from '../models/note.model';

/**
 * PUBLIC_INTERFACE
 * SupabaseService wraps Supabase client for authentication and CRUD operations on notes.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private client: SupabaseClient | null = null;

  // Signals for reactive state
  readonly user = signal<User | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor(private env: EnvService) {
    // Lazy init; do not create client during construction to avoid SSR/prerender failures without env.
    this.tryInit();
  }

  /** Attempt to initialize the Supabase client if not already initialized. */
  private tryInit(): void {
    if (this.client) return;
    if (!this.env.isConfigured()) {
      // Do not throw during prerender; set an error only when user attempts an action.
      return;
    }
    this.client = createClient(this.env.supabaseUrl as string, this.env.supabaseKey as string);
    // Restore session and listen for auth changes
    this.client.auth.getSession().then(({ data }: { data: { session: { user: User } | null } }) => {
      this.user.set(data.session?.user ?? null);
    });
    this.client.auth.onAuthStateChange((_event: string, session: { user: User } | null) => {
      this.user.set(session?.user ?? null);
    });
  }

  // PUBLIC_INTERFACE
  /** Sign up a new user with email/password. */
  async signUp(email: string, password: string, siteUrl?: string): Promise<void> {
    this.error.set(null);
    this.loading.set(true);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const origin = siteUrl || (typeof globalThis !== 'undefined' && (globalThis as any).location ? (globalThis as any).location.origin : undefined);
      const { error } = await this.client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: origin,
        },
      });
      if (error) throw error;
    } catch (e: any) {
      this.error.set(e.message || 'Sign up failed');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Sign in with email/password. */
  async signIn(email: string, password: string): Promise<void> {
    this.error.set(null);
    this.loading.set(true);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const { error } = await this.client.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (e: any) {
      this.error.set(e.message || 'Sign in failed');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Sign out the current user. */
  async signOut(): Promise<void> {
    this.error.set(null);
    this.loading.set(true);
    try {
      this.tryInit();
      if (!this.client) return; // No-op if not configured
      const { error } = await this.client.auth.signOut();
      if (error) throw error;
      this.user.set(null);
    } catch (e: any) {
      this.error.set(e.message || 'Sign out failed');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Fetch notes for current user ordered by updated_at desc. */
  async getNotes(folder?: string | null): Promise<Note[]> {
    const u = this.user();
    if (!u) throw new Error('Not authenticated');
    this.loading.set(true);
    this.error.set(null);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      let query = this.client.from('notes').select('*').eq('user_id', u.id);
      if (folder) {
        query = query.eq('folder', folder);
      }
      query = query.order('updated_at', { ascending: false });
      const { data, error } = await query.returns<Note[]>();
      if (error) throw error;
      return data || [];
    } catch (e: any) {
      this.error.set(e.message || 'Failed to load notes');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Create a new note for the current user. */
  async createNote(input: NoteInput): Promise<Note> {
    const u = this.user();
    if (!u) throw new Error('Not authenticated');
    this.loading.set(true);
    this.error.set(null);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const payload = {
        user_id: u.id,
        title: input.title,
        content: input.content,
        folder: input.folder ?? null,
      };
      const { data, error } = await this.client
        .from('notes')
        .insert(payload)
        .select('*')
        .single<Note>();
      if (error) throw error;
      return data;
    } catch (e: any) {
      this.error.set(e.message || 'Failed to create note');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Update an existing note by id. */
  async updateNote(id: string, input: Partial<NoteInput>): Promise<Note> {
    const u = this.user();
    if (!u) throw new Error('Not authenticated');
    this.loading.set(true);
    this.error.set(null);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const { data, error } = await this.client
        .from('notes')
        .update({
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.content !== undefined ? { content: input.content } : {}),
          ...(input.folder !== undefined ? { folder: input.folder } : {}),
        })
        .eq('id', id)
        .eq('user_id', u.id)
        .select('*')
        .single<Note>();
      if (error) throw error;
      return data;
    } catch (e: any) {
      this.error.set(e.message || 'Failed to update note');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Delete a note by id. */
  async deleteNote(id: string): Promise<void> {
    const u = this.user();
    if (!u) throw new Error('Not authenticated');
    this.loading.set(true);
    this.error.set(null);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const { error } = await this.client.from('notes').delete().eq('id', id).eq('user_id', u.id);
      if (error) throw error;
    } catch (e: any) {
      this.error.set(e.message || 'Failed to delete note');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }

  // PUBLIC_INTERFACE
  /** Get distinct folder names for the current user's notes. */
  async getFolders(): Promise<string[]> {
    const u = this.user();
    if (!u) throw new Error('Not authenticated');
    this.loading.set(true);
    this.error.set(null);
    try {
      this.tryInit();
      if (!this.client) throw new Error('Supabase is not configured. Ask admin to set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY.');
      const { data, error } = await this.client
        .from('notes')
        .select('folder')
        .eq('user_id', u.id);
      if (error) throw error;
      const names = new Set<string>();
      (data as any[]).forEach((row) => {
        if (row.folder) names.add(row.folder);
      });
      return Array.from(names).sort((a, b) => a.localeCompare(b));
    } catch (e: any) {
      this.error.set(e.message || 'Failed to load folders');
      throw e;
    } finally {
      this.loading.set(false);
    }
  }
}
