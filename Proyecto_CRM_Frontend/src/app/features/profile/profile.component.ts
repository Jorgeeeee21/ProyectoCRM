import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="profile-shell">
      <section class="profile-hero">
        <div class="avatar">
          <span>{{ currentUser()?.nombre?.charAt(0) || currentUser()?.username?.charAt(0) || 'U' }}</span>
        </div>
        <div>
          <p class="eyebrow">Usuario conectado</p>
          <h1>{{ currentUser()?.nombre || currentUser()?.username || 'Mi Perfil' }}</h1>
          <p class="subtitle">{{ currentUser()?.email || 'Sin email registrado' }}</p>
        </div>
        <div class="session-chip">
          <span class="dot"></span>
          Sesión activa y segura
        </div>
      </section>

      <div class="info-grid">
        <article class="info-card">
          <header>
            <p>Información Personal</p>
            <h2>Datos básicos</h2>
          </header>
          <div class="info-fields">
            <div>
              <label>Usuario</label>
              <p>{{ currentUser()?.username || '—' }}</p>
            </div>
            <div>
              <label>Email</label>
              <p>{{ currentUser()?.email || '—' }}</p>
            </div>
            <div>
              <label>Nombre</label>
              <p>{{ currentUser()?.nombre || '—' }}</p>
            </div>
            <div>
              <label>Apellidos</label>
              <p>{{ currentUser()?.apellidos || '—' }}</p>
            </div>
          </div>
        </article>

        <article class="info-card">
          <header>
            <p>Roles y accesos</p>
            <h2>Permisos asignados</h2>
          </header>
          <div class="roles">
            @for (role of currentUser()?.roles ?? []; track role) {
              <span class="role-tag" [class]="role.toLowerCase()">
                {{ role }}
              </span>
            }
            @if (!currentUser()?.roles?.length) {
              <p class="empty">Sin roles asignados</p>
            }
          </div>
        </article>
      </div>

      <footer class="profile-actions">
        <button type="button" class="ghost" (click)="volver()">Volver al dashboard</button>
        <button type="button" class="danger" (click)="cerrarSesion()">Cerrar sesión</button>
      </footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      color: var(--text);
    }

    .profile-shell {
      max-width: 960px;
      margin: 0 auto;
      padding: 2rem 1.5rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .profile-hero {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 2rem;
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(14, 165, 233, 0.2));
      box-shadow: 0 30px 60px rgba(2, 6, 23, 0.55);
      flex-wrap: wrap;
    }

    .avatar {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      background: rgba(15, 23, 42, 0.8);
      display: grid;
      place-items: center;
      font-size: 2rem;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-size: 0.75rem;
      color: var(--muted);
      margin-bottom: 0.25rem;
    }

    .profile-hero h1 {
      margin: 0;
      font-size: 2rem;
      color: var(--text);
    }

    .subtitle {
      margin: 0.15rem 0 0;
      color: rgba(226, 232, 240, 0.8);
    }

    .session-chip {
      margin-left: auto;
      padding: 0.65rem 1.4rem;
      border-radius: 999px;
      background: rgba(34, 197, 94, 0.12);
      border: 1px solid rgba(74, 222, 128, 0.4);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      color: #86efac;
    }

    .session-chip .dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: #22c55e;
      animation: pulse 1.4s infinite;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .info-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.07);
      padding: 1.75rem;
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
    }

    .info-card header p {
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-size: 0.7rem;
      color: var(--muted);
    }

    .info-card header h2 {
      margin: 0.2rem 0 1rem;
      color: var(--text);
      font-size: 1.2rem;
    }

    .info-fields {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 1rem;
    }

    .info-fields label {
      display: block;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      margin-bottom: 0.3rem;
    }

    .info-fields p {
      margin: 0;
      font-size: 1.1rem;
      color: var(--text);
    }

    .roles {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }

    .role-tag {
      padding: 0.55rem 1.1rem;
      border-radius: 999px;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(15, 23, 42, 0.7);
    }

    .role-tag.admin {
      border-color: rgba(147, 51, 234, 0.6);
      color: #c084fc;
    }

    .role-tag.comercial {
      border-color: rgba(14, 165, 233, 0.6);
      color: #7dd3fc;
    }

    .role-tag.gestor {
      border-color: rgba(34, 197, 94, 0.6);
      color: #86efac;
    }

    .empty {
      color: var(--muted);
    }

    .profile-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      flex-wrap: wrap;
      padding-top: 1rem;
    }

    .profile-actions button {
      border-radius: 999px;
      padding: 0.85rem 1.8rem;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: transform var(--transition);
    }

    .profile-actions button:hover {
      transform: translateY(-2px);
    }

    .profile-actions .ghost {
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: var(--text);
    }

    .profile-actions .danger {
      background: linear-gradient(120deg, #f43f5e, #e11d48);
      color: white;
      box-shadow: 0 15px 30px rgba(244, 63, 94, 0.35);
    }

    @keyframes pulse {
      0% { opacity: 0.5; }
      50% { opacity: 1; }
      100% { opacity: 0.5; }
    }
  `]
})
export class ProfileComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  getRoleClass(role: string): string {
    const roleClasses: { [key: string]: string } = {
      'ADMIN': 'bg-purple-100 text-purple-800 border border-purple-200',
      'COMERCIAL': 'bg-blue-100 text-blue-800 border border-blue-200',
      'GESTOR': 'bg-green-100 text-green-800 border border-green-200'
    };
    return roleClasses[role] || 'bg-gray-100 text-gray-800 border border-gray-200';
  }

  volver(): void {
    this.router.navigateByUrl('/dashboard');
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}

