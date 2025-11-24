import { ChangeDetectionStrategy, Component, output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/gemini.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);

  user = signal<User | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  goBack = output<void>();

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.authService.getProfile().pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: (userData) => this.user.set(userData),
      error: (err) => this.error.set(err.message)
    });
  }

  onGoBack(): void {
    this.goBack.emit();
  }
}