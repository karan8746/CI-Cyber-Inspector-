
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-real-time-alerts',
  templateUrl: './real-time-alerts.component.html',
  styleUrls: ['./real-time-alerts.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RealTimeAlertsComponent implements OnInit, OnDestroy {
  private readonly mockAlerts = [
    "New phishing campaign detected targeting banking users.",
    "Malicious URL (http://secures-login-in.net) blocked.",
    "Data breach at 'LocalMart' detected affecting user emails."
  ];
  
  private alertIndex = 0;
  private intervalId: any;

  currentAlert = signal<string>('');
  isVisible = signal(false);

  ngOnInit(): void {
    this.showNextAlert(); // Show first alert immediately
    this.intervalId = setInterval(() => this.showNextAlert(), 6000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private showNextAlert(): void {
    this.isVisible.set(false); // Start fade out
    
    // Wait for fade out to complete before changing text and fading in
    setTimeout(() => {
      this.currentAlert.set(this.mockAlerts[this.alertIndex]);
      this.alertIndex = (this.alertIndex + 1) % this.mockAlerts.length;
      this.isVisible.set(true); // Start fade in
    }, 300);
  }
}
