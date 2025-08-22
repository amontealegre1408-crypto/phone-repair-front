import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RepairService } from '@features/repair/services/repair.service';
import { ToastrService } from 'ngx-toastr';
import {
  Repair,
  RepairStatus,
  RepairStatusLabels,
  RepairStatusColors
} from '@features/repair/interfaces/repair.interface';
import { take, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-repairs-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-6">
      <!-- Header -->
      <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 sm:text-3xl">Todas las Reparaciones</h2>
          <p class="mt-2 text-sm text-gray-600">
            Lista completa de reparaciones ordenadas por fecha (más recientes primero)
          </p>
        </div>

        <!-- Estadísticas rápidas -->
        @if (!loading() && repairs().length > 0) {
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div class="bg-white rounded-lg border border-gray-200 p-3">
              <div class="text-lg font-semibold text-gray-900">{{ repairs().length }}</div>
              <div class="text-xs text-gray-500">Total</div>
            </div>
            <div class="bg-white rounded-lg border border-gray-200 p-3">
              <div class="text-lg font-semibold text-yellow-600">{{ getRepairsByStatus(RepairStatus.PENDING) }}</div>
              <div class="text-xs text-gray-500">Pendientes</div>
            </div>
            <div class="bg-white rounded-lg border border-gray-200 p-3">
              <div class="text-lg font-semibold text-blue-600">{{ getRepairsByStatus(RepairStatus.IN_PROGRESS) }}</div>
              <div class="text-xs text-gray-500">En Progreso</div>
            </div>
            <div class="bg-white rounded-lg border border-gray-200 p-3">
              <div class="text-lg font-semibold text-green-600">{{ getRepairsByStatus(RepairStatus.COMPLETED) }}</div>
              <div class="text-xs text-gray-500">Completadas</div>
            </div>
          </div>
        }
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span class="ml-2 text-gray-600">Cargando reparaciones...</span>
        </div>
      } @else if (error()) {
        <!-- Error -->
        <div class="text-center py-12">
          <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 class="mt-2 text-sm font-semibold text-gray-900">{{ error() }}</h3>
        </div>
      } @else if (repairs().length === 0) {
        <!-- Empty state -->
        <div class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-semibold text-gray-900">No hay reparaciones registradas</h3>
          <p class="mt-1 text-sm text-gray-500">Cuando se creen reparaciones aparecerán aquí.</p>
        </div>
      } @else {
        <!-- Lista de reparaciones -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div class="divide-y divide-gray-200">
            @for (repair of repairs(); track repair.id) {
              <div class="p-6 hover:bg-gray-50/50 transition-colors duration-200">
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <!-- Información principal -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-3 mb-2">
                      <h3 class="text-lg font-medium text-gray-900 truncate">
                        {{ repair.description }}
                      </h3>
                      <span
                        class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset"
                        [class]="repairStatusColors[repair.status]"
                      >
                        {{ repairStatusLabels[repair.status] }}
                      </span>
                    </div>

                    <!-- Información del teléfono y cliente (si está disponible) -->
                    @if (repair.phone) {
                      <div class="text-sm text-gray-600 mb-2">
                        <span class="font-medium">Dispositivo:</span>
                        {{ repair.phone.brand }} {{ repair.phone.model }}
                        <span class="mx-2">•</span>
                        <span class="font-medium">Cliente:</span>
                        {{ repair.phone.customer.firstName }} {{ repair.phone.customer.lastName }}
                      </div>
                    }

                    <div class="text-sm text-gray-600 space-y-1">
                      <div><span class="font-medium">Problema:</span> {{ repair.problem }}</div>
                      @if (repair.solution) {
                        <div><span class="font-medium">Solución:</span> {{ repair.solution }}</div>
                      }
                      <div class="flex flex-wrap gap-4 text-xs text-gray-500">
                        <span>Iniciado: {{ getFormattedDate(repair.startDate) }}</span>
                        @if (repair.endDate) {
                          <span>Finalizado: {{ getFormattedDate(repair.endDate) }}</span>
                        }
                        @if (repair.deliveryDate) {
                          <span>Entregado: {{ getFormattedDate(repair.deliveryDate) }}</span>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Costo y acciones -->
                  <div class="flex flex-col sm:items-end gap-3">
                    <div class="text-right">
                      <div class="text-lg font-semibold text-gray-900">
                        {{ getFormattedCurrency(repair.cost) }}
                      </div>
                      <div class="text-xs text-gray-500">
                        {{ getFormattedDate(repair.createdAt) }}
                      </div>
                    </div>

                    <!-- Botones de acción -->
                    <div class="flex gap-2">
                      <button
                        (click)="onEditRepair(repair)"
                        class="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                      >
                        Editar
                      </button>
                      @if (repair.phone) {
                        <button
                          (click)="onViewPhone(repair.phone!.id)"
                          class="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100"
                        >
                          Ver Dispositivo
                        </button>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class RepairsListComponent implements OnInit {
  private router = inject(Router);
  private repairService = inject(RepairService);
  private toastr = inject(ToastrService);

  repairs = signal<Repair[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  // Referencias para usar en template
  RepairStatus = RepairStatus;
  repairStatusLabels = RepairStatusLabels;
  repairStatusColors = RepairStatusColors;

  ngOnInit() {
    this.loadAllRepairs();
  }

  private loadAllRepairs() {
    this.loading.set(true);
    this.repairService.getAllRepairs().pipe(
      take(1),
      tap((response) => {
        this.repairs.set(response.data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.error.set('Error al cargar las reparaciones');
        this.loading.set(false);
        console.error('Error cargando reparaciones:', err);
        this.toastr.error('No se pudieron cargar las reparaciones', 'Error');
        return of({ data: [], message: 'Error', statusCode: 500 });
      })
    ).subscribe();
  }

  onEditRepair(repair: Repair) {
    this.router.navigate(['/repair/edit', repair.id]);
  }

  onViewPhone(phoneId: string | null) {
    if (!phoneId) return;
    this.router.navigate(['/phone', phoneId, 'repairs']);
  }

  getRepairsByStatus(status: RepairStatus): number {
    return this.repairs().filter(repair => repair.status === status).length;
  }

  getFormattedDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getFormattedCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }
}
