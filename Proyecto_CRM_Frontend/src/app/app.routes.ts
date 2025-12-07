import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const appRoutes: Routes = [
  // Ruta principal que redirige al Dashboard (vista principal del CRM)
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  
  // Módulo de Autenticación (se cargará de forma perezosa)
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },

  // RUTAS PROTEGIDAS (CRM)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      // 1. DASHBOARD y ESTADÍSTICAS
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'CRM | Dashboard'
      },
      // 2. GESTIÓN DE CLIENTES (Módulo funcional 1)
      {
        path: 'clientes',
        loadComponent: () => import('./features/clientes/cliente-list.component').then(m => m.ClienteListComponent),
        title: 'CRM | Clientes'
      },
      {
        path: 'clientes/nuevo',
        loadComponent: () => import('./features/clientes/cliente-form.component').then(m => m.ClienteFormComponent),
        title: 'CRM | Nuevo Cliente'
      },
      {
        path: 'clientes/editar/:id',
        loadComponent: () => import('./features/clientes/cliente-form.component').then(m => m.ClienteFormComponent),
        title: 'CRM | Editar Cliente'
      },
      // 3. GESTIÓN DE TAREAS COMERCIALES (Módulo funcional 3)
      {
        path: 'tareas',
        loadComponent: () => import('./features/tareas/tarea-list.component').then(m => m.TareaListComponent),
        title: 'CRM | Tareas'
      },
      {
        path: 'tareas/nuevo',
        loadComponent: () => import('./features/tareas/tarea-form.component').then(m => m.TareaFormComponent),
        title: 'CRM | Nueva Tarea'
      },
      {
        path: 'tareas/editar/:id',
        loadComponent: () => import('./features/tareas/tarea-form.component').then(m => m.TareaFormComponent),
        title: 'CRM | Editar Tarea'
      },
      // 4. GESTIÓN DE CONTACTOS E INCIDENCIAS (Módulo funcional 2)
      {
        path: 'contactos-incidencias',
        loadComponent: () => import('./features/contactos/contacto-list.component').then(m => m.ContactoListComponent),
        title: 'CRM | Contactos'
      },
      {
        path: 'incidencias/nuevo',
        loadComponent: () => import('./features/contactos/incidencia-form.component').then(m => m.IncidenciaFormComponent),
        title: 'CRM | Nueva Incidencia'
      },
      {
        path: 'incidencias/editar/:id',
        loadComponent: () => import('./features/contactos/incidencia-form.component').then(m => m.IncidenciaFormComponent),
        title: 'CRM | Editar Incidencia'
      },
      {
        path: 'contactos/nuevo',
        loadComponent: () => import('./features/contactos/contacto-form.component').then(m => m.ContactoFormComponent),
        title: 'CRM | Nuevo Contacto'
      },
      {
        path: 'contactos/editar/:id',
        loadComponent: () => import('./features/contactos/contacto-form.component').then(m => m.ContactoFormComponent),
        title: 'CRM | Editar Contacto'
      },
      // 5. PERFIL DE USUARIO
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        title: 'CRM | Mi Perfil'
      },
    ]
  },

  // Cualquier otra ruta no encontrada
  { path: '**', redirectTo: 'dashboard' }
];