import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {PhoneService} from '@features/phone/services/phone.service';
import {CustomerService} from '@features/customer/services/customer.service';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {CreatePhoneDto, Phone} from '@features/phone/interfaces/phone.interface';
import {Customer} from '@features/customer/interfaces/customer.interface';
import {catchError, finalize, of, forkJoin} from 'rxjs';
import {Location} from '@angular/common';

@Component({
  selector: 'app-phone-form',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './phone-form.component.html',
  styles: ``
})
export class PhoneFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private phoneService = inject(PhoneService);
  private customerService = inject(CustomerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);
  private location = inject(Location); // Para navegación hacia atrás

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  currentPhone = signal<Phone | null>(null);
  customers = signal<Customer[]>([]);

  // Computed para determinar si es modo edición - funciona con ambas estructuras de ruta
  isEditMode = computed(() => {
    const phoneId = this.route.snapshot.paramMap.get('id') || this.route.snapshot.paramMap.get('phoneId');
    return !!phoneId;
  });

  // Patrón para IMEI (15 dígitos)
  imeiPattern = /^\d{15}$/;

  phoneForm = this.fb.group({
    brand: ['', [Validators.required, Validators.minLength(2)]],
    model: ['', [Validators.required, Validators.minLength(2)]],
    imei: ['', [Validators.required, Validators.pattern(this.imeiPattern)]],
    color: ['', [Validators.required]],
    notes: [''],
    customerId: ['', [Validators.required]]
  });

  // Signals para navegación
  private returnUrl = signal<string>('/phones'); // default
  private customerIdFromRoute = signal<string | null>(null);

  ngOnInit() {
    this.detectRouteContext();
    this.loadInitialData();
  }

  private detectRouteContext(): void {
    const url = this.router.url;
    console.log('URL actual:', url); // Para debug

    // Detectar si viene de customer detail: /customers/ID/phone/create o /customers/ID/phone/edit/phoneId
    const customerRouteMatch = url.match(/\/customers\/([a-f0-9-]+)\/phone\/(create|edit)/);

    if (customerRouteMatch) {
      // Viene desde customer detail
      const customerId = customerRouteMatch[1];
      this.customerIdFromRoute.set(customerId);
      this.returnUrl.set(`/customers/${customerId}/view`); // o la ruta que uses para customer detail

      // Pre-seleccionar customer en modo creación
      if (!this.isEditMode()) {
        this.phoneForm.patchValue({
          customerId: customerId
        });
      }
    } else {
      // Viene desde phones list general: /phones/create o /phones/edit/id
      this.returnUrl.set('/phones');
    }

    console.log('Return URL:', this.returnUrl()); // Para debug
    console.log('Customer ID from route:', this.customerIdFromRoute()); // Para debug
  }

  private loadInitialData() {
    this.isLoading.set(true);

    // Cargar clientes primero
    const customers$ = this.customerService.getAllCustomers();

    if (this.isEditMode()) {
      // Si es modo edición, cargar también los datos del teléfono
      // Obtener phoneId de ambas posibles estructuras de ruta
      const phoneId = this.route.snapshot.paramMap.get('id') || this.route.snapshot.paramMap.get('phoneId');
      const phone$ = this.phoneService.getPhoneById(phoneId!);

      forkJoin({
        customers: customers$,
        phone: phone$
      })
        .pipe(
          catchError(error => {
            this.errorMessage.set('Error al cargar los datos');
            return of({ customers: null, phone: null });
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(({ customers, phone }) => {
          if (customers?.data) {
            this.customers.set(customers.data);
          }

          if (phone?.data) {
            this.currentPhone.set(phone.data);
            this.phoneForm.patchValue({
              brand: phone.data.brand,
              model: phone.data.model,
              imei: phone.data.imei,
              color: phone.data.color,
              notes: phone.data.notes,
              customerId: phone.data.customerId
            });
          }
        });
    } else {
      // Solo cargar clientes para modo creación
      customers$
        .pipe(
          catchError(error => {
            this.errorMessage.set('Error al cargar los clientes');
            return of(null);
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(response => {
          if (response?.data) {
            this.customers.set(response.data);
          }
        });
    }
  }

  onSubmit(): void {
    this.phoneForm.markAllAsTouched();

    if (this.phoneForm.valid) {
      this.isLoading.set(true);
      const formValue = this.phoneForm.value;

      const phoneData: CreatePhoneDto = {
        brand: formValue.brand!,
        model: formValue.model!,
        imei: formValue.imei!,
        color: formValue.color!,
        notes: formValue.notes || '',
        customerId: formValue.customerId!
      };

      const request$ = this.isEditMode()
        ? this.phoneService.updatePhone(this.currentPhone()!.id, phoneData)
        : this.phoneService.createPhone(phoneData);

      request$
        .pipe(
          catchError(error => {
            let errorMsg = 'Ocurrió un error inesperado';
            if (error.status === 400) {
              errorMsg = 'Datos inválidos. Verifique la información ingresada.';
            } else if (error.status === 409) {
              errorMsg = 'El IMEI ya está registrado.';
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
              ? 'Teléfono actualizado exitosamente'
              : 'Teléfono registrado exitosamente';

            this.toastr.success(successMessage);

            setTimeout(() => {
              this.location.back(); // Regresa a donde vino
            }, 1500);
          }
        });
    } else {
      this.errorMessage.set('Por favor complete todos los campos correctamente');
    }
  }

  resetForm(): void {
    this.phoneForm.reset();
  }

  clearMessages(): void {
    this.errorMessage.set(null);
  }

  onCancel(): void {
    this.location.back(); // Regresa a la página anterior
  }

  hasFieldError(fieldName: string, errorType: string): boolean {
    const field = this.phoneForm.get(fieldName);
    return !!(field?.hasError(errorType) && field?.touched);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.phoneForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  getCustomerDisplayName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`;
  }
}
