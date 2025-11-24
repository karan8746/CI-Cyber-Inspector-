import { ChangeDetectionStrategy, Component, effect, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from '../../services/gemini.service';
import { ChatMessage } from '../../models/gemini.model';
import { finalize } from 'rxjs';

type ModalType = 'advisor' | 'phishing' | 'code' | 'policy' | null;

@Component({
  selector: 'app-gemini-features',
  templateUrl: './gemini-features.component.html',
  styleUrls: ['./gemini-features.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeminiFeaturesComponent {
  private geminiService = inject(GeminiService);

  @ViewChild('chatInput') chatInput!: ElementRef<HTMLInputElement>;
  @ViewChild('codeInput') codeInput!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('policyInput') policyInput!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('chatContainer') chatContainer!: ElementRef<HTMLDivElement>;

  activeModal = signal<ModalType>(null);
  
  // Advisor State
  chatHistory = signal<{ role: string; parts: { text: string }[] }[]>([]);
  chatMessages = signal<ChatMessage[]>([{ sender: 'bot', text: 'Hello! I am CI, your AI Security Advisor. How can I help you protect your digital life today?' }]);
  isChatLoading = signal(false);

  // Phishing State
  phishingSimulation = signal<{ email: string; analysis: string } | null>(null);
  isPhishingLoading = signal(false);

  // Image Analysis State
  selectedFile = signal<File | null>(null);
  selectedFileName = signal<string>('');
  imageBase64 = signal<string | null>(null);
  isImageLoading = signal(false);
  imageAnalysisResult = signal<string | null>(null);
  imageError = signal<string | null>(null);
  
  // Code Analysis State
  isCodeLoading = signal(false);
  codeAnalysisResult = signal<string | null>(null);

  // Policy Analysis State
  isPolicyLoading = signal(false);
  policyAnalysisResult = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.chatMessages() && this.chatContainer) {
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.chatContainer?.nativeElement) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 0);
  }

  openModal(modal: ModalType): void {
    this.activeModal.set(modal);
  }

  closeModal(): void {
    this.activeModal.set(null);
  }

  // --- Advisor Logic ---
  sendChatMessage(): void {
    const message = this.chatInput.nativeElement.value.trim();
    if (!message || this.isChatLoading()) return;

    this.chatMessages.update(m => [...m, { sender: 'user', text: message }]);
    this.chatHistory.update(h => [...h, { role: 'user', parts: [{ text: message }] }]);
    this.isChatLoading.set(true);
    this.chatInput.nativeElement.value = '';

    this.geminiService.getChatResponse(message, this.chatHistory()).pipe(
      finalize(() => this.isChatLoading.set(false))
    ).subscribe({
      next: (response) => {
        this.chatMessages.update(m => [...m, { sender: 'bot', text: response }]);
        this.chatHistory.update(h => [...h, { role: 'model', parts: [{ text: response }] }]);
      },
      error: (err) => {
        console.error(err);
        this.chatMessages.update(m => [...m, { sender: 'bot', text: 'Sorry, I encountered an error. Please try again.' }]);
      }
    });
  }

  // --- Phishing Logic ---
  generatePhishing(topic: string): void {
    this.isPhishingLoading.set(true);
    this.phishingSimulation.set(null);
    this.geminiService.generatePhishingSimulation(topic).pipe(
      finalize(() => this.isPhishingLoading.set(false))
    ).subscribe(response => {
      const [email, analysis] = response.split('||ANALYSIS||');
      this.phishingSimulation.set({ email: email.trim(), analysis: analysis ? analysis.trim() : 'No analysis provided.' });
    });
  }

  // --- Image Logic ---
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.selectedFile.set(file);
    this.selectedFileName.set(file.name);
    this.imageAnalysisResult.set(null);
    this.imageError.set(null);

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.imageBase64.set(e.target.result.split(',')[1]);
      this.analyzeImage(); // Auto-analyze after file is read
    }
    reader.readAsDataURL(file);
  }

  analyzeImage(): void {
    const file = this.selectedFile();
    const b64 = this.imageBase64();
    if (!file || !b64) return;

    this.isImageLoading.set(true);
    this.imageError.set(null);
    this.imageAnalysisResult.set(null);

    this.geminiService.analyzeImage(b64, file.type).pipe(
      finalize(() => this.isImageLoading.set(false))
    ).subscribe({
      next: (result) => this.imageAnalysisResult.set(result),
      error: (err) => {
        console.error(err);
        this.imageError.set("Failed to analyze the image. Please try again.");
      }
    });
  }

  // --- Code Logic ---
  analyzeCode(): void {
    const code = this.codeInput.nativeElement.value.trim();
    if (!code || this.isCodeLoading()) return;

    this.isCodeLoading.set(true);
    this.codeAnalysisResult.set(null);

    this.geminiService.analyzeCode(code).pipe(
      finalize(() => this.isCodeLoading.set(false))
    ).subscribe({
      next: (result) => this.codeAnalysisResult.set(result),
      error: (err) => {
        console.error(err);
        this.codeAnalysisResult.set("Error analyzing code. Please try again.");
      }
    });
  }

  // --- Policy Logic ---
  analyzePolicy(): void {
    const policyText = this.policyInput.nativeElement.value.trim();
    if (!policyText || this.isPolicyLoading()) return;

    this.isPolicyLoading.set(true);
    this.policyAnalysisResult.set(null);
    this.geminiService.analyzePolicy(policyText).pipe(
      finalize(() => this.isPolicyLoading.set(false))
    ).subscribe({
      next: (result) => this.policyAnalysisResult.set(result),
      error: (err) => {
        console.error(err);
        this.policyAnalysisResult.set("Error analyzing policy. Please try again.");
      }
    });
  }
}
