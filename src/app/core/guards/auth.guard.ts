import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {AuthStateService} from '@features/auth/services/auth-state.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  console.log('AuthGuard - isAuthenticated:', authState.isAuthenticated());

  // Verificar si está autenticado y el token no está expirado
  if (authState.isAuthenticated() ) {
    return true;
  }

  console.log('AuthGuard - Redirigiendo a login...');

  // Limpiar estado antes de redirigir
  authState.clearAuth();

  // Redirigir al login (cambié '' por '/login')
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url }
  });

  return false;
};
