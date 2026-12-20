import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { User } from './models';

export interface AuthResponse {
  token: string;
  user: User;
}

const API = 'http://localhost:8080/api/auth';
const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  currentUser = signal<User | null>(this.readUser());

  get token(): string | null {
    return this.isBrowser ? sessionStorage.getItem(TOKEN_KEY) : null;
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/login`, { email, password }).pipe(
      tap(r => this.save(r)),
      catchError(e => this.fail(e))
    );
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/register`, { fullName, email, password }).pipe(
      tap(r => this.save(r)),
      catchError(e => this.fail(e))
    );
  }

  logout() {
    if (this.isBrowser) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      // nettoyage de l'ancienne session persistante
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this.currentUser.set(null);
  }

  private fail(err: HttpErrorResponse) {
    const message =
      err.status === 0
        ? 'Serveur injoignable. Le backend est-il démarré ?'
        : err.error?.message ?? 'Une erreur est survenue.';
    return throwError(() => new Error(message));
  }

  private save(r: AuthResponse) {
    if (this.isBrowser) {
      sessionStorage.setItem(TOKEN_KEY, r.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(r.user));
    }
    this.currentUser.set(r.user);
  }

  private readUser(): User | null {
    if (!this.isBrowser) return null;
    try {
      const raw = sessionStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}