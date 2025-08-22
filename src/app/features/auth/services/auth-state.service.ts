import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserInterface } from '@features/user/interfaces/user.interface';
import { UserService } from '@features/user/services/user.service';
import { catchError, of, Subject, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private userService = inject(UserService);

  // Signals para el estado
  private _user = signal<UserInterface | null>(null);
  private _token = signal<string | null>(null);
  private _isValidating = signal<boolean>(false);

  // Subject para trigger de validación
  private validateTrigger = new Subject<void>();

  // Public computed signals (readonly)
  user = computed(() => this._user());
  // isAuthenticated se deriva automáticamente de user y token
  isAuthenticated = computed(() => this._user() !== null && this._token() !== null);

  // Signal reactivo para validación automática
  private userProfileValidation = toSignal(
    this.validateTrigger.pipe(
      switchMap(() => {
        this._isValidating.set(true);
        return this.userService.getUserProfile().pipe(
          catchError(error => {
            console.log('Error validando token - El interceptor se encargará de limpiar si es 401');
            return of(null);
          })
        );
      })
    ),
    { initialValue: null }
  );

  constructor() {
    this.initializeFromStorage();
    this.setupValidationEffect();
  }

  /**
   * Effect que reacciona a cambios en userProfileValidation
   */
  private setupValidationEffect(): void {
    effect(() => {
      const response = this.userProfileValidation();

      if (response !== null && this._isValidating()) {
        this._isValidating.set(false);

        if (response?.data) {
          // Token válido, actualizar estado
          this._user.set(response.data);
          // isAuthenticated se actualiza automáticamente via computed
          localStorage.setItem('auth_user', JSON.stringify(response.data));
          console.log('Token válido, usuario autenticado');
        } else {
          // Token inválido, limpiar
          this.clearAuth();
        }
      }
    });
  }

  /**
   * Inicializar estado desde localStorage al cargar la app
   */
  private async initializeFromStorage(): Promise<void> {
    const storedUser = localStorage.getItem('auth_user');
    const storedToken = localStorage.getItem('auth_token');

    if (storedUser && storedToken) {
      try {
        const user = JSON.parse(storedUser);

        // Establecer user y token - isAuthenticated se actualiza automáticamente
        this._user.set(user);
        this._token.set(storedToken);

        // Trigger validation para verificar que el token sigue siendo válido
        this.validateTrigger.next();

      } catch (error) {
        console.error('Error parsing stored user data:', error);
        this.clearAuth();
      }
    }
  }

  /**
   * Establecer datos de autenticación después del login
   */
  setAuth(user: UserInterface, token: string): void {
    this._user.set(user);
    this._token.set(token);
    // isAuthenticated se actualiza automáticamente via computed

    // Guardar en localStorage
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }

  /**
   * Limpiar autenticación
   */
  clearAuth(): void {
    this._user.set(null);
    this._token.set(null);
    // isAuthenticated se actualiza automáticamente via computed

    // Limpiar localStorage
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
  }

  /**
   * Actualizar usuario (para cambios de perfil)
   */
  updateUser(user: UserInterface): void {
    this._user.set(user);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  /**
   * Obtener token para requests HTTP
   */
  getToken(): string | null {
    return this._token();
  }

  /**
   * Refrescar datos del usuario - usando toSignal reactivo
   */
  refreshUserData(): void {
    if (!this._token()) {
      return;
    }

    this.validateTrigger.next();
  }
}
