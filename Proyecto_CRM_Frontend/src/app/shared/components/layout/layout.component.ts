import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationToastComponent } from '../notification-toast/notification-toast.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, NotificationToastComponent],
  template: `
    <div class="layout-container min-h-screen bg-transparent">
      <nav class="crm-nav">
        <div class="nav-left">
          <div class="logo">
            <span>CRM</span>
          </div>
          <ul>
            <li>
              <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            </li>
            <li>
              <a routerLink="/clientes" routerLinkActive="active">Clientes</a>
            </li>
            <li>
              <a routerLink="/contactos-incidencias" routerLinkActive="active">Contactos</a>
            </li>
            <li>
              <a routerLink="/tareas" routerLinkActive="active">Tareas</a>
            </li>
          </ul>
        </div>
        <div class="nav-right">
          <a [routerLink]="['/profile']" class="nav-user">
            {{ currentUser()?.username || 'Usuario' }}
          </a>
          <button type="button" (click)="logout()">Cerrar Sesión</button>
        </div>
      </nav>

      <!-- Contenido -->
      <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <router-outlet />
      </main>

      <!-- Notificaciones Toast -->
      <app-notification-toast />
    </div>
  `,
  styles: [`
    .crm-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      padding: 1rem 2rem;
      margin: 1.5rem auto;
      max-width: 1100px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: 0 20px 60px rgba(2, 6, 23, 0.5);
      color: var(--text);
      backdrop-filter: blur(18px);
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .logo {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      font-weight: 700;
      letterSpacing: 0.08em;
      box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4);
    }

    ul {
      display: flex;
      gap: 0.75rem;
      padding: 0;
      margin: 0;
      list-style: none;
    }

    ul a {
      display: inline-flex;
      align-items: center;
      padding: 0.65rem 1.2rem;
      border-radius: 999px;
      font-size: 0.95rem;
      color: var(--muted);
      transition: background var(--transition), color var(--transition), transform var(--transition);
    }

    ul a:hover {
      color: var(--text);
      background: rgba(255, 255, 255, 0.08);
      transform: translateY(-1px);
    }

    a.active {
      background: rgba(99, 102, 241, 0.2);
      color: white;
      border: 1px solid rgba(99, 102, 241, 0.4);
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }

    .nav-user {
      font-weight: 500;
      color: var(--text);
    }

    .nav-right button {
      border: none;
      border-radius: 999px;
      padding: 0.6rem 1.4rem;
      font-weight: 600;
      color: white;
      background: linear-gradient(120deg, #f43f5e, #e11d48);
      cursor: pointer;
      transition: transform var(--transition), opacity var(--transition);
      box-shadow: 0 10px 28px rgba(244, 63, 94, 0.35);
    }

    .nav-right button:hover {
      transform: translateY(-2px);
      opacity: 0.95;
    }

    @media (max-width: 900px) {
      .crm-nav {
        flex-direction: column;
        align-items: flex-start;
        border-radius: 1.5rem;
      }

      .nav-left {
        flex-direction: column;
        align-items: flex-start;
      }

      ul {
        flex-wrap: wrap;
      }
    }
  `]
})
export class LayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;

  logout(): void {
    this.authService.logout();
  }
}

