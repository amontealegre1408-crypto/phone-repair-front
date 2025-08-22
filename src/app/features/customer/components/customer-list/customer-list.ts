import {Component, inject, OnInit, signal} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {take, tap} from 'rxjs/operators';
import {catchError, finalize, of} from 'rxjs';
import {CustomerService} from '@features/customer/services/customer.service';
import {Customer} from '@features/customer/interfaces/customer.interface';

@Component({
  selector: 'app-customer-list',
  imports: [
    RouterLink
  ],
  templateUrl: './customer-list.html',
  styles: ``
})
export class CustomerList implements OnInit {
  private customerService = inject(CustomerService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  customers = signal<Customer[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  isDeleting = signal<string | null>(null);

  ngOnInit() {
    this.loadCustomers();
  }

  private loadCustomers() {
    this.loading.set(true);
    this.customerService.getAllCustomers().pipe(
      take(1),
      tap((response) => {
        this.customers.set(response.data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.error.set('Error al cargar clientes');
        this.loading.set(false);
        console.error('Error cargando clientes:', err);
        this.toastr.error('Error al cargar la lista de clientes', 'Error');
        return of({ data: [], message: 'Error', statusCode: 500 });
      })
    ).subscribe();
  }

  // Método de eliminación
  onDelete(customerId: string, customerName?: string) {
    const confirmMessage = customerName
      ? `¿Estás seguro de eliminar al cliente "${customerName}"?`
      : '¿Estás seguro de eliminar este cliente?';

    if (!confirm(confirmMessage)) {
      return;
    }

    // Limpiar mensajes anteriores
    this.clearMessages();

    // Marcar como eliminando
    this.isDeleting.set(customerId);

    this.customerService.deleteCustomer(customerId).pipe(
      take(1),
      tap((response) => {
        // Actualizar la lista de clientes (remover el eliminado)
        const updatedCustomers = this.customers().filter(customer => customer.id !== customerId);
        this.customers.set(updatedCustomers);

        // Mostrar mensaje de éxito
        const message = response?.data?.message || 'Cliente eliminado exitosamente';
        this.toastr.success(message, 'Éxito');
      }),
      catchError(err => {
        // Manejo de errores más específico
        let errorMessage = 'Error al eliminar cliente';

        if (err.status === 404) {
          errorMessage = 'Cliente no encontrado';
        } else if (err.status === 403) {
          errorMessage = 'No tienes permisos para eliminar este cliente';
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        }

        this.error.set(errorMessage);
        this.toastr.error(errorMessage, 'Error');
        console.error('Error eliminando cliente:', err);
        return of(null);
      }),
      finalize(() => {
        // Limpiar estado de loading
        this.isDeleting.set(null);

        // Auto-limpiar mensajes después de 5 segundos
        setTimeout(() => this.clearMessages(), 5000);
      })
    ).subscribe();
  }

  // Método para limpiar mensajes
  clearMessages(): void {
    this.error.set(null);
  }

  onEdit(customer: Customer) {
    this.router.navigate(['/customers/edit', customer.id]);
  }

  onView(customer: Customer) {
    this.router.navigate(['customers/view/', customer.id]);
  }

  // Método helper para obtener el nombre completo del cliente
  getCustomerFullName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`;
  }

  // Método helper para contar teléfonos del cliente
  getPhonesCount(customer: Customer): number {
    return customer.phones?.length || 0;
  }
}
