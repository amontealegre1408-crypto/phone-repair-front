import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {CustomerService} from '@features/customer/services/customer.service';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {CreateCustomerDto, Customer} from '@features/customer/interfaces/customer.interface';
import {catchError, finalize, of} from 'rxjs';





@Component({
  selector: 'app-customer-form',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './customer-form.component.html',
  styles: ``
})
export class CustomerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private customerService = inject(CustomerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  currentCustomer = signal<Customer | null>(null);

  // Computed para determinar si es modo edición
  isEditMode = computed(() => !!this.route.snapshot.paramMap.get('id'));

  // Patrón para teléfonos colombianos
  phonePattern = /^(\+57\s?)?(3\d{2}|[1-8]\d{1})\s?\d{3}\s?\d{4}$/;

  customerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
    address: ['', [Validators.required, Validators.minLength(10)]]
  });

  ngOnInit() {
    if (this.isEditMode()) {
      this.loadCustomerData();
    }
  }

  private loadCustomerData() {
    const customerId = this.route.snapshot.paramMap.get('id');
    if (customerId) {
      this.isLoading.set(true);

      this.customerService.getCustomerById(customerId)
        .pipe(
          catchError(error => {
            this.errorMessage.set('Error al cargar los datos del cliente');
            return of(null);
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(response => {
          if (response?.data) {
            this.currentCustomer.set(response.data);
            this.customerForm.patchValue({
              firstName: response.data.firstName,
              lastName: response.data.lastName,
              email: response.data.email,
              phone: response.data.phone,
              address: response.data.address
            });
          }
        });
    }
  }

  onSubmit(): void {
    this.customerForm.markAllAsTouched();

    if (this.customerForm.valid) {
      this.isLoading.set(true);
      const formValue = this.customerForm.value;

      const customerData: CreateCustomerDto = {
        firstName: formValue.firstName!,
        lastName: formValue.lastName!,
        email: formValue.email!,
        phone: formValue.phone!,
        address: formValue.address!
      };

      const request$ = this.isEditMode()
        ? this.customerService.updateCustomer(this.currentCustomer()!.id, customerData)
        : this.customerService.createCustomer(customerData);

      request$
        .pipe(
          catchError(error => {
            let errorMsg = 'Ocurrió un error inesperado';
            if (error.status === 400) {
              errorMsg = 'Datos inválidos. Verifique la información ingresada.';
            } else if (error.status === 409) {
              errorMsg = 'El email ya está registrado.';
            } else if (error.error?.message) {
              errorMsg = error.error.message;
            }
            this.errorMessage.set(errorMsg);
            return of(null);
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(response => {
          if (response?.data) {
            const successMessage = this.isEditMode()
              ? 'Cliente actualizado exitosamente'
              : 'Cliente creado exitosamente';

            this.toastr.success(successMessage);

            setTimeout(() => {
              this.router.navigate(['/customers']);
            }, 1500);
          }
        });
    } else {
      this.errorMessage.set('Por favor complete todos los campos correctamente');
    }
  }

  resetForm(): void {
    this.customerForm.reset();
  }

  clearMessages(): void {
    this.errorMessage.set(null);
  }

  onCancel(): void {
    this.router.navigate(['/customers']);
  }

  hasFieldError(fieldName: string, errorType: string): boolean {
    const field = this.customerForm.get(fieldName);
    return !!(field?.hasError(errorType) && field?.touched);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.customerForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }
}
