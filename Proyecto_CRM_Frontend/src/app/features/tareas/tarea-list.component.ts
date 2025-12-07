import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TareaService } from '../../core/services/tarea.service';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificationService } from '../../core/services/notification.service';
import { Tarea, EstadoTarea, PrioridadTarea } from '../../core/models/tarea.model';
import { Cliente } from '../../core/models/cliente.model';
import { TableComponent, TableColumn } from '../../shared/components/table/table.component';

@Component({
  selector: 'app-tarea-list',
  standalone: true,
  imports: [CommonModule, TableComponent],
  template: `
    <div class="page-shell">
      <header class="page-hero">
        <div>
          <p class="eyebrow">Seguimiento operativo</p>
          <h1>✅ Gestión de Tareas Comerciales</h1>
        </div>
        <button type="button" (click)="navegarAFormulario()">+ Nueva Tarea</button>
      </header>

      <!-- Filtros -->
      <div class="filter-grid">
        <input
          type="text"
          placeholder="Buscar por título o descripción..."
          (input)="filtrar($event)"
        >
        <select (change)="filtrarPorEstado($event)">
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="EN_PROCESO">En Proceso</option>
          <option value="COMPLETADA">Completada</option>
          <option value="CANCELADA">Cancelada</option>
        </select>
        <select (change)="filtrarPorPrioridad($event)">
          <option value="">Todas las prioridades</option>
          <option value="BAJA">Baja</option>
          <option value="MEDIA">Media</option>
          <option value="ALTA">Alta</option>
          <option value="URGENTE">Urgente</option>
        </select>
        <button type="button" (click)="mostrarVencidas.set(!mostrarVencidas())">
          {{ mostrarVencidas() ? '✓ Mostrando vencidas' : 'Mostrar vencidas' }}
        </button>
      </div>

      <!-- Mensaje de error -->
      @if (error()) {
        <div class="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          {{ error() }}
        </div>
      }

      <!-- Estadísticas rápidas -->
      <div class="stats-grid">
        <article class="stat-card border-blue">
          <p>Total Tareas</p>
          <h3>{{ tareas().length }}</h3>
        </article>
        <article class="stat-card border-amber">
          <p>Pendientes</p>
          <h3>{{ getTareasPorEstado('PENDIENTE') }}</h3>
        </article>
        <article class="stat-card border-emerald">
          <p>Completadas</p>
          <h3>{{ getTareasPorEstado('COMPLETADA') }}</h3>
        </article>
        <article class="stat-card border-rose">
          <p>Vencidas</p>
          <h3>{{ getTareasVencidas().length }}</h3>
        </article>
      </div>

      <!-- Tabla de Tareas -->
      <section class="table-card">
        <app-table
          [data]="tareasFiltradas()"
          [columns]="tareaColumns"
          [loading]="loading()"
          [emptyMessage]="'No se encontraron tareas.'"
          (edit)="editarTarea($event)"
          (delete)="eliminarTarea($event)">
        </app-table>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      color: var(--text);
    }

    .page-shell {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .page-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 2rem;
      border-radius: var(--radius);
      background: linear-gradient(135deg, rgba(16,185,129,0.18), rgba(14,165,233,0.15));
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 30px 60px rgba(5, 9, 20, 0.5);
      flex-wrap: wrap;
    }

    .page-hero h1 {
      margin: 0;
      color: var(--text);
      font-size: 2.1rem;
    }

    .page-hero button {
      border: none;
      border-radius: 999px;
      padding: 0.9rem 1.6rem;
      font-weight: 600;
      color: white;
      background: linear-gradient(120deg, #0ea5e9, #6366f1);
      cursor: pointer;
      box-shadow: 0 20px 40px rgba(14, 165, 233, 0.35);
      transition: transform var(--transition), opacity var(--transition);
    }

    .page-hero button:hover {
      transform: translateY(-2px);
      opacity: .95;
    }

    .filter-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      padding: 1.25rem;
      border-radius: var(--radius);
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
    }

    .filter-grid input,
    .filter-grid select,
    .filter-grid button {
      border-radius: 0.9rem;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(15, 23, 42, 0.65);
      color: var(--text);
      padding: 0.85rem 1rem;
      font-size: 0.95rem;
    }

    .filter-grid button {
      cursor: pointer;
      border: none;
      background: linear-gradient(120deg, rgba(244, 63, 94, 0.9), rgba(244, 114, 182, 0.9));
      color: white;
      font-weight: 600;
      box-shadow: 0 15px 30px rgba(244, 63, 94, 0.35);
      transition: transform var(--transition);
    }

    .filter-grid button:hover {
      transform: translateY(-2px);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      padding: 1.5rem;
      border-radius: var(--radius);
      background: rgba(15, 23, 42, 0.88);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
    }

    .stat-card p {
      margin: 0 0 .4rem;
      color: var(--muted);
    }

    .stat-card h3 {
      margin: 0;
      font-size: 2rem;
      color: var(--text);
    }

    .border-blue { border-left: 4px solid #3b82f6; }
    .border-amber { border-left: 4px solid #f59e0b; }
    .border-emerald { border-left: 4px solid #10b981; }
    .border-rose { border-left: 4px solid #f43f5e; }

    .table-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
      padding: 1.5rem;
    }
  `]
})
export class TareaListComponent implements OnInit {
  private tareaService = inject(TareaService);
  private clienteService = inject(ClienteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  tareas = signal<Tarea[]>([]);
  clientes = signal<Cliente[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  filtroTexto = signal('');
  filtroEstado = signal<string>('');
  filtroPrioridad = signal<string>('');
  mostrarVencidas = signal(false);

  tareaColumns: TableColumn<Tarea>[] = [
    { key: 'titulo', label: 'Título' },
    { 
      key: 'descripcion', 
      label: 'Descripción',
      format: (value) => value ? (value as string).substring(0, 50) + '...' : '—'
    },
    { 
      key: 'estado', 
      label: 'Estado',
      format: (value) => this.formatEstado(value as string)
    },
    { 
      key: 'prioridad', 
      label: 'Prioridad',
      align: 'center',
      format: (value) => this.formatPrioridad(value as string)
    },
    { 
      key: 'cliente.nombre', 
      label: 'Cliente',
      format: (value, row) => row.cliente?.nombre || '—'
    },
    { 
      key: 'fechaVencimiento', 
      label: 'Fecha Vencimiento',
      format: (value) => {
        if (!value) return '—';
        const fecha = new Date(value as string);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        fecha.setHours(0, 0, 0, 0);
        const diff = fecha.getTime() - hoy.getTime();
        const dias = Math.ceil(diff / (1000 * 60 * 60 * 24));
        
        if (dias < 0) return `🔴 ${fecha.toLocaleDateString('es-ES')} (Vencida)`;
        if (dias === 0) return `🟡 ${fecha.toLocaleDateString('es-ES')} (Hoy)`;
        if (dias <= 3) return `🟠 ${fecha.toLocaleDateString('es-ES')} (${dias}d)`;
        return fecha.toLocaleDateString('es-ES');
      }
    },
    { 
      key: 'fechaCompletada', 
      label: 'Completada',
      format: (value) => value ? new Date(value as string).toLocaleDateString('es-ES') : '—'
    }
  ];

  tareasFiltradas = computed(() => {
    const texto = this.filtroTexto().toLowerCase();
    const estado = this.filtroEstado();
    const prioridad = this.filtroPrioridad();
    const vencidas = this.mostrarVencidas();
    let lista = this.tareas();
    
    if (texto) {
      lista = lista.filter(t =>
        t.titulo.toLowerCase().includes(texto) ||
        (t.descripcion && t.descripcion.toLowerCase().includes(texto)) ||
        (t.cliente?.nombre && t.cliente.nombre.toLowerCase().includes(texto))
      );
    }
    
    if (estado) {
      lista = lista.filter(t => t.estado === estado);
    }
    
    if (prioridad) {
      lista = lista.filter(t => t.prioridad === prioridad);
    }
    
    if (vencidas) {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      lista = lista.filter(t => {
        if (!t.fechaVencimiento) return false;
        const fecha = new Date(t.fechaVencimiento);
        fecha.setHours(0, 0, 0, 0);
        return fecha < hoy && t.estado !== 'COMPLETADA';
      });
    }
    
    return lista;
  });

  ngOnInit(): void {
    this.loadTareas();
    this.loadClientes();
  }

  loadTareas(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.tareaService.getTareas().subscribe({
      next: (data) => {
        this.tareas.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar tareas:', err);
        this.error.set('No se pudieron cargar las tareas.');
        this.tareas.set([]);
        this.loading.set(false);
      }
    });
  }

  loadClientes(): void {
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes.set(data ?? []);
      },
      error: (err) => {
        console.error('Error al cargar clientes:', err);
      }
    });
  }

  filtrar(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.filtroTexto.set(input.value);
  }

  filtrarPorEstado(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.filtroEstado.set(select.value);
  }

  filtrarPorPrioridad(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.filtroPrioridad.set(select.value);
  }

  navegarAFormulario(): void {
    this.router.navigate(['/tareas/nuevo']);
  }

  editarTarea(tarea: Tarea): void {
    this.router.navigate(['/tareas/editar', tarea.id]);
  }

  eliminarTarea(tarea: Tarea): void {
    if (confirm(`¿Estás seguro de que quieres eliminar la tarea "${tarea.titulo}"?`)) {
      this.tareaService.deleteTarea(tarea.id!).subscribe({
        next: () => {
          this.notificationService.success(`Tarea "${tarea.titulo}" eliminada correctamente`);
          this.loadTareas();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          this.notificationService.error('Error al eliminar la tarea. Por favor, intenta de nuevo.');
        }
      });
    }
  }

  getTareasPorEstado(estado: string): number {
    return this.tareas().filter(t => t.estado === estado).length;
  }

  getTareasVencidas(): Tarea[] {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return this.tareas().filter(t => {
      if (!t.fechaVencimiento || t.estado === 'COMPLETADA') return false;
      const fecha = new Date(t.fechaVencimiento);
      fecha.setHours(0, 0, 0, 0);
      return fecha < hoy;
    });
  }

  formatEstado(estado: string): string {
    const estados: { [key: string]: string } = {
      'PENDIENTE': '⏳ Pendiente',
      'EN_PROCESO': '🔄 En Proceso',
      'COMPLETADA': '✅ Completada',
      'CANCELADA': '❌ Cancelada'
    };
    return estados[estado] || estado;
  }

  formatPrioridad(prioridad: string): string {
    const prioridades: { [key: string]: string } = {
      'BAJA': '🟢 Baja',
      'MEDIA': '🟡 Media',
      'ALTA': '🟠 Alta',
      'URGENTE': '🔴 Urgente'
    };
    return prioridades[prioridad] || prioridad;
  }
}
