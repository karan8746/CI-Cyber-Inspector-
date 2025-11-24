import { Injectable } from '@angular/core';
import { from, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TextAnalysisResponse } from '../models/gemini.model';
import { GoogleGenAI, Type } from '@google/genai';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private readonly apiKey = process.env.API_KEY;
  private ai: GoogleGenAI;

  constructor() {
    if (!this.apiKey) {
      console.error("API Key not configured. Please set the API_KEY environment variable.");
    }
    // Fix: Initialize the GoogleGenAI client using the API key from environment variables.
    this.ai = new GoogleGenAI({ apiKey: this.apiKey! });
  }

  private handleApiCall<T>(promise: Promise<T>): Observable<T> {
    if (!this.apiKey) {
      const errorMessage = "API Key not configured. Please set the API_KEY environment variable.";
      return throwError(() => new Error(errorMessage));
    }
    return from(promise).pipe(
      catchError(error => {
        console.error("API Error:", error);
        const message = (error as Error).message || 'An unknown API error occurred.';
        return throwError(() => new Error(message));
      })
    );
  }

  analyzeText(inputText: string): Observable<TextAnalysisResponse> {
    const systemPrompt = `You are a world-class cybersecurity analyst named "CI". Your task is to analyze user-submitted text for any signs of scams, phishing, or malicious intent. Provide your analysis in a structured JSON format. The risk levels are "Low", "Medium", or "High".`;
    const userQuery = `Analyze the following text: "${inputText}"`;

    const promise = this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userQuery,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            "risk_level": { "type": Type.STRING, "enum": ["Low", "Medium", "High"] },
            "confidence_score": { "type": Type.NUMBER },
            "flags": { "type": Type.ARRAY, "items": { "type": Type.STRING } },
            "recommendation": { "type": Type.STRING }
          },
          required: ["risk_level", "confidence_score", "flags", "recommendation"]
        }
      }
    }).then(response => JSON.parse(response.text));

    return this.handleApiCall(promise);
  }

  getExplanation(analysis: TextAnalysisResponse): Observable<string> {
    const { risk_level, flags } = analysis;
    const prompt = `Explain the following cybersecurity threat in simple terms for a non-technical user. Threat Level: "${risk_level}", Key Factors: "${flags.join(', ')}". Keep it concise and clear.`;
    return this.generateText(prompt);
  }

  getChatResponse(message: string, history: { role: string; parts: { text: string }[] }[]): Observable<string> {
    const systemPrompt = "You are CI, a friendly and expert cybersecurity advisor. Keep answers concise, practical, and easy to understand for non-technical users.";
    const promise = this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [...history, { role: 'user', parts: [{ text: message }] }],
      config: {
        systemInstruction: systemPrompt
      }
    }).then(response => response.text);

    return this.handleApiCall(promise);
  }

  generatePhishingSimulation(topic: string): Observable<string> {
    const prompt = `Generate a realistic but HARMLESS phishing email body for the topic: "${topic}". Do not use real malicious links, use placeholder like [Link Here] instead. After the email body, provide a brief analysis of the red flags. Separate the email and the analysis with '||ANALYSIS||'.`;
    return this.generateText(prompt);
  }

  analyzeImage(base64Image: string, mimeType: string): Observable<string> {
    const prompt = "Analyze this screenshot for cybersecurity threats. Is it a scam, a fake website, or a malicious message? Describe the potential risks concisely.";
    const promise = this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { text: prompt },
        { inlineData: { mimeType: mimeType, data: base64Image } }
      ]
    }).then(response => response.text);

    return this.handleApiCall(promise);
  }

  analyzeCode(code: string): Observable<string> {
    const prompt = `You are a security expert. Analyze this code snippet for any malicious intent, security risks, or suspicious behavior. Explain what the code does and highlight potential dangers in simple terms. Code:\n\`\`\`\n${code}\n\`\`\``;
    return this.generateText(prompt);
  }

  analyzePolicy(policyText: string): Observable<string> {
    const prompt = `Analyze this privacy policy or terms of service text. Summarize the top 3 most concerning "red flags" regarding data collection, user privacy, or hidden clauses that a typical user should be aware of. Format the output clearly. Text:\n\n"${policyText}"`;
    return this.generateText(prompt);
  }

  private generateText(prompt: string): Observable<string> {
    const promise = this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    }).then(response => response.text);
    return this.handleApiCall(promise);
  }
}
