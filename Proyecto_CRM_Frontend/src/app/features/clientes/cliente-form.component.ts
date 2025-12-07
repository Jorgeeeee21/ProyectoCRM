import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificationService } from '../../core/services/notification.service';
import { Cliente } from '../../core/models/cliente.model';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="cliente-form-shell">
      <header class="cliente-hero">
        <div>
          <p class="eyebrow">{{ isEditing() ? 'Actualizar' : 'Nuevo registro' }}</p>
          <h1>{{ isEditing() ? '✏️ Editar Cliente ' + clienteId() : '➕ Nuevo Cliente' }}</h1>
          <p class="subtitle">Completa la ficha con los datos clave del cliente.</p>
        </div>
      </header>

      <form [formGroup]="clienteForm" (ngSubmit)="onSubmit()" class="cliente-form">
        <div class="form-group" [class.error]="clienteForm.get('nombre')?.invalid && (clienteForm.get('nombre')?.dirty || clienteForm.get('nombre')?.touched)">
          <label for="nombre">Nombre del Cliente*</label>
          <input id="nombre" type="text" formControlName="nombre" placeholder="Ej: TechSolutions S.A." />
          @if (clienteForm.get('nombre')?.invalid && (clienteForm.get('nombre')?.dirty || clienteForm.get('nombre')?.touched)) {
            <small>El nombre es obligatorio.</small>
          }
        </div>

        <div class="form-group">
          <label for="cif">DNI o CIF</label>
          <input id="cif" type="text" formControlName="cif" placeholder="B12345678" />
        </div>

        <div class="form-group">
          <label for="direccion">Dirección</label>
          <input id="direccion" type="text" formControlName="direccion" placeholder="Calle y número" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="ciudad">Ciudad</label>
            <input id="ciudad" type="text" formControlName="ciudad" placeholder="Madrid" />
          </div>
          <div class="form-group">
            <label for="codigoPostal">Código Postal</label>
            <input id="codigoPostal" type="text" formControlName="codigoPostal" placeholder="28080" />
          </div>
        </div>

        <div class="form-group">
          <label for="provincia">Provincia</label>
          <input id="provincia" type="text" formControlName="provincia" placeholder="Provincia" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="telefono">Teléfono</label>
            <input id="telefono" type="tel" formControlName="telefono" placeholder="+34 600 123 456" />
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" placeholder="empresa@correo.com" />
          </div>
        </div>

        <div class="form-switch">
          <label>
            <input id="activo" type="checkbox" formControlName="activo" />
            <span>Cliente activo</span>
          </label>
        </div>

        <div class="form-actions">
          <button type="button" class="ghost" (click)="clienteForm.reset()">Resetear</button>
          <button type="submit" [disabled]="clienteForm.invalid">
            {{ isEditing() ? 'Guardar Cambios' : 'Crear Cliente' }}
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

    .cliente-form-shell {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1.5rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .cliente-hero {
      border-radius: var(--radius);
      border: 1px solid rgba(255,255,255,0.08);
      background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(14,165,233,0.2));
      padding: 2rem;
      box-shadow: 0 30px 60px rgba(2,6,23,0.55);
    }

    .cliente-hero h1 {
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

    .cliente-form {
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

    .form-group input {
      border-radius: 1rem;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(15,23,42,0.7);
      color: var(--text);
      padding: 0.85rem 1rem;
      font-size: 1rem;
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
export class ClienteFormComponent implements OnInit {
  
  // Inyección de servicios
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Signals para manejar el estado del formulario
  isEditing = signal(false);
  clienteId = signal<number | null>(null);
  
  // Definición del formulario reactivo
  clienteForm: FormGroup = this.fb.group({
    id: [null],
    nombre: ['', Validators.required],
    cif: [''],
    direccion: [''],
    ciudad: [''],
    codigoPostal: [''],
    provincia: [''],
    telefono: [''],
    email: [''],
    activo: [true]
  });

  ngOnInit(): void {
    // Lógica para detectar si estamos en modo edición o creación
    this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id');
        if (id) {
          this.isEditing.set(true);
          this.clienteId.set(+id);
          // Si estamos editando, obtenemos los datos del cliente del servicio
          return this.clienteService.getClienteById(+id);
        } else {
          this.isEditing.set(false);
          // Si estamos creando, devolvemos un Observable vacío
          return [null];
        }
      })
    ).subscribe(cliente => {
      if (cliente) {
        // Rellenamos el formulario con los datos recibidos
        this.clienteForm.patchValue(cliente);
      }
    });
  }
  
  onSubmit(): void {
    if (this.clienteForm.invalid) {
      console.error('El formulario es inválido.');
      this.clienteForm.markAllAsTouched(); // Marca todos los campos para que se muestren los errores
      return;
    }

    const clienteData: Cliente = this.clienteForm.value;

    const operation = this.isEditing() 
      ? this.clienteService.updateCliente(clienteData)
      : this.clienteService.createCliente(clienteData);

    operation.subscribe({
      next: (res) => {
        this.notificationService.success(`Cliente ${this.isEditing() ? 'actualizado' : 'creado'} correctamente`);
        this.router.navigateByUrl('/clientes');
      },
      error: (err) => {
        console.error('Error al guardar el cliente:', err);
        this.notificationService.error('Error al guardar el cliente. Por favor, intenta de nuevo.');
      }
    });
  }
}