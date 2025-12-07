import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { ContactoService } from '../../core/services/contacto.service';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificationService } from '../../core/services/notification.service';
import { Contacto } from '../../core/models/contacto.model';
import { Cliente } from '../../core/models/cliente.model';

@Component({
  selector: 'app-contacto-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="contact-form-shell">
      <header class="contact-hero">
        <div>
          <p class="eyebrow">{{ isEditing() ? 'Actualizar' : 'Nuevo registro' }}</p>
          <h1>{{ isEditing() ? '✏️ Editar Contacto' : '➕ Nuevo Contacto' }}</h1>
          <p class="subtitle">Completa la ficha para mantener tu CRM organizado.</p>
        </div>
      </header>

      <form [formGroup]="contactoForm" (ngSubmit)="onSubmit()" class="contact-form">
        <div class="form-group" [class.error]="contactoForm.get('nombre')?.invalid && contactoForm.get('nombre')?.touched">
          <label for="nombre">Nombre *</label>
          <input id="nombre" type="text" formControlName="nombre" placeholder="Nombre del contacto" />
          @if (contactoForm.get('nombre')?.invalid && contactoForm.get('nombre')?.touched) {
            <small>El nombre es obligatorio.</small>
          }
        </div>

        <div class="form-group">
          <label for="apellidos">Apellidos</label>
          <input id="apellidos" type="text" formControlName="apellidos" placeholder="Apellidos del contacto" />
        </div>

        <div class="form-group">
          <label for="cargo">Cargo</label>
          <input id="cargo" type="text" formControlName="cargo" placeholder="Ej: Director Comercial, Gerente..." />
        </div>

        <div class="form-group" [class.error]="contactoForm.get('clienteId')?.invalid && contactoForm.get('clienteId')?.touched">
          <label for="clienteId">Cliente *</label>
          <select id="clienteId" formControlName="clienteId">
            <option [ngValue]="null" disabled>Selecciona un cliente</option>
            @for (cliente of clientes(); track cliente.id) {
              <option [ngValue]="cliente.id">{{ cliente.nombre }}</option>
            }
          </select>
          @if (contactoForm.get('clienteId')?.invalid && contactoForm.get('clienteId')?.touched) {
            <small>Debes seleccionar un cliente.</small>
          }
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="telefono">Teléfono</label>
            <input id="telefono" type="tel" formControlName="telefono" placeholder="Ej: +34 600 123 456" />
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" placeholder="contacto@empresa.com" />
          </div>
        </div>

        <div class="form-switch">
          <label>
            <input type="checkbox" formControlName="activo" />
            <span>Contacto activo</span>
          </label>
        </div>

        <div class="form-actions">
          <button type="button" class="ghost" (click)="cancelar()">Cancelar</button>
          <button type="submit" [disabled]="contactoForm.invalid || loading()">
            @if (loading()) { Guardando... } @else { {{ isEditing() ? 'Guardar Cambios' : 'Crear Contacto' }} }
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

    .contact-form-shell {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1.5rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .contact-hero {
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.08);
      background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(14,165,233,0.2));
      padding: 2rem;
      box-shadow: 0 30px 60px rgba(2,6,23,0.55);
    }

    .contact-hero h1 {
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

    .contact-form {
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
    .form-group select {
      border-radius: 1rem;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(15,23,42,0.7);
      color: var(--text);
      padding: 0.85rem 1rem;
      font-size: 1rem;
    }

    .form-group select {
      appearance: none;
      background-image: linear-gradient(45deg, transparent 50%, #7dd3fc 50%), linear-gradient(135deg, #7dd3fc 50%, transparent 50%);
      background-position: calc(100% - 20px) calc(50% + 2px), calc(100% - 12px) calc(50% + 2px);
      background-size: 8px 8px, 8px 8px;
      background-repeat: no-repeat;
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

    .form-switch label {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-weight: 600;
    }

    .form-switch input {
      width: 18px;
      height: 18px;
      accent-color: #22c55e;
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
      background: linear-gradient(120deg, #0ea5e9, #6366f1);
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
export class ContactoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private contactoService = inject(ContactoService);
  private clienteService = inject(ClienteService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditing = signal(false);
  contactoId = signal<number | null>(null);
  loading = signal(false);
  clientes = signal<Cliente[]>([]);

  contactoForm: FormGroup = this.fb.group({
    id: [null],
    nombre: ['', Validators.required],
    apellidos: [''],
    cargo: [''],
    telefono: [''],
    email: [''],
    activo: [true],
    clienteId: [null, Validators.required]
  });

  ngOnInit(): void {
    this.loadClientes();

    this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        if (id) {
          this.isEditing.set(true);
          this.contactoId.set(+id);
          return this.contactoService.getContactoById(+id);
        } else {
          this.isEditing.set(false);
          return [null];
        }
      })
    ).subscribe(contacto => {
      if (contacto) {
        this.contactoForm.patchValue({
          id: contacto.id,
          nombre: contacto.nombre,
          apellidos: contacto.apellidos || '',
          cargo: contacto.cargo || '',
          telefono: contacto.telefono || '',
          email: contacto.email || '',
          activo: contacto.activo ?? true,
          clienteId: contacto.clienteId || contacto.cliente?.id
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
    if (this.contactoForm.invalid) {
      this.contactoForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const contactoData: Contacto = this.contactoForm.value;

    const operation = this.isEditing()
      ? this.contactoService.updateContacto(contactoData)
      : this.contactoService.createContacto(contactoData);

    operation.subscribe({
      next: (res) => {
        this.notificationService.success(`Contacto ${this.isEditing() ? 'actualizado' : 'creado'} correctamente`);
        this.loading.set(false);
        this.router.navigateByUrl('/contactos-incidencias');
      },
      error: (err) => {
        console.error('Error al guardar el contacto:', err);
        this.loading.set(false);
        this.notificationService.error('Error al guardar el contacto. Por favor, intenta de nuevo.');
      }
    });
  }

  cancelar(): void {
    this.router.navigateByUrl('/contactos-incidencias');
  }
}

