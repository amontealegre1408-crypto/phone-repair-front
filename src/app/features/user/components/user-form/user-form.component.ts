import {Component, computed, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {catchError, finalize, of} from 'rxjs';
import {AuthService} from '@features/auth/services/auth.service';
import {ToastrService} from 'ngx-toastr';
import {UpdateUserDto, UserInterface} from '@features/user/interfaces/user.interface';
import {UserService} from '@features/user/services/user.service';
import {RoleEnum} from '@features/user/enum/role.enum';

export interface RegisterRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: string;
}

@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  currentUser = signal<UserInterface| null>(null);
  showPasswordFieldsSignal = signal(false);

  // Computed para determinar si es modo edición
  isEditMode = computed(() => !!this.route.snapshot.paramMap.get('id'));

  // Computed para mostrar campos de contraseña
  showPasswordFields = computed(() => !this.isEditMode() || this.showPasswordFieldsSignal());

  roles = [
    { value: 'admin', label: 'Administrador' },
    { value: 'manager', label: 'Manager' },
  ];

  userForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    password: [''],
    confirmPassword: [''],
    role: [RoleEnum.MANAGER, [Validators.required]]
  });

  ngOnInit() {
    if (this.isEditMode()) {
      this.loadUserData();
      // En modo edición, la contraseña no es requerida
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('confirmPassword')?.clearValidators();
    } else {
      // En modo creación, la contraseña es requerida
      this.setPasswordValidators();
    }
  }

  private loadUserData() {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.isLoading.set(true);
      // Aquí harías la petición para obtener los datos del usuario
      this.userService.getUserById(userId)
        .pipe(
          catchError(error => {
            this.errorMessage.set('Error al cargar los datos del usuario');
            return of(null);
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(response => {
          if (response?.data) {
            this.currentUser.set(response.data);
            this.userForm.patchValue({
              email: response.data.email,
              firstName: response.data.firstName,
              lastName: response.data.lastName,
              role: response.data.role
            });
          }
        });
    }
  }

  private setPasswordValidators() {
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('confirmPassword')?.setValidators([Validators.required]);
    this.userForm.get('password')?.updateValueAndValidity();
    this.userForm.get('confirmPassword')?.updateValueAndValidity();
  }

  togglePasswordFields() {
    this.showPasswordFieldsSignal.set(!this.showPasswordFieldsSignal());

    if (this.showPasswordFieldsSignal()) {
      this.setPasswordValidators();
    } else {
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('confirmPassword')?.clearValidators();
      this.userForm.patchValue({ password: '', confirmPassword: '' });
    }
  }

  passwordsMatch(): boolean {
    if (!this.showPasswordFields()) return true;

    const password = this.userForm.get('password')?.value || '';
    const confirmPassword = this.userForm.get('confirmPassword')?.value || '';
    return password === confirmPassword;
  }

  passwordMismatch(): boolean {
    if (!this.showPasswordFields()) return false;

    const confirmPasswordControl = this.userForm.get('confirmPassword');
    if (!confirmPasswordControl) return false;
    return confirmPasswordControl.touched && !this.passwordsMatch() &&
      (confirmPasswordControl.value?.length ?? 0) > 0;
  }

  isFormValid(): boolean {
    return this.userForm.valid && this.passwordsMatch();
  }

  onSubmit(): void {
    this.userForm.markAllAsTouched();

    if (this.isFormValid()) {
      this.isLoading.set(true);
      const formValue = this.userForm.value;

      const userData: UpdateUserDto = {
        email: formValue.email!,
        firstName: formValue.firstName!,
        lastName: formValue.lastName!,
        role: formValue.role!
      };

      // Solo incluir contraseña si se está cambiando
      if (this.showPasswordFields() && formValue.password) {
        userData.password = formValue.password;
      }

      const request$ = this.isEditMode()
        ? this.userService.updateUser(this.currentUser()!.id, userData)
        : this.authService.register(userData);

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
              ? 'Usuario actualizado exitosamente'
              : 'Usuario registrado exitosamente';

            this.toastr.success(successMessage);

            setTimeout(() => {
              this.router.navigate(['/user/users-list']);
            }, 1500);
          }
        });
    }
  }

  resetForm(): void {
    this.userForm.reset();
    this.userForm.patchValue({ role: RoleEnum.MANAGER });
    this.showPasswordFieldsSignal.set(false);
  }

  clearMessages(): void {
    this.errorMessage.set(null);
  }

  onCancel(): void {
    this.router.navigate(['/user/users-list']);
  }

  hasFieldError(fieldName: string, errorType: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field?.hasError(errorType) && field?.touched);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }
}
