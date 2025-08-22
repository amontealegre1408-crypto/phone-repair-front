import {Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {CommonModule, DatePipe} from '@angular/common';
import {CustomerService} from '@features/customer/services/customer.service';
import {ToastrService} from 'ngx-toastr';
import {Customer} from '@features/customer/interfaces/customer.interface';
import {take, tap, catchError, finalize} from 'rxjs/operators';
import {of} from 'rxjs';
import {Phone} from '@features/phone/interfaces/phone.interface';

@Component({
  selector: 'app-customer-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './customer-view.html',
})
export class CustomerViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private customerService = inject(CustomerService);
  private toastr = inject(ToastrService);

  customer = signal<Customer | null>(null);
  phones = signal<Phone[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  customerId = signal<string>('');

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.customerId.set(id);
      this.loadCustomerDetails(id);
    } else {
      this.router.navigate(['/customers']);
    }
  }

  private loadCustomerDetails(id: string) {
    this.loading.set(true);
    this.customerService.getCustomerById(id).pipe(
      take(1),
      tap((response) => {
        this.customer.set(response.data);
        this.phones.set(response.data.phones || []);
        this.loading.set(false);
      }),
      catchError(err => {
        this.error.set('Error al cargar los detalles del cliente');
        this.loading.set(false);
        console.error('Error cargando cliente:', err);
        this.toastr.error('No se pudo cargar la información del cliente', 'Error');

        // Redirect to customers list after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/customers']);
        }, 3000);

        return of(null);
      })
    ).subscribe();
  }

  onEditCustomer() {
    this.router.navigate(['/customers/edit', this.customerId()]);
  }

  onDeleteCustomer() {
    const customer = this.customer();
    if (!customer) return;

    const confirmMessage = `¿Estás seguro de eliminar al cliente "${customer.firstName} ${customer.lastName}"? Esta acción eliminará también todos sus teléfonos y reparaciones.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    this.customerService.deleteCustomer(customer.id).pipe(
      take(1),
      tap(() => {
        this.toastr.success('Cliente eliminado exitosamente', 'Éxito');
        this.router.navigate(['/customers']);
      }),
      catchError(err => {
        console.error('Error eliminando cliente:', err);
        this.toastr.error('Error al eliminar el cliente', 'Error');
        return of(null);
      })
    ).subscribe();
  }

  onAddPhone() {
    this.router.navigate(['/customers', this.customerId(), 'phone', 'create']);
  }

  onViewPhoneRepairs(phoneId: string) {
    this.router.navigate(['/phone', phoneId, 'repairs']);
  }

  onAddRepairToPhone(phoneId: string) {
    this.router.navigate(['/phone', phoneId, 'repair', 'create']);
  }

  onEditPhone(phone: Phone) {
    this.router.navigate(['/phone/edit', phone.id]);
  }

  onDeletePhone(phone: Phone) {
    const confirmMessage = `¿Estás seguro de eliminar el teléfono "${phone.brand} ${phone.model}"? Esta acción eliminará también todas sus reparaciones.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    // Aquí llamarías al servicio para eliminar el teléfono
    // this.phoneService.deletePhone(phone.id).pipe(...)
    console.log('Eliminar teléfono:', phone);
    this.toastr.info('Funcionalidad de eliminar teléfono pendiente de implementar');
  }

  getCustomerFullName(): string {
    const customer = this.customer();
    return customer ? `${customer.firstName} ${customer.lastName}` : '';
  }

  getFormattedDate(dateString: string): string {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goBack() {
    this.router.navigate(['/customers']);
  }
}
