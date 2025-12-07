import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-shell">
      <div class="login-card">
        <div class="login-header">
          <div class="icon-circle">🔐</div>
          <div>
            <p class="eyebrow">Acceso seguro</p>
            <h1>CRM Login</h1>
            <p class="subtitle">Inicia sesión para acceder al sistema</p>
          </div>
        </div>

        <!-- Error Message -->
          @if (error()) {
          <div class="alert">
            <p>{{ error() }}</p>
            </div>
          }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <label>
            <span>Usuario</span>
            <div class="input-wrapper" [class.error]="loginForm.get('username')?.invalid && loginForm.get('username')?.touched">
              <input
                id="username"
                type="text"
                formControlName="username"
                placeholder="Ingresa tu usuario"
              >
            </div>
            @if (loginForm.get('username')?.invalid && loginForm.get('username')?.touched) {
              <small>El usuario es requerido</small>
            }
          </label>

          <label>
            <span>Contraseña</span>
            <div class="input-wrapper" [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
              <input
                id="password"
                type="password"
                formControlName="password"
                placeholder="Ingresa tu contraseña"
              >
            </div>
            @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
              <small>La contraseña es requerida</small>
            }
          </label>

          <button type="submit" [disabled]="loginForm.invalid || loading()">
            @if (loading()) {
              <span class="spinner"></span>
              Iniciando sesión...
            } @else {
              Iniciar sesión
            }
          </button>
        </form>

      </div>
    </div>
  `,
  styles: [`
    .login-shell {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      background: radial-gradient(circle at top, rgba(99,102,241,0.7), rgba(15,23,42,0.95));
      font-family: 'Inter', sans-serif;
      color: var(--text);
    }

    .login-card {
      width: min(440px, 100%);
      background: rgba(15, 23, 42, 0.92);
      border-radius: 1.5rem;
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 40px 80px rgba(2,6,23,0.6);
      padding: 2.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .login-header {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .icon-circle {
      width: 60px;
      height: 60px;
      border-radius: 1rem;
      display: grid;
      place-items: center;
      font-size: 1.8rem;
      background: linear-gradient(135deg, #f59e0b, #ef4444);
      box-shadow: 0 15px 30px rgba(244, 114, 182, 0.35);
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.3em;
      font-size: 0.7rem;
      color: var(--muted);
      margin-bottom: 0.3rem;
    }

    .login-header h1 {
      margin: 0;
      font-size: 2rem;
      color: var(--text);
    }

    .subtitle {
      margin: 0;
      color: rgba(226,232,240,0.8);
    }

    .alert {
      border-radius: 1rem;
      padding: 0.9rem 1.1rem;
      background: rgba(248, 113, 113, 0.12);
      border: 1px solid rgba(248, 113, 113, 0.45);
      color: #fecdd3;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    label span {
      display: block;
      margin-bottom: 0.4rem;
      font-size: 0.9rem;
      color: var(--muted);
    }

    .input-wrapper {
      border-radius: 1rem;
      border: 1px solid rgba(255,255,255,0.08);
      background: rgba(15,23,42,0.75);
      padding: 0.35rem 0.75rem;
      display: flex;
    }

    .input-wrapper input {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--text);
      font-size: 1rem;
      padding: 0.5rem 0;
      outline: none;
    }

    .input-wrapper.error {
      border-color: rgba(248, 113, 113, 0.6);
    }

    small {
      color: #fda4af;
      font-size: 0.8rem;
    }

    button[type="submit"] {
      margin-top: 0.5rem;
      border: none;
      border-radius: 999px;
      padding: 0.9rem;
      font-size: 1rem;
      font-weight: 600;
      color: white;
      background: linear-gradient(120deg, #6366f1, #8b5cf6);
      box-shadow: 0 20px 40px rgba(99, 102, 241, 0.35);
      cursor: pointer;
      transition: transform var(--transition), opacity var(--transition);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
    }

    button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }

    button:not([disabled]):hover {
      transform: translateY(-2px);
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: white;
      border-radius: 999px;
      animation: spin 1s linear infinite;
    }

    .login-footer {
      border-top: 1px solid rgba(255,255,255,0.08);
      padding-top: 1rem;
      text-align: center;
      color: rgba(226,232,240,0.75);
      font-size: 0.85rem;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup;
  loading = signal(false);
  error = signal<string | null>(null);

  constructor() {
    // Si ya está logueado, redirigir al dashboard
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }

    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const { username, password } = this.loginForm.value;

    this.authService.login(username, password).subscribe({
      next: () => {
        this.loading.set(false);
        // La navegación se hace automáticamente en el servicio
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 401) {
          this.error.set('Usuario o contraseña incorrectos');
        } else if (err.status === 0) {
          this.error.set('No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.');
        } else {
          this.error.set('Error al iniciar sesión. Por favor, intenta de nuevo.');
        }
      }
    });
  }
}
