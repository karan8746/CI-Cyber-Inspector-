import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { User, AuthCredentials, UserCredentials, JwtPayload } from '../models/gemini.model';
import { Observable, of, throwError, timer } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

// Helper to decode a JWT. In a real app, you might use a library like jwt-decode.
const decodeToken = (token: string): JwtPayload | null => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    return JSON.parse(atob(payload));
  } catch (e) {
    console.error('Failed to decode token', e);
    return null;
  }
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = '/api'; // Using proxy, or replace with full backend URL e.g., http://localhost:3000/api
  
  currentUser = signal<User | null>(null);

  constructor() {
    // On service initialization, try to load the user from localStorage
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('jwt_token');
      if (token) {
        const decoded = decodeToken(token);
        if (decoded && decoded.exp * 1000 > Date.now()) {
          this.currentUser.set({ name: decoded.name, email: decoded.email });
        } else {
          localStorage.removeItem('jwt_token'); // Token expired
        }
      }
    }
  }

  register(credentials: AuthCredentials): Observable<User> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/auth/register`, credentials).pipe(
      tap(response => this.handleAuthentication(response.token)),
      map(() => this.currentUser()!),
      catchError(this.handleError)
    );
  }

  login(credentials: UserCredentials): Observable<User> {
    return this.http.post<{ token: string }>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => this.handleAuthentication(response.token)),
      map(() => this.currentUser()!),
      catchError(this.handleError)
    );
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('jwt_token');
    }
    this.currentUser.set(null);
  }

  getProfile(): Observable<User> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt_token') : null;
    if (!token) {
      return throwError(() => new Error('Not authenticated. Please log in.'));
    }

    const decoded = decodeToken(token);
    if (!decoded || decoded.exp * 1000 <= Date.now()) {
      this.logout(); // Clean up expired token
      return throwError(() => new Error('Session expired. Please log in again.'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<User>(`${this.apiUrl}/profile`, { headers }).pipe(
      catchError(this.handleError)
    );
  }

  private handleAuthentication(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('jwt_token', token);
    const decoded = decodeToken(token);
    if (decoded) {
      this.currentUser.set({ name: decoded.name, email: decoded.email });
    }
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    // Backend errors should come with a 'msg' or 'message' property
    const errorMessage = error.error?.msg || error.error?.message || 'A server error occurred. Please try again later.';
    return throwError(() => new Error(errorMessage));
  }
}
