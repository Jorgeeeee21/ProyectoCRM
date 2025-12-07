import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ContactoService } from '../../core/services/contacto.service';
import { IncidenciaService } from '../../core/services/incidencia.service';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificationService } from '../../core/services/notification.service';
import { Contacto } from '../../core/models/contacto.model';
import { Incidencia, EstadoIncidencia, PrioridadIncidencia } from '../../core/models/incidencia.model';
import { Cliente } from '../../core/models/cliente.model';
import { TableComponent, TableColumn } from '../../shared/components/table/table.component';

@Component({
  selector: 'app-contacto-list',
  standalone: true,
  imports: [CommonModule, TableComponent],
  template: `
    <div class="page-shell">
      <header class="page-hero">
        <div>
          <p class="eyebrow">Atención al cliente</p>
          <h1>📞 Gestión de Contactos e Incidencias</h1>
        </div>
        <div class="hero-actions">
          <button type="button" (click)="mostrarFormularioContacto()">+ Nuevo Contacto</button>
          <button type="button" class="danger" (click)="mostrarFormularioIncidencia()">+ Nueva Incidencia</button>
        </div>
      </header>

      <div class="tabs-card">
        <button
          type="button"
          (click)="tabActivo.set('contactos')"
          [class.active]="tabActivo() === 'contactos'">
          Contactos ({{ contactos().length }})
        </button>
        <button
          type="button"
          (click)="tabActivo.set('incidencias')"
          [class.active]="tabActivo() === 'incidencias'">
          Incidencias ({{ incidencias().length }})
        </button>
      </div>

      <div class="filter-grid">
        <input
          type="text"
          [placeholder]="tabActivo() === 'contactos' ? 'Buscar contacto…' : 'Buscar incidencia…'"
          (input)="filtrar($event)"
        >
        @if (tabActivo() === 'incidencias') {
          <select (change)="filtrarPorEstado($event)">
            <option value="">Todos los estados</option>
            <option value="ABIERTA">Abierta</option>
            <option value="EN_PROCESO">En Proceso</option>
            <option value="RESUELTA">Resuelta</option>
            <option value="CERRADA">Cerrada</option>
          </select>
          <select (change)="filtrarPorPrioridad($event)">
            <option value="">Todas las prioridades</option>
            <option value="BAJA">Baja</option>
            <option value="MEDIA">Media</option>
            <option value="ALTA">Alta</option>
            <option value="URGENTE">Urgente</option>
          </select>
        }
      </div>

      <!-- Mensaje de error -->
      @if (error()) {
        <div class="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          {{ error() }}
        </div>
      }

      <!-- Tabla de Contactos -->
      @if (tabActivo() === 'contactos') {
        <section class="table-card">
          <app-table
            [data]="contactosFiltrados()"
            [columns]="contactoColumns"
            [loading]="loading()"
            [emptyMessage]="'No se encontraron contactos.'"
            (edit)="editarContacto($event)"
            (delete)="eliminarContacto($event)">
          </app-table>
        </section>
      }

      <!-- Tabla de Incidencias -->
      @if (tabActivo() === 'incidencias') {
        <section class="table-card">
          <app-table
            [data]="incidenciasFiltradas()"
            [columns]="incidenciaColumns"
            [loading]="loading()"
            [emptyMessage]="'No se encontraron incidencias.'"
            (edit)="editarIncidencia($event)"
            (delete)="eliminarIncidencia($event)">
          </app-table>
        </section>
      }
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
      gap: 1.5rem;
    }

    .page-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      padding: 2rem;
      border-radius: var(--radius);
      background: linear-gradient(135deg, rgba(236,72,153,0.2), rgba(99,102,241,0.18));
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 30px 60px rgba(5, 9, 20, 0.5);
    }

    .hero-actions {
      display: flex;
      gap: 0.8rem;
      flex-wrap: wrap;
    }

    .page-hero button {
      border: none;
      border-radius: 999px;
      padding: 0.85rem 1.5rem;
      font-weight: 600;
      color: white;
      background: linear-gradient(120deg, #0ea5e9, #6366f1);
      box-shadow: 0 15px 30px rgba(14, 165, 233, 0.35);
      cursor: pointer;
      transition: transform var(--transition);
    }

    .page-hero button.danger {
      background: linear-gradient(120deg, #f43f5e, #e11d48);
      box-shadow: 0 15px 30px rgba(244, 63, 94, 0.35);
    }

    .page-hero button:hover {
      transform: translateY(-2px);
    }

    .tabs-card {
      display: flex;
      gap: 0.5rem;
      padding: 0.5rem;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 15px 35px rgba(2, 6, 23, 0.5);
      width: fit-content;
    }

    .tabs-card button {
      border: none;
      border-radius: 999px;
      padding: 0.65rem 1.3rem;
      font-weight: 600;
      font-size: 0.95rem;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
      transition: color var(--transition), background var(--transition);
    }

    .tabs-card button.active {
      background: rgba(99, 102, 241, 0.3);
      color: white;
      box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.4);
    }

    .filter-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
      padding: 1.25rem;
      border-radius: var(--radius);
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(255,255,255,0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
    }

    .filter-grid input,
    .filter-grid select {
      border-radius: 0.9rem;
      border: 1px solid rgba(255,255,255,0.08);
      background: rgba(15, 23, 42, 0.65);
      color: var(--text);
      padding: 0.85rem 1rem;
    }

    .table-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
      padding: 1.75rem;
    }
  `]
})
export class ContactoListComponent implements OnInit {
  private contactoService = inject(ContactoService);
  private incidenciaService = inject(IncidenciaService);
  private clienteService = inject(ClienteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  contactos = signal<Contacto[]>([]);
  incidencias = signal<Incidencia[]>([]);
  clientes = signal<Cliente[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  tabActivo = signal<'contactos' | 'incidencias'>('contactos');
  filtroTexto = signal('');
  filtroEstado = signal<string>('');
  filtroPrioridad = signal<string>('');

  contactoColumns: TableColumn<Contacto>[] = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'apellidos', label: 'Apellidos' },
    { key: 'cargo', label: 'Cargo' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { 
      key: 'cliente.nombre', 
      label: 'Cliente',
      format: (value, row) => row.cliente?.nombre || '—'
    },
    { 
      key: 'activo', 
      label: 'Estado', 
      align: 'center',
      format: (value) => value ? 'Activo' : 'Inactivo' 
    }
  ];

  incidenciaColumns: TableColumn<Incidencia>[] = [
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
      key: 'contacto.nombre', 
      label: 'Contacto',
      format: (value, row) => row.contacto ? `${row.contacto.nombre} ${row.contacto.apellidos || ''}`.trim() : '—'
    },
    { 
      key: 'fechaCreacion', 
      label: 'Fecha Creación',
      format: (value) => value ? new Date(value as string).toLocaleDateString('es-ES') : '—'
    }
  ];

  contactosFiltrados = computed(() => {
    const texto = this.filtroTexto().toLowerCase();
    const lista = this.contactos();
    
    if (!texto) return lista;
    
    return lista.filter(c =>
      c.nombre.toLowerCase().includes(texto) ||
      (c.apellidos && c.apellidos.toLowerCase().includes(texto)) ||
      (c.email && c.email.toLowerCase().includes(texto)) ||
      (c.cliente?.nombre && c.cliente.nombre.toLowerCase().includes(texto))
    );
  });

  incidenciasFiltradas = computed(() => {
    const texto = this.filtroTexto().toLowerCase();
    const estado = this.filtroEstado();
    const prioridad = this.filtroPrioridad();
    let lista = this.incidencias();
    
    if (texto) {
      lista = lista.filter(i =>
        i.titulo.toLowerCase().includes(texto) ||
        (i.descripcion && i.descripcion.toLowerCase().includes(texto)) ||
        (i.cliente?.nombre && i.cliente.nombre.toLowerCase().includes(texto))
      );
    }
    
    if (estado) {
      lista = lista.filter(i => i.estado === estado);
    }
    
    if (prioridad) {
      lista = lista.filter(i => i.prioridad === prioridad);
    }
    
    return lista;
  });

  ngOnInit(): void {
    this.loadContactos();
    this.loadIncidencias();
    this.loadClientes();
  }

  loadContactos(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.contactoService.getContactos().subscribe({
      next: (data) => {
        this.contactos.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar contactos:', err);
        this.error.set('No se pudieron cargar los contactos.');
        this.contactos.set([]);
        this.loading.set(false);
      }
    });
  }

  loadIncidencias(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.incidenciaService.getIncidencias().subscribe({
      next: (data) => {
        this.incidencias.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar incidencias:', err);
        this.error.set('No se pudieron cargar las incidencias.');
        this.incidencias.set([]);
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

  mostrarFormularioContacto(): void {
    this.router.navigate(['/contactos/nuevo']);
  }

  mostrarFormularioIncidencia(): void {
    this.router.navigate(['/incidencias/nuevo']);
  }

  editarContacto(contacto: Contacto): void {
    this.router.navigate(['/contactos/editar', contacto.id]);
  }

  eliminarContacto(contacto: Contacto): void {
    if (confirm(`¿Estás seguro de que quieres eliminar a ${contacto.nombre}?`)) {
      this.contactoService.deleteContacto(contacto.id!).subscribe({
        next: () => {
          this.notificationService.success(`Contacto "${contacto.nombre}" eliminado correctamente`);
          this.loadContactos();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          this.notificationService.error('Error al eliminar el contacto. Por favor, intenta de nuevo.');
        }
      });
    }
  }

  editarIncidencia(incidencia: Incidencia): void {
    this.router.navigate(['/incidencias/editar', incidencia.id]);
  }

  eliminarIncidencia(incidencia: Incidencia): void {
    if (confirm(`¿Estás seguro de que quieres eliminar la incidencia "${incidencia.titulo}"?`)) {
      this.incidenciaService.deleteIncidencia(incidencia.id!).subscribe({
        next: () => {
          this.notificationService.success(`Incidencia "${incidencia.titulo}" eliminada correctamente`);
          this.loadIncidencias();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          this.notificationService.error('Error al eliminar la incidencia. Por favor, intenta de nuevo.');
        }
      });
    }
  }

  formatEstado(estado: string): string {
    const estados: { [key: string]: string } = {
      'ABIERTA': '🔴 Abierta',
      'EN_PROCESO': '🟡 En Proceso',
      'RESUELTA': '🟢 Resuelta',
      'CERRADA': '⚫ Cerrada'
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
