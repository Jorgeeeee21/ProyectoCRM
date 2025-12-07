import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EstadisticasService, Estadisticas } from '../../core/services/estadisticas.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent, NgChartsModule, RouterLink],
  template: `
    <div class="dashboard-container p-6 bg-gray-50 min-h-screen">
      <div class="max-w-7xl mx-auto">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">📊 Dashboard CRM</h1>
          <p class="text-gray-600">Vista general de tu gestión comercial</p>
        </div>

        <!-- Loading State -->
        @if (loading()) {
          <div class="flex justify-center items-center h-64">
            <app-loading-spinner></app-loading-spinner>
          </div>
        }

        <!-- Content -->
        @if (!loading() && estadisticas()) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 metrics-grid">
            <div class="metric-card accent-blue">
              <div>
                <p>Clientes activos</p>
                <h3>{{ estadisticas()!.clientesActivos }}</h3>
                <small>de {{ estadisticas()!.totalClientes }} totales</small>
              </div>
              <span>👥</span>
            </div>
            <div class="metric-card accent-rose">
              <div>
                <p>Total incidencias</p>
                <h3>{{ estadisticas()!.totalIncidencias }}</h3>
                <small>Gestionadas</small>
              </div>
              <span>⚠️</span>
            </div>
            <div class="metric-card accent-amber">
              <div>
                <p>Total tareas</p>
                <h3>{{ estadisticas()!.totalTareas }}</h3>
                <small>{{ estadisticas()!.tareasCompletadas }} completadas</small>
              </div>
              <span>✅</span>
            </div>
            <div class="metric-card accent-emerald">
              <div>
                <p>Tasa de completación</p>
                <h3>{{ getTasaCompletacion() }}%</h3>
                <small>Tareas finalizadas</small>
              </div>
              <span>📈</span>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div class="chart-card">
              <div class="card-header">
                <p>Distribución</p>
                <h2>Incidencias por Estado</h2>
              </div>
              <div class="h-64">
                <canvas baseChart
                  [data]="incidenciasChartData"
                  [type]="incidenciasChartType"
                  [options]="chartOptions">
                </canvas>
              </div>
            </div>

            <div class="chart-card">
              <div class="card-header">
                <p>Progreso</p>
                <h2>Tareas por Estado</h2>
              </div>
              <div class="h-64">
                <canvas baseChart
                  [data]="tareasChartData"
                  [type]="tareasChartType"
                  [options]="chartOptions">
                </canvas>
              </div>
            </div>
          </div>

          <div class="quick-actions-card">
            <div class="card-header">
              <p>Atajos</p>
              <h2>Accesos Rápidos</h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 actions-grid">
              <a routerLink="/clientes" class="action-card customers">
                <span>👥</span>
                <div>
                  <h3>Clientes</h3>
                  <p>Gestionar clientes</p>
                </div>
                <strong>→</strong>
              </a>
              <a routerLink="/contactos-incidencias" class="action-card contacts">
                <span>📞</span>
                <div>
                  <h3>Contactos</h3>
                  <p>Ver contactos e incidencias</p>
                </div>
                <strong>→</strong>
              </a>
              <a routerLink="/tareas" class="action-card tasks">
                <span>✅</span>
                <div>
                  <h3>Tareas</h3>
                  <p>Gestionar tareas</p>
                </div>
                <strong>→</strong>
              </a>
              <a routerLink="/profile" class="action-card profile">
                <span>👤</span>
                <div>
                  <h3>Mi Perfil</h3>
                  <p>Ver mi información</p>
                </div>
                <strong>→</strong>
              </a>
            </div>
          </div>

          <div class="detail-wrapper">
            <div class="detail-card">
              <div class="card-header">
                <p>Detalle</p>
                <h2>Incidencias</h2>
              </div>
              <ul>
                @for (item of getIncidenciasArray(); track item.estado) {
                  <li>
                    <span>{{ item.estado }}</span>
                    <strong>{{ item.cantidad }}</strong>
                  </li>
                }
              </ul>
            </div>
            <div class="detail-card">
              <div class="card-header">
                <p>Detalle</p>
                <h2>Tareas</h2>
              </div>
              <ul>
                @for (item of getTareasArray(); track item.estado) {
                  <li>
                    <span>{{ item.estado }}</span>
                    <strong>{{ item.cantidad }}</strong>
                  </li>
                }
              </ul>
            </div>
          </div>
        }

        <!-- Error State -->
        @if (!loading() && !estadisticas() && error()) {
          <div class="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p class="text-red-800 font-semibold">Error al cargar estadísticas</p>
            <p class="text-red-600 text-sm mt-2">{{ error() }}</p>
            <button 
              (click)="loadEstadisticas()"
              class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
              Reintentar
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      color: var(--text);
    }

    .dashboard-container {
      font-family: 'Inter', sans-serif;
      color: inherit;
    }

    .metrics-grid {
      gap: 1.5rem;
    }

    .metric-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 1.75rem;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      box-shadow: 0 25px 60px rgba(2, 6, 23, 0.55);
    }

    .metric-card p {
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-size: 0.75rem;
      color: var(--muted);
    }

    .metric-card h3 {
      margin: 0.4rem 0 0.2rem;
      font-size: 2.4rem;
      color: var(--text);
    }

    .metric-card span {
      font-size: 2rem;
    }

    .metric-card small {
      color: rgba(226, 232, 240, 0.75);
    }

    .metric-card.accent-blue {
      border-left: 4px solid #818cf8;
    }

    .metric-card.accent-rose {
      border-left: 4px solid #fb7185;
    }

    .metric-card.accent-amber {
      border-left: 4px solid #fbbf24;
    }

    .metric-card.accent-emerald {
      border-left: 4px solid #34d399;
    }

    .chart-card,
    .quick-actions-card,
    .detail-card {
      background: rgba(15, 23, 42, 0.85);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.07);
      box-shadow: 0 20px 45px rgba(2, 6, 23, 0.55);
      padding: 1.75rem;
    }

    .card-header {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      margin-bottom: 1.25rem;
    }

    .card-header p {
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-size: 0.7rem;
      color: var(--muted);
      margin: 0;
    }

    .card-header h2 {
      margin: 0;
      color: var(--text);
      font-size: 1.3rem;
    }

    .actions-grid {
      margin-top: 1rem;
    }

    .action-card {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 1.2rem 1.4rem;
      border-radius: 1.1rem;
      text-decoration: none;
      color: var(--text);
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(255, 255, 255, 0.06);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
      transition: transform var(--transition), border var(--transition);
    }

    .action-card span {
      font-size: 1.6rem;
    }

    .action-card h3 {
      margin: 0;
    }

    .action-card p {
      margin: 0;
      color: var(--muted);
    }

    .action-card strong {
      margin-left: auto;
    }

    .action-card:hover {
      transform: translateY(-3px);
      border-color: rgba(255, 255, 255, 0.3);
    }

    .detail-wrapper {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.25rem;
    }

    .detail-card ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .detail-card li {
      display: flex;
      justify-content: space-between;
      background: rgba(15, 23, 42, 0.6);
      border-radius: 0.85rem;
      padding: 0.8rem 1rem;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .error-panel {
      text-align: center;
      border-radius: var(--radius);
      border: 1px solid rgba(248, 113, 113, 0.4);
      background: rgba(239, 68, 68, 0.1);
      padding: 2rem;
    }

    .error-panel button {
      margin-top: 1rem;
      border: none;
      border-radius: 999px;
      padding: 0.75rem 1.6rem;
      color: white;
      background: linear-gradient(120deg, #f43f5e, #e11d48);
      cursor: pointer;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private estadisticasService = inject(EstadisticasService);

  estadisticas = signal<Estadisticas | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  // Chart configurations
  incidenciasChartType: ChartType = 'doughnut';
  tareasChartType: ChartType = 'doughnut';
  incidenciasChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  tareasChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  ngOnInit(): void {
    this.loadEstadisticas();
  }

  loadEstadisticas(): void {
    this.loading.set(true);
    this.error.set(null);

    this.estadisticasService.getEstadisticas().subscribe({
      next: (data) => {
        this.estadisticas.set(data);
        this.updateCharts(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar estadísticas:', err);
        this.error.set('No se pudo conectar con el servidor. Asegúrate de que el backend esté ejecutándose.');
        this.loading.set(false);
      }
    });
  }

  updateCharts(data: Estadisticas): void {
    // Incidencias Chart
    const incidenciasLabels = Object.keys(data.incidenciasPorEstado);
    const incidenciasValues = Object.values(data.incidenciasPorEstado);
    
    this.incidenciasChartData = {
      labels: incidenciasLabels,
      datasets: [{
        data: incidenciasValues,
        backgroundColor: [
          '#EF4444', // Rojo - ABIERTA
          '#F59E0B', // Amarillo - EN_PROCESO
          '#10B981', // Verde - RESUELTA
          '#6B7280', // Gris - CERRADA
        ],
      }]
    };

    // Tareas Chart
    const tareasLabels = Object.keys(data.tareasPorEstado);
    const tareasValues = Object.values(data.tareasPorEstado);
    
    this.tareasChartData = {
      labels: tareasLabels,
      datasets: [{
        data: tareasValues,
        backgroundColor: [
          '#3B82F6', // Azul - PENDIENTE
          '#F59E0B', // Amarillo - EN_PROGRESO
          '#10B981', // Verde - COMPLETADA
          '#EF4444', // Rojo - CANCELADA
        ],
      }]
    };
  }

  getTasaCompletacion(): number {
    const stats = this.estadisticas();
    if (!stats || stats.totalTareas === 0) return 0;
    return Math.round((stats.tareasCompletadas / stats.totalTareas) * 100);
  }

  getIncidenciasArray(): Array<{estado: string, cantidad: number}> {
    const stats = this.estadisticas();
    if (!stats) return [];
    return Object.entries(stats.incidenciasPorEstado).map(([estado, cantidad]) => ({
      estado: this.formatEstado(estado),
      cantidad: cantidad as number
    }));
  }

  getTareasArray(): Array<{estado: string, cantidad: number}> {
    const stats = this.estadisticas();
    if (!stats) return [];
    return Object.entries(stats.tareasPorEstado).map(([estado, cantidad]) => ({
      estado: this.formatEstado(estado),
      cantidad: cantidad as number
    }));
  }

  formatEstado(estado: string): string {
    return estado.replace(/_/g, ' ').toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
