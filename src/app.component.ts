import { ChangeDetectionStrategy, Component, inject, Signal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeBackgroundComponent } from './components/three-background/three-background.component';
import { HeroComponent } from './components/hero/hero.component';
import { GeminiFeaturesComponent } from './components/gemini-features/gemini-features.component';
import { RealTimeAlertsComponent } from './components/real-time-alerts/real-time-alerts.component';
import { User } from './models/gemini.model';
import { AuthService } from './services/auth.service';
import { ProfileComponent } from './components/profile/profile.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ThreeBackgroundComponent,
    HeroComponent,
    GeminiFeaturesComponent,
    RealTimeAlertsComponent,
    ProfileComponent,
    AuthModalComponent
  ]
})
export class AppComponent {
  private authService = inject(AuthService);

  isAuthModalOpen = signal(false);
  initialAuthMode = signal<'login' | 'signup'>('login');
  currentPage = signal<'main' | 'profile'>('main');
  
  currentUser: Signal<User | null> = this.authService.currentUser;

  openAuthModal(mode: 'login' | 'signup'): void {
    this.initialAuthMode.set(mode);
    this.isAuthModalOpen.set(true);
  }

  closeAuthModal(): void {
    this.isAuthModalOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
    this.navigateToMain();
  }

  navigateToProfile(): void {
    this.currentPage.set('profile');
  }

  navigateToMain(): void {
    this.currentPage.set('main');
  }
}