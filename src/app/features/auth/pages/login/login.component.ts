import {Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../services/auth.service';
import {Router} from '@angular/router';
import {catchError, finalize, of} from 'rxjs';
import {AuthStateService} from '@features/auth/services/auth-state.service';
import {LoginRequest} from '@features/auth/types/auth.types';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule

  ],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  // Inyectar AuthStateService para poder usar los signals
  authState = inject(AuthStateService);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  loginForm = this.fb.group({
    email: ['admin@phonerepair.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set(null);

      const credentials: LoginRequest = this.loginForm.value as LoginRequest;

      this.authService.login(credentials)
        .pipe(
          catchError(error => {
            let errorMsg = 'Ocurrió un error inesperado';

            if (error.status === 401) {
              errorMsg = 'Credenciales inválidas';
            } else if (error.error?.message) {
              errorMsg = error.error.message;
            }

            this.errorMessage.set(errorMsg);
            return of(null);
          }),
          finalize(() => this.isLoading.set(false))
        )
        .subscribe(response => {
          if (response) {
            console.log('Login successful:', response);
            // El AuthStateService ya guardó el usuario y token automáticamente
            this.router.navigate(['/user/dashboard']);
          }
        });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
