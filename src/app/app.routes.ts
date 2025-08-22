import { Routes } from '@angular/router';
import {authGuard} from '@core/guards/auth.guard';
import {guestGuard} from '@core/guards/guest.guard';
import {roleGuard} from '@core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login.component').then(c => c.LoginComponent),
  },
  {
    path: 'user',
    canActivate: [authGuard],
    loadChildren: () => import('./features/user/user.router').then(c => c.default)
  },
  {
    path:'customers',
    canActivate: [authGuard, roleGuard(['admin'])],
    loadChildren: () => import('./features/customer/customer.router').then(c => c.default)
  },

  // 404 - siempre al final
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component').then(c => c.NotFoundComponent)
  }
];
