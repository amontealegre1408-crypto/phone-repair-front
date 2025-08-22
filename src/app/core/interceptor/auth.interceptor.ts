import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStateService } from '../../features/auth/services/auth-state.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);
  const token = authState.getToken();

  // Si hay token y no es una request de login, agregar Authorization header
  let authReq = req;
  if (token && !req.url.includes('/auth/login')) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }

  return next(authReq).pipe(
    catchError((error) => {
      // Si es 401 (token expirado) o 403 (sin permisos)
      if (error.status === 401 || error.status === 403) {
        console.log('Token expirado o sin permisos, limpiando estado...');

        // Limpiar el estado de autenticación
        authState.clearAuth();

        // Redirigir al login
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
