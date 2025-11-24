import { ChangeDetectionStrategy, Component, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { AuthCredentials } from '../../models/gemini.model';

@Component({
  selector: 'app-auth-modal',
  templateUrl: './auth-modal.component.html',
  styleUrls: ['./auth-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule]
})
export class AuthModalComponent implements OnInit {
  private authService = inject(AuthService);

  initialMode = input<'login' | 'signup'>('login');
  close = output<void>();

  modalMode = signal<'login' | 'signup'>('login');
  authError = signal<string | null>(null);
  isAuthLoading = signal(false);

  ngOnInit() {
    this.modalMode.set(this.initialMode());
  }

  onClose(): void {
    this.close.emit();
  }

  toggleModalMode(): void {
    this.modalMode.update(mode => mode === 'login' ? 'signup' : 'login');
    this.authError.set(null);
  }
  
  handleAuth(credentials: AuthCredentials, form: NgForm): void {
    if (!form.valid) return;

    this.authError.set(null);
    this.isAuthLoading.set(true);
    
    const action = this.modalMode() === 'login'
      ? this.authService.login(credentials)
      : this.authService.register(credentials);

    action.pipe(
      finalize(() => this.isAuthLoading.set(false))
    ).subscribe({
      next: () => this.onClose(),
      error: (err) => this.authError.set(err.message)
    });
  }
}
