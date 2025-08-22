import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RepairService } from '@features/repair/services/repair.service';
import { CustomerService } from '@features/customer/services/customer.service';
import { ToastrService } from 'ngx-toastr';
import {
  Repair,
  RepairStatus,
  RepairStatusLabels,
  RepairStatusColors
} from '@features/repair/interfaces/repair.interface';
import { Customer } from '@features/customer/interfaces/customer.interface';
import { take, tap, catchError } from 'rxjs/operators';
import {forkJoin, of} from 'rxjs';
import {Phone} from '@features/phone/interfaces/phone.interface';

@Component({
  selector: 'app-phone-repairs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './phone-repairs.component.html'
})
export class PhoneRepairsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private repairService = inject(RepairService);
  private customerService = inject(CustomerService);
  private toastr = inject(ToastrService);

  repairs = signal<Repair[]>([]);
  phone = signal<Phone | null>(null);
  customer = signal<Customer | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  phoneId = signal<string>('');

  // Referencias a enums para usar en template
  repairStatusLabels = RepairStatusLabels;
  repairStatusColors = RepairStatusColors;

  ngOnInit() {
    const phoneId = this.route.snapshot.paramMap.get('phoneId');
    if (phoneId) {
      this.phoneId.set(phoneId);
      this.loadPhoneAndRepairs(phoneId);
    } else {
      this.router.navigate(['/customers']);
    }
  }

  private loadPhoneAndRepairs(phoneId: string) {
    this.loading.set(true);

    // Cargar reparaciones y información del teléfono en paralelo
    forkJoin({
      repairs: this.repairService.getRepairsByPhone(phoneId),
      // Nota: necesitarías un método getPhoneById en el CustomerService
      // phone: this.customerService.getPhoneById(phoneId)
    }).pipe(
      take(1),
      tap((response) => {
        this.repairs.set(response.repairs.data);
        // this.phone.set(response.phone.data);
        // this.customer.set(response.phone.data.customer);
        this.loading.set(false);
      }),
      catchError(err => {
        this.error.set('Error al cargar las reparaciones');
        this.loading.set(false);
        console.error('Error cargando reparaciones:', err);
        this.toastr.error('No se pudieron cargar las reparaciones', 'Error');

        setTimeout(() => {
          this.router.navigate(['/customers']);
        }, 3000);

        return of(null);
      })
    ).subscribe();

    // Mientras tanto, solo cargar reparaciones
    this.repairService.getRepairsByPhone(phoneId).pipe(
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

  onCreateRepair() {
    this.router.navigate(['/phone', this.phoneId(), 'repair', 'create']);
  }

  onEditRepair(repair: Repair) {
    this.router.navigate(['/repair/edit', repair.id]);
  }

  onDeleteRepair(repair: Repair) {
    const confirmMessage = `¿Estás seguro de eliminar la reparación "${repair.description}"?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    this.repairService.deleteRepair(repair.id).pipe(
      take(1),
      tap(() => {
        // Actualizar la lista eliminando la reparación
        const updatedRepairs = this.repairs().filter(r => r.id !== repair.id);
        this.repairs.set(updatedRepairs);
        this.toastr.success('Reparación eliminada exitosamente', 'Éxito');
      }),
      catchError(err => {
        console.error('Error eliminando reparación:', err);
        this.toastr.error('Error al eliminar la reparación', 'Error');
        return of(null);
      })
    ).subscribe();
  }

  onUpdateStatus(repair: Repair, newStatus: RepairStatus) {
    this.repairService.updateRepairStatus(repair.id, newStatus).pipe(
      take(1),
      tap((response) => {
        // Actualizar la reparación en la lista
        const updatedRepairs = this.repairs().map(r =>
          r.id === repair.id ? { ...r, status: newStatus } : r
        );
        this.repairs.set(updatedRepairs);
        this.toastr.success('Estado actualizado exitosamente', 'Éxito');
      }),
      catchError(err => {
        console.error('Error actualizando estado:', err);
        this.toastr.error('Error al actualizar el estado', 'Error');
        return of(null);
      })
    ).subscribe();
  }

  getTotalCost(): number {
    return this.repairs().reduce((total, repair) => total + repair.cost, 0);
  }

  getRepairsByStatus(status: RepairStatus): number {
    return this.repairs().filter(repair => repair.status === status).length;
  }

  getFormattedDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getFormattedCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }

  goBack() {
    // Idealmente, deberías navegar de vuelta al cliente
    this.router.navigate(['/customers']);
  }
}
