import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from './core/supabase.service';
import { AuthComponent } from './components/auth/auth.component';
import { MainLayoutComponent } from './layout/main-layout.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, AuthComponent, MainLayoutComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(public sb: SupabaseService) {}

  readonly isAuthed = computed(() => !!this.sb.user());
}
