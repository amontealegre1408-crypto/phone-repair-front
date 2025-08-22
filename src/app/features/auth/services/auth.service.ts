import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthStateService } from './auth-state.service';
import { LoginRequest, LoginResponse } from '../types/auth.types';
import { environment } from '@environments/environment';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private authState = inject(AuthStateService);
  private router = inject(Router);

  private readonly API_URL = environment.API_URL;

  /**
   * Login de usuario
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/v1/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.data) {
            // Guardar en el estado
            this.authState.setAuth(response.data.user, response.data.token);
          }
        })
      );
  }

  /**
   * Registrar un nuevo usuario
   */
  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/v1/auth/register`, userData).pipe(
      tap(response => {
        return response;
      })
    );
  }

  /**
   * Logout del usuario
   */
  logout(): void {
    // Opcional: llamar al backend para invalidar el token
    // this.http.post(`${this.API_URL}/auth/logout`, {}).subscribe();

    this.authState.clearAuth();
    this.router.navigate(['/login']);
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    return this.authState.user();
  }

  /**
   * Refresh token (opcional)
   */
  refreshToken(): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/refresh`, {});
  }
}
