import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  apiUrl = environment.apiUrl + '/auth';

  // Stored only in memory (not in localStorage)
  userName = signal('');

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  signup(data: { name: string; email: string; password: string }) {
    // Sanitize inputs
    const sanitizedData = {
      name: this.sanitizeInput(data.name),
      email: this.sanitizeInput(data.email),
      password: this.sanitizeInput(data.password)
    };
    return this.http.post(`${this.apiUrl}/signup`, sanitizedData, { withCredentials: true });
  }

  login(data: { email: string; password: string }) {
    // Sanitize inputs
    const sanitizedData = {
      email: this.sanitizeInput(data.email),
      password: this.sanitizeInput(data.password)
    };
    // Cookie with JWT will be set by backend; we don't store token on frontend
    return this.http.post(`${this.apiUrl}/login`, sanitizedData, { withCredentials: true });
  }

  private sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
      return '';
    }
    // Remove any potentially harmful characters
    return input.trim();
  }

  // Check if there is a valid session by calling protected endpoint
  checkAuth() {
    return this.http.get<any>(`${this.apiUrl}/welcome`, { withCredentials: true }).pipe(
      map((res: any) => {
        const name = this.extractUserName(res);
        if (name) {
          this.userName.set(name);
        }
        return true;
      })
    );
  }

  private extractUserName(response: any): string {
    if (!response) {
      return '';
    }
    return response.user?.name || response.name || '';
  }

  setUserName(name: string) {
    this.userName.set(name);
  }

  isAuthenticated(): boolean {
    return !!this.userName();
  }

  logout() {
    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        this.clearAuthState();
      },
      error: () => {
        // Even if backend call fails, clear local state
        this.clearAuthState();
      },
    });
  }

  private clearAuthState(): void {
    this.userName.set('');
    this.router.navigate(['/login']).catch(err => {
      console.error('Navigation error during logout:', err);
    });
  }
}
