import { Routes } from '@angular/router';
import {roleGuard} from '@core/guards/role.guard';

export default [
  {
    path: '',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('@features/customer/components/customer-list/customer-list').then(c => c.CustomerList),
    title: 'Lista de Clientes'
  },
  {
    path: 'view/:id',
    canActivate: [roleGuard(['admin'])], // Agregado para consistencia
    loadComponent: () => import('@features/customer/components/customer-view/customer-view').then(c => c.CustomerViewComponent),
    title: 'Detalles del Cliente'
  },
  {
    path: 'create',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('./components/customer-form/customer-form.component').then(c => c.CustomerFormComponent),
    title: 'Crear Cliente'
  },
  {
    path: 'edit/:id',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('./components/customer-form/customer-form.component').then(c => c.CustomerFormComponent),
    title: 'Editar Cliente'
  },
  {
    path: ':customerId/phone/create',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('../phone/components/phone-form.component/phone-form.component').then(c => c.PhoneFormComponent),
    title: 'Agregar Dispositivo'
  },
  // {
  //   path: 'phone/edit/:id',
  //   canActivate: [roleGuard(['admin'])],
  //   loadComponent: () => import('./components/phone-edit/phone-edit.component').then(c => c.PhoneEditComponent),
  //   title: 'Editar Dispositivo'
  // },
  // {
  //   path: 'phone/:phoneId/repairs',
  //   canActivate: [roleGuard(['admin'])],
  //   loadComponent: () => import('./components/phone-repairs/phone-repairs.component').then(c => c.PhoneRepairsComponent),
  //   title: 'Reparaciones del Dispositivo'
  // },
  // {
  //   path: 'phone/:phoneId/repair/create',
  //   canActivate: [roleGuard(['admin'])],
  //   loadComponent: () => import('./components/repair-create/repair-create.component').then(c => c.RepairCreateComponent),
  //   title: 'Nueva Reparación'
  // },
  // {
  //   path: 'repairs',
  //   canActivate: [roleGuard(['admin'])],
  //   loadComponent: () => import('./components/repairs-list/repairs-list.component').then(c => c.RepairsListComponent),
  //   title: 'Lista de Reparaciones'
  // },
  // {
  //   path: 'repair/edit/:id',
  //   canActivate: [roleGuard(['admin'])],
  //   loadComponent: () => import('./components/repair-edit/repair-edit.component').then(c => c.RepairEditComponent),
  //   title: 'Editar Reparación'
  // }

] satisfies Routes;
