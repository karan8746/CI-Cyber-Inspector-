
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../../services/gemini.service';
import { TextAnalysisResponse } from '../../models/gemini.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  private geminiService = inject(GeminiService);

  inputText = signal('');
  isLoading = signal(false);
  isExplanationLoading = signal(false);
  analysisResult = signal<TextAnalysisResponse | null>(null);
  explanation = signal<string | null>(null);
  error = signal<string | null>(null);

  onAnalyze(): void {
    const text = this.inputText().trim();
    if (!text) {
      this.error.set('Please enter some text to analyze.');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.analysisResult.set(null);
    this.explanation.set(null);

    this.geminiService.analyzeText(text).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: (result) => this.analysisResult.set(result),
      error: (err) => {
        console.error("API Error:", err);
        this.error.set('Failed to analyze. Please check your API Key and network connection.');
      }
    });
  }

  onExplain(): void {
    const result = this.analysisResult();
    if (!result) return;
    
    this.isExplanationLoading.set(true);
    this.explanation.set(null);
    
    this.geminiService.getExplanation(result).pipe(
      finalize(() => this.isExplanationLoading.set(false))
    ).subscribe({
      next: (explanationText) => this.explanation.set(explanationText),
      error: (err) => {
        console.error("Explanation API Error:", err);
        this.explanation.set("Sorry, I couldn't generate an explanation at this time.");
      }
    });
  }

  updateInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.inputText.set(target.value);
  }
}
