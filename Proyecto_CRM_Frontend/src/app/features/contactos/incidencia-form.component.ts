import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { IncidenciaService } from '../../core/services/incidencia.service';
import { ClienteService } from '../../core/services/cliente.service';
import { ContactoService } from '../../core/services/contacto.service';
import { NotificationService } from '../../core/services/notification.service';
import { Incidencia, EstadoIncidencia, PrioridadIncidencia } from '../../core/models/incidencia.model';
import { Cliente } from '../../core/models/cliente.model';
import { Contacto } from '../../core/models/contacto.model';

@Component({
  selector: 'app-incidencia-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="incidencia-form-shell">
      <header class="incidencia-hero">
        <div>
          <p class="eyebrow">{{ isEditing() ? 'Actualizar caso' : 'Nuevo registro' }}</p>
          <h1>{{ isEditing() ? '✏️ Editar Incidencia' : '➕ Nueva Incidencia' }}</h1>
          <p class="subtitle">Documenta incidencias con toda la información relevante.</p>
        </div>
      </header>

      <form [formGroup]="incidenciaForm" (ngSubmit)="onSubmit()" class="incidencia-form">
        <div class="form-group" [class.error]="incidenciaForm.get('titulo')?.invalid && incidenciaForm.get('titulo')?.touched">
          <label for="titulo">Título *</label>
          <input id="titulo" type="text" formControlName="titulo" placeholder="Ej: Problema con facturación" />
          @if (incidenciaForm.get('titulo')?.invalid && incidenciaForm.get('titulo')?.touched) {
            <small>El título es obligatorio.</small>
          }
        </div>

        <div class="form-group">
          <label for="descripcion">Descripción</label>
          <textarea id="descripcion" rows="4" formControlName="descripcion" placeholder="Describe la incidencia en detalle..."></textarea>
        </div>

        <div class="form-group" [class.error]="incidenciaForm.get('clienteId')?.invalid && incidenciaForm.get('clienteId')?.touched">
          <label for="clienteId">Cliente *</label>
          <select id="clienteId" formControlName="clienteId" (change)="onClienteChange($event)">
            <option [ngValue]="null" disabled>Selecciona un cliente</option>
            @for (cliente of clientes(); track cliente.id) {
              <option [ngValue]="cliente.id">{{ cliente.nombre }}</option>
            }
          </select>
          @if (incidenciaForm.get('clienteId')?.invalid && incidenciaForm.get('clienteId')?.touched) {
            <small>Debes seleccionar un cliente.</small>
          }
        </div>

        @if (incidenciaForm.get('clienteId')?.value) {
          <div class="form-group">
            <label for="contactoId">Contacto</label>
            <select id="contactoId" formControlName="contactoId">
              <option [ngValue]="null">Sin contacto específico</option>
              @for (contacto of contactosDelCliente(); track contacto.id) {
                <option [ngValue]="contacto.id">{{ contacto.nombre }} {{ contacto.apellidos || '' }}</option>
              }
            </select>
          </div>
        }

        <div class="form-row">
          <div class="form-group">
            <label for="estado">Estado *</label>
            <select id="estado" formControlName="estado">
              <option value="ABIERTA">Abierta</option>
              <option value="EN_PROCESO">En Proceso</option>
              <option value="RESUELTA">Resuelta</option>
              <option value="CERRADA">Cerrada</option>
            </select>
          </div>
          <div class="form-group">
            <label for="prioridad">Prioridad *</label>
            <select id="prioridad" formControlName="prioridad">
              <option value="BAJA">Baja</option>
              <option value="MEDIA">Media</option>
              <option value="ALTA">Alta</option>
              <option value="URGENTE">Urgente</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="ghost" (click)="cancelar()">Cancelar</button>
          <button type="submit" [disabled]="incidenciaForm.invalid || loading()">
            @if (loading()) {
              Guardando...
            } @else {
              {{ isEditing() ? 'Guardar Cambios' : 'Crear Incidencia' }}
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      color: var(--text);
    }

    .incidencia-form-shell {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1.5rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .incidencia-hero {
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.08);
      background: linear-gradient(135deg, rgba(244,114,182,0.25), rgba(99,102,241,0.2));
      padding: 2rem;
      box-shadow: 0 30px 60px rgba(2,6,23,0.55);
    }

    .incidencia-hero h1 {
      margin: 0.2rem 0 0.4rem;
      font-size: 2rem;
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-size: 0.75rem;
      color: var(--muted);
    }

    .subtitle {
      margin: 0;
      color: rgba(226,232,240,0.8);
    }

    .incidencia-form {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
      background: rgba(15,23,42,0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.07);
      padding: 2rem;
      box-shadow: 0 25px 60px rgba(2,6,23,0.55);
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .form-group label {
      font-size: 0.9rem;
      color: var(--muted);
    }

    .form-group input,
    .form-group textarea,
    .form-group select {
      border-radius: 1rem;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(15,23,42,0.7);
      color: var(--text);
      padding: 0.85rem 1rem;
      font-size: 1rem;
    }

    .form-group textarea {
      resize: vertical;
    }

    .form-group small {
      color: #fda4af;
      font-size: 0.8rem;
    }

    .form-group.error input,
    .form-group.error select {
      border-color: rgba(248,113,113,0.7);
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      flex-wrap: wrap;
      padding-top: 1rem;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .form-actions button {
      border-radius: 999px;
      padding: 0.85rem 1.8rem;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: transform var(--transition);
    }

    .form-actions .ghost {
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      color: var(--text);
    }

    .form-actions button[type="submit"] {
      background: linear-gradient(120deg, #ec4899, #6366f1);
      color: white;
      box-shadow: 0 20px 40px rgba(236,72,153,0.3);
    }

    button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }
  `]
})
export class IncidenciaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private incidenciaService = inject(IncidenciaService);
  private clienteService = inject(ClienteService);
  private contactoService = inject(ContactoService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditing = signal(false);
  incidenciaId = signal<number | null>(null);
  loading = signal(false);
  clientes = signal<Cliente[]>([]);
  contactosDelCliente = signal<Contacto[]>([]);

  incidenciaForm: FormGroup = this.fb.group({
    id: [null],
    titulo: ['', Validators.required],
    descripcion: [''],
    estado: ['ABIERTA', Validators.required],
    prioridad: ['MEDIA', Validators.required],
    clienteId: [null, Validators.required],
    contactoId: [null],
    usuarioAsignadoId: [null]
  });

  ngOnInit(): void {
    this.loadClientes();

    this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        if (id) {
          this.isEditing.set(true);
          this.incidenciaId.set(+id);
          return this.incidenciaService.getIncidenciaById(+id);
        } else {
          this.isEditing.set(false);
          return [null];
        }
      })
    ).subscribe(incidencia => {
      if (incidencia) {
        this.incidenciaForm.patchValue({
          id: incidencia.id,
          titulo: incidencia.titulo,
          descripcion: incidencia.descripcion || '',
          estado: incidencia.estado,
          prioridad: incidencia.prioridad,
          clienteId: incidencia.clienteId || incidencia.cliente?.id,
          contactoId: incidencia.contactoId || incidencia.contacto?.id,
          usuarioAsignadoId: incidencia.usuarioAsignadoId || incidencia.usuarioAsignado?.id
        });
        
        if (incidencia.clienteId || incidencia.cliente?.id) {
          this.loadContactosDelCliente(incidencia.clienteId || incidencia.cliente!.id!);
        }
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

  onClienteChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const clienteId = +select.value;
    if (clienteId) {
      this.loadContactosDelCliente(clienteId);
    } else {
      this.contactosDelCliente.set([]);
      this.incidenciaForm.patchValue({ contactoId: null });
    }
  }

  loadContactosDelCliente(clienteId: number): void {
    this.contactoService.getContactosByCliente(clienteId).subscribe({
      next: (data) => {
        this.contactosDelCliente.set(data ?? []);
      },
      error: (err) => {
        console.error('Error al cargar contactos:', err);
        this.contactosDelCliente.set([]);
      }
    });
  }

  onSubmit(): void {
    if (this.incidenciaForm.invalid) {
      this.incidenciaForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const incidenciaData: Incidencia = this.incidenciaForm.value;

    const operation = this.isEditing()
      ? this.incidenciaService.updateIncidencia(incidenciaData)
      : this.incidenciaService.createIncidencia(incidenciaData);

    operation.subscribe({
      next: (res) => {
        this.notificationService.success(`Incidencia ${this.isEditing() ? 'actualizada' : 'creada'} correctamente`);
        this.loading.set(false);
        this.router.navigateByUrl('/contactos-incidencias');
      },
      error: (err) => {
        console.error('Error al guardar la incidencia:', err);
        this.loading.set(false);
        this.notificationService.error('Error al guardar la incidencia. Por favor, intenta de nuevo.');
      }
    });
  }

  cancelar(): void {
    this.router.navigateByUrl('/contactos-incidencias');
  }
}

