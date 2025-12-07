import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, Usuario } from '../models/user.model';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private authUrl = 'http://localhost:8080/api/auth';
  
  private _currentUser = signal<Usuario | null>(this.loadUserFromStorage());
  private _authToken = signal<string | null>(this.loadTokenFromStorage());

  currentUser = this._currentUser.asReadonly();
  authToken = this._authToken.asReadonly();
  
  isLoggedIn = computed(() => !!this._authToken());
  
  isAdmin = computed(() => this._currentUser()?.roles?.includes('ADMIN') ?? false);
  isComercial = computed(() => this._currentUser()?.roles?.includes('COMERCIAL') ?? false);
  
  login(username: string, password: string): Observable<AuthResponse> {
    const payload = { username, password };
    
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, payload).pipe(
      tap({
        next: (response) => {
          this.saveAuthData(response);
          this.router.navigateByUrl('/dashboard');
        },
        error: (err) => {
          console.error('Login failed:', err);
          this.logout();
        }
      })
    );
  }

  logout(): void {
    const storage = this.getStorage();
    if (storage) {
      storage.removeItem('auth_token');
      storage.removeItem('current_user');
    }
    
    this._authToken.set(null);
    this._currentUser.set(null);
    
    this.router.navigateByUrl('/login');
  }
  
  private saveAuthData(response: AuthResponse): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }
    storage.setItem('auth_token', response.token);
    
    const usuario: Usuario = {
      id: response.id,
      username: response.username,
      email: response.email,
      roles: response.roles
    };
    
    storage.setItem('current_user', JSON.stringify(usuario));
    
    this._authToken.set(response.token);
    this._currentUser.set(usuario);
  }

  private loadTokenFromStorage(): string | null {
    const storage = this.getStorage();
    return storage ? storage.getItem('auth_token') : null;
  }
  
  private loadUserFromStorage(): Usuario | null {
    const storage = this.getStorage();
    const userJson = storage ? storage.getItem('current_user') : null;
    return userJson ? JSON.parse(userJson) : null;
  }

  private getStorage(): Storage | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  }
  
  getToken(): string | null {
    return this._authToken();
  }

  getCurrentUser(): Usuario | null {
    return this._currentUser();
  }
}
