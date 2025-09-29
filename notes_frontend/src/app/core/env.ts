import { Injectable } from '@angular/core';

/**
 * PUBLIC_INTERFACE
 * Environment configuration service to access Supabase settings.
 * Does not throw on construction to allow SSR/prerender to proceed; consumers should call isConfigured() or rely on SupabaseService lazy init.
 */
@Injectable({ providedIn: 'root' })
export class EnvService {
  /** Supabase URL from environment (must be provided via NG_APP_SUPABASE_URL) */
  readonly supabaseUrl: string | undefined;
  /** Supabase anon key from environment (must be provided via NG_APP_SUPABASE_KEY) */
  readonly supabaseKey: string | undefined;

  constructor() {
    // Allow both SSR (process.env) and browser (window/globalThis) injection
    const url =
      (typeof globalThis !== 'undefined' ? (globalThis as any)['NG_APP_SUPABASE_URL'] : undefined) ||
      (typeof process !== 'undefined' ? (process as any).env?.NG_APP_SUPABASE_URL : undefined);
    const key =
      (typeof globalThis !== 'undefined' ? (globalThis as any)['NG_APP_SUPABASE_KEY'] : undefined) ||
      (typeof process !== 'undefined' ? (process as any).env?.NG_APP_SUPABASE_KEY : undefined);

    this.supabaseUrl = url;
    this.supabaseKey = key;
  }

  // PUBLIC_INTERFACE
  /** Returns true if both required settings are present. */
  isConfigured(): boolean {
    return !!this.supabaseUrl && !!this.supabaseKey;
  }
}
