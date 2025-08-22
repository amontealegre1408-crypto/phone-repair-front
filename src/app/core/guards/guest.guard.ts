import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import {AuthStateService} from '@features/auth/services/auth-state.service';


export const guestGuard: CanActivateFn = (route, state) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  // Si ya está autenticado, redirigir al dashboard
  if (authState.isAuthenticated()) {
    router.navigate(['/user/dashboard']);
    return false;
  }

  // Si no está autenticado, permitir acceso (login, register, etc.)
  return true;
};
