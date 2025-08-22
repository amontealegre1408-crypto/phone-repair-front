import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import {AuthStateService} from '@features/auth/services/auth-state.service';


export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authState = inject(AuthStateService);
    const router = inject(Router);

    const user = authState.user();

    // Verificar autenticación primero
    if (!authState.isAuthenticated()) {
      router.navigate(['/login']);
      return false;
    }

    // Verificar si el usuario tiene el rol requerido
    if (user && allowedRoles.includes(user.role)) {
      return true;
    }

    // Si no tiene el rol, redirigir a una página de "sin permisos"
    router.navigate(['/unauthorized']);
    return false;
  };
};
