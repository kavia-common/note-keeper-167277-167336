import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../core/supabase.service';

/**
 * PUBLIC_INTERFACE
 * AuthComponent provides email/password sign in and sign up UI.
 */
@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css',
})
export class AuthComponent {
  mode = signal<'signin' | 'signup'>('signin');
  email = signal('');
  password = signal('');
  message = signal<string | null>(null);

  constructor(public sb: SupabaseService) {}

  async submit() {
    this.message.set(null);
    try {
      if (this.mode() === 'signin') {
        await this.sb.signIn(this.email(), this.password());
      } else {
        const origin = typeof globalThis !== 'undefined' && (globalThis as any).location ? (globalThis as any).location.origin : undefined;
        await this.sb.signUp(this.email(), this.password(), origin);
        this.message.set('Sign up success. Check your email for verification link. You can now sign in.');
        this.mode.set('signin');
      }
    } catch (_) {
      // error already set in service
    }
  }

  switchMode() {
    this.mode.set(this.mode() === 'signin' ? 'signup' : 'signin');
    this.sb.error.set(null);
    this.message.set(null);
  }
}
