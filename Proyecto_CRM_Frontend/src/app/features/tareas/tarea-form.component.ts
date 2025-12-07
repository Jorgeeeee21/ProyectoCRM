import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { TareaService } from '../../core/services/tarea.service';
import { ClienteService } from '../../core/services/cliente.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Tarea, EstadoTarea, PrioridadTarea } from '../../core/models/tarea.model';
import { Cliente } from '../../core/models/cliente.model';

@Component({
  selector: 'app-tarea-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="tarea-form-shell">
      <header class="tarea-hero">
        <div>
          <p class="eyebrow">{{ isEditing() ? 'Actualizar tarea' : 'Nuevo seguimiento' }}</p>
          <h1>{{ isEditing() ? '✏️ Editar Tarea' : '➕ Nueva Tarea Comercial' }}</h1>
          <p class="subtitle">Planifica tus compromisos con una estética alineada al dashboard.</p>
        </div>
      </header>

      <form [formGroup]="tareaForm" (ngSubmit)="onSubmit()" class="tarea-form">
        <div class="form-group" [class.error]="tareaForm.get('titulo')?.invalid && tareaForm.get('titulo')?.touched">
          <label for="titulo">Título *</label>
          <input id="titulo" type="text" formControlName="titulo" placeholder="Ej: Seguimiento con cliente X" />
          @if (tareaForm.get('titulo')?.invalid && tareaForm.get('titulo')?.touched) {
            <small>El título es obligatorio.</small>
          }
        </div>

        <div class="form-group">
          <label for="descripcion">Descripción</label>
          <textarea id="descripcion" rows="4" formControlName="descripcion" placeholder="Describe la tarea en detalle..."></textarea>
        </div>

        <div class="form-group">
          <label for="clienteId">Cliente</label>
          <select id="clienteId" formControlName="clienteId">
            <option [ngValue]="null">Sin cliente específico</option>
            @for (cliente of clientes(); track cliente.id) {
              <option [ngValue]="cliente.id">{{ cliente.nombre }}</option>
            }
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="estado">Estado *</label>
            <select id="estado" formControlName="estado">
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PROCESO">En Proceso</option>
              <option value="COMPLETADA">Completada</option>
              <option value="CANCELADA">Cancelada</option>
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
          <div class="form-group">
            <label for="fechaVencimiento">Fecha Vencimiento</label>
            <input id="fechaVencimiento" type="date" formControlName="fechaVencimiento" />
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="ghost" (click)="cancelar()">Cancelar</button>
          <button type="submit" [disabled]="tareaForm.invalid || loading()">
            @if (loading()) { Guardando... } @else { {{ isEditing() ? 'Guardar Cambios' : 'Crear Tarea' }} }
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

    .tarea-form-shell {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1.5rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .tarea-hero {
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.08);
      background: linear-gradient(135deg, rgba(52,211,153,0.25), rgba(14,165,233,0.2));
      padding: 2rem;
      box-shadow: 0 30px 60px rgba(2,6,23,0.55);
    }

    .tarea-hero h1 {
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

    .tarea-form {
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

    .form-group select {
      appearance: none;
    }

    .form-group small {
      color: #fda4af;
      font-size: 0.8rem;
    }

    .form-group.error input {
      border-color: rgba(248,113,113,0.7);
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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

    .form-actions button:hover:not(:disabled) {
      transform: translateY(-2px);
    }

    .form-actions .ghost {
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      color: var(--text);
    }

    .form-actions button[type="submit"] {
      background: linear-gradient(120deg, #0ea5e9, #34d399);
      color: white;
      box-shadow: 0 20px 40px rgba(14,165,233,0.3);
    }

    button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }
  `]
})
export class TareaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private tareaService = inject(TareaService);
  private clienteService = inject(ClienteService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditing = signal(false);
  tareaId = signal<number | null>(null);
  loading = signal(false);
  clientes = signal<Cliente[]>([]);
  currentUserId = signal<number | null>(null);

  tareaForm: FormGroup = this.fb.group({
    id: [null],
    titulo: ['', Validators.required],
    descripcion: [''],
    estado: ['PENDIENTE', Validators.required],
    prioridad: ['MEDIA', Validators.required],
    fechaVencimiento: [''],
    clienteId: [null],
    usuarioAsignadoId: [null, Validators.required],
    usuarioCreadorId: [null, Validators.required]
  });

  ngOnInit(): void {
    this.loadClientes();
    
    // Obtener el ID del usuario actual desde el token
    const userInfo = this.authService.getCurrentUser();
    if (userInfo?.id) {
      this.currentUserId.set(userInfo.id);
      this.tareaForm.patchValue({
        usuarioAsignadoId: userInfo.id,
        usuarioCreadorId: userInfo.id
      });
    }

    this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        if (id) {
          this.isEditing.set(true);
          this.tareaId.set(+id);
          return this.tareaService.getTareaById(+id);
        } else {
          this.isEditing.set(false);
          return [null];
        }
      })
    ).subscribe(tarea => {
      if (tarea) {
        const fechaVencimiento = tarea.fechaVencimiento 
          ? new Date(tarea.fechaVencimiento).toISOString().split('T')[0]
          : '';
        
        this.tareaForm.patchValue({
          id: tarea.id,
          titulo: tarea.titulo,
          descripcion: tarea.descripcion || '',
          estado: tarea.estado,
          prioridad: tarea.prioridad,
          fechaVencimiento: fechaVencimiento,
          clienteId: tarea.clienteId || tarea.cliente?.id,
          usuarioAsignadoId: tarea.usuarioAsignadoId || tarea.usuarioAsignado?.id,
          usuarioCreadorId: tarea.usuarioCreadorId || tarea.usuarioCreador?.id
        });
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

  onSubmit(): void {
    if (this.tareaForm.invalid) {
      this.tareaForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formValue = this.tareaForm.value;
    
    // Convertir fecha a formato ISO si existe
    const fechaVencimiento = formValue.fechaVencimiento 
      ? new Date(formValue.fechaVencimiento).toISOString()
      : null;

    const tareaData: Tarea = {
      ...formValue,
      fechaVencimiento: fechaVencimiento
    };

    const operation = this.isEditing()
      ? this.tareaService.updateTarea(tareaData)
      : this.tareaService.createTarea(tareaData);

    operation.subscribe({
      next: (res) => {
        this.notificationService.success(`Tarea ${this.isEditing() ? 'actualizada' : 'creada'} correctamente`);
        this.loading.set(false);
        this.router.navigateByUrl('/tareas');
      },
      error: (err) => {
        console.error('Error al guardar la tarea:', err);
        this.loading.set(false);
        this.notificationService.error('Error al guardar la tarea. Por favor, intenta de nuevo.');
      }
    });
  }

  cancelar(): void {
    this.router.navigateByUrl('/tareas');
  }
}

