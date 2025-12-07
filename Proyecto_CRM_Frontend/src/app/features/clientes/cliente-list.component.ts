import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
// RUTAS CORREGIDAS
import { ClienteService } from '../../core/services/cliente.service'; 
import { NotificationService } from '../../core/services/notification.service';
import { Cliente } from '../../core/models/cliente.model';

// Componentes compartidos
import { TableComponent, TableColumn } from '../../shared/components/table/table.component'; 
import { Router } from '@angular/router';

@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [
    CommonModule, 
    TableComponent // Usaremos el componente compartido
  ],
  template: `
    <div class="page-shell">
      <header class="page-hero">
        <div>
          <p class="eyebrow">Cartera comercial</p>
          <h1>👥 Gestión de Clientes</h1>
        </div>
        <button type="button" (click)="navegarAFormulario()">+ Añadir Nuevo Cliente</button>
      </header>

      <div class="filter-card">
        <input
          type="text"
          placeholder="Buscar por Nombre o NIF..."
          (input)="filtrarClientes($event)"
        >
      </div>

      <!-- Mensaje de error -->
      @if (error()) {
        <div class="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          {{ error() }}
        </div>
      }

      <section class="table-card">
        <app-table
          [data]="clientesFiltrados()"
          [columns]="columns"
          [loading]="loading()"
          [emptyMessage]="error() ? 'No se pudieron cargar los clientes.' : 'No se encontraron clientes con ese filtro.'"
          (edit)="editarCliente($event)"
          (delete)="eliminarCliente($event)">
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
      flex-wrap: wrap;
      gap: 1rem;
      padding: 2rem;
      border-radius: var(--radius);
      background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(14,165,233,0.2));
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 30px 60px rgba(5, 9, 20, 0.5);
    }

    .page-hero h1 {
      margin: 0;
      font-size: 2.2rem;
      color: var(--text);
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-size: 0.75rem;
      color: rgba(226, 232, 240, 0.85);
      margin-bottom: 0.4rem;
    }

    .page-hero button {
      border: none;
      border-radius: 999px;
      padding: 0.9rem 1.6rem;
      font-weight: 600;
      font-size: 0.95rem;
      color: white;
      background: linear-gradient(120deg, #6366f1, #8b5cf6);
      cursor: pointer;
      box-shadow: 0 20px 30px rgba(99, 102, 241, 0.35);
      transition: transform var(--transition), opacity var(--transition);
    }

    .page-hero button:hover {
      transform: translateY(-2px);
      opacity: 0.95;
    }

    .filter-card,
    .table-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
      padding: 1.75rem;
    }

    .filter-card input {
      width: 100%;
      padding: 0.9rem 1rem;
      border-radius: 0.9rem;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(15, 23, 42, 0.65);
      color: var(--text);
      font-size: 1rem;
      transition: border var(--transition), transform var(--transition);
    }

    .filter-card input:focus {
      outline: none;
      border-color: var(--secondary);
      transform: translateY(-1px);
      box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.25);
    }
  `]
})
export class ClienteListComponent implements OnInit {
  // Inyección de dependencias usando inject()
  private clienteService = inject(ClienteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  // Signals para manejar el estado reactivo
  clientes = signal<Cliente[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  filtroTexto = signal('');
  columns: TableColumn<Cliente>[] = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'cif', label: 'CIF' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { 
      key: 'activo', 
      label: 'Estado', 
      align: 'center',
      format: (value) => value ? 'Activo' : 'Inactivo' 
    }
  ];

  // Computed: Lista que se recalcula automáticamente al cambiar 'clientes' o 'filtroTexto'
  clientesFiltrados = computed(() => {
    const texto = this.filtroTexto().toLowerCase();
    const lista = this.clientes();
    
    if (!texto) {
      return lista;
    }

    return lista.filter(c =>
      c.nombre.toLowerCase().includes(texto) ||
      (c.cif && c.cif.toLowerCase().includes(texto))
    );
  });

  ngOnInit(): void {
    // Cuando el componente inicia, cargamos los clientes
    this.loadClientes();
  }

  loadClientes(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar clientes:', err);
        this.error.set('No se pudieron cargar los clientes. Verifica que el backend esté disponible.');
        this.clientes.set([]);
        this.loading.set(false);
      }
    });
  }
  
  // --- Métodos de Interacción con el usuario ---

  navegarAFormulario(): void {
    this.router.navigate(['/clientes/nuevo']);
  }
  
  filtrarClientes(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.filtroTexto.set(input.value);
  }

  editarCliente(cliente: Cliente): void {
    console.log('Editando cliente:', cliente.id);
    this.router.navigate(['/clientes/editar', cliente.id]);
  }

  eliminarCliente(cliente: Cliente): void {
    if (confirm(`¿Estás seguro de que quieres eliminar a ${cliente.nombre}?`)) {
      this.clienteService.deleteCliente(cliente.id!).subscribe({
        next: () => {
          this.notificationService.success(`Cliente "${cliente.nombre}" eliminado correctamente`);
          this.loadClientes();
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          this.notificationService.error('Error al eliminar el cliente. Por favor, intenta de nuevo.');
        }
      });
    }
  }
}