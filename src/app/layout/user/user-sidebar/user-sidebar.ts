import { Component, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {AuthStateService} from '@features/auth/services/auth-state.service';

interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  requiredRoles: string[]; // Roles que pueden ver este item
}

@Component({
  selector: 'app-user-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="h-full bg-white border-r border-gray-200 shadow-sm">
      <div class="p-4 lg:p-6">
        <!-- User info section -->
        <div class="mb-6 pb-4 border-b border-gray-200">
          @if (currentUser(); as user) {
            <div class="flex items-center space-x-3">
              <!-- Avatar -->
              <div class="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <span class="text-white font-semibold text-sm">
                  {{ getUserInitials(user) }}
                </span>
              </div>

              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ user.firstName }} {{ user.lastName }}
                </p>
                <p class="text-xs text-gray-500 truncate capitalize">
                  {{ user.role }}
                </p>
              </div>
            </div>
          }
        </div>

        <!-- Navigation items -->
        <div class="space-y-1">
          @for (item of visibleMenuItems(); track item.id) {
            <a
              [routerLink]="item.route"
              routerLinkActive="bg-blue-50 text-blue-700 border-r-2 border-blue-600"
              class="group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-all duration-200 text-gray-600"
              [class]="'hover:pl-4'"
            >
              <!-- Icon -->
              <span class="mr-3 text-lg group-hover:scale-110 transition-transform duration-200">
                {{ item.icon }}
              </span>

              <!-- Label -->
              <span class="flex-1">{{ item.label }}</span>

              <!-- Active indicator -->
              <div class="w-2 h-2 rounded-full bg-blue-600 opacity-0 group-[.router-link-active]:opacity-100 transition-opacity duration-200"></div>
            </a>
          }
        </div>

        <!-- Role indicator -->
        @if (currentUser(); as user) {
          <div class="mt-6 pt-4 border-t border-gray-200">
            <div class="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">
              Current Role
            </div>
            <div class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
              {{ user.role }}
            </div>
          </div>
        }
      </div>
    </nav>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class UserSidebar {
  private authState = inject(AuthStateService);

  // Computed para obtener el usuario actual
  currentUser = computed(() => this.authState.user());

  // Definición de todos los items del menú con sus roles requeridos (solo admin y manager)
  private menuItems: SidebarItem[] = [
    {
      id: 'users',
      label: 'Users Management',
      icon: '👥',
      route: '/user/users-list',
      requiredRoles: ['admin'] // Solo admin puede gestionar usuarios
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: '🏢',
      route: '/customers',
      requiredRoles: ['admin', 'manager'] // Admin y manager pueden ver clientes
    },
    {
      id: 'phones',
      label: 'Phone Inventory',
      icon: '📱',
      route: '/user/phones',
      requiredRoles: ['admin', 'manager'] // Admin y manager manejan inventario
    },
    {
      id: 'repairs',
      label: 'Repair Orders',
      icon: '🔧',
      route: '/user/repairs',
      requiredRoles: ['admin', 'manager'] // Ambos roles pueden ver reparaciones
    }
  ];

  // Computed que filtra los items basándose en el rol del usuario
  visibleMenuItems = computed(() => {
    const user = this.currentUser();
    if (!user || !user.role) {
      return [];
    }

    return this.menuItems.filter(item =>
      item.requiredRoles.includes(user.role)
    );
  });

  // Helper method para obtener las iniciales del usuario
  getUserInitials(user: any): string {
    const firstInitial = user.firstName ? user.firstName.charAt(0).toUpperCase() : '';
    const lastInitial = user.lastName ? user.lastName.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial;
  }
}
