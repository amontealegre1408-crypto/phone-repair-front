import { Routes } from '@angular/router';
import {roleGuard} from '@core/guards/role.guard';
import {authGuard} from '@core/guards/auth.guard';

export default [
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('@features/user/components/user-dashboard/user-dashboard').then(c => c.UserDashboard),
  },
  {
    path: 'users-list',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () =>
      import('@features/user/components/user-list/user-list').then(
        (m) => m.UserList
      ),
  },
  {
    path:'user-create',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () =>
      import('@features/user/components/user-form/user-form.component').then(
        (m) => m.UserFormComponent
      ),
  },
  {
    path: 'user-edit/:id',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () =>
      import('@features/user/components/user-form/user-form.component').then(
        (m) => m.UserFormComponent
      ),
    title: 'Editar Usuario'
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('@features/user/components/user-profile/user-profile').then((m) => m.UserProfile),
  },

] satisfies Routes;
