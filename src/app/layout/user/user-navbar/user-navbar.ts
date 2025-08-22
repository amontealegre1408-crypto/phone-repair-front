import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@features/auth/services/auth.service';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-user-navbar',
  standalone: true,
  imports: [RouterLink, NgOptimizedImage],
  template: `
    <nav class="bg-white/95 backdrop-blur-sm shadow-lg border-b border-slate-200 w-full sticky top-0 z-50">
      <div class="w-full flex items-center justify-between px-4 py-3 lg:px-8 xl:px-12 2xl:px-16">
        <!-- LOGO -->
        <a
          routerLink="/"
          class="flex items-center gap-3 group hover:scale-105 transition-transform duration-200 mr-auto lg:mr-0"
        >
          <div class="relative">
            <img
              ngSrc="/logo.svg"
              alt="Logo"
              priority
              class="h-10 w-auto drop-shadow-sm group-hover:drop-shadow-md transition-all duration-200"
              height="245"
              width="244"
            />
          </div>
          <span class="font-bold text-slate-800 text-xl hidden sm:block lg:text-2xl xl:text-2xl group-hover:text-blue-600 transition-colors duration-200">
            Repair
          </span>
        </a>

        <!-- Botón hamburguesa -->
        <button
          (click)="toggleMenu()"
          class="lg:hidden relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
          [attr.aria-expanded]="isOpen()"
          aria-label="Toggle navigation menu"
        >
          <div class="relative w-6 h-6">
            <!-- Hamburger icon -->
            @if (!isOpen()) {
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="absolute inset-0 w-6 h-6 animate-in fade-in duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            }
            <!-- Close icon -->
            @if (isOpen()) {
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="absolute inset-0 w-6 h-6 animate-in fade-in duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            }
          </div>
        </button>

        <!-- Links escritorio -->
        <ul class="hidden lg:flex items-center gap-3 xl:gap-4 2xl:gap-6 text-slate-700 ml-auto">
          <li>
            <a
              routerLink="/user/profile"
              class="flex items-center gap-2 xl:gap-3 px-4 xl:px-6 py-2 xl:py-3 rounded-xl text-sm xl:text-base font-medium hover:bg-slate-100 hover:text-slate-900 transition-all duration-200 group"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-slate-500 group-hover:text-blue-500 transition-colors duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
              <span>Account</span>
            </a>
          </li>
          <li>
            <button
              (click)="logout()"
              class="flex items-center gap-2 xl:gap-3 px-4 xl:px-6 py-2 xl:py-3 rounded-xl text-sm xl:text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 group"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 group-hover:text-red-700 transition-colors duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="m16 17 5-5-5-5"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 12H9"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              </svg>
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>

      <!-- Menú móvil con nuevo control flow -->
      @if (isOpen()) {
        <div class="lg:hidden bg-white/95 backdrop-blur-sm border-t border-slate-200 animate-in slide-in-from-top duration-300">
          <div class="w-full px-4 xl:px-8 2xl:px-12">
            <ul class="flex flex-col py-4 space-y-1">
              <li>
                <a
                  routerLink="/user/profile"
                  (click)="closeMenu()"
                  class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 font-medium hover:bg-slate-100 hover:text-slate-900 transition-all duration-200 group"
                >
                  <div class="p-1 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="1.5"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  </div>
                  <span>Account</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-4 w-4 ml-auto text-slate-400 group-hover:text-slate-600 transition-colors duration-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                  </svg>
                </a>
              </li>

              <li class="pt-2 border-t border-slate-200">
                <button
                  (click)="logout()"
                  class="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 font-medium hover:bg-red-50 hover:text-red-700 transition-all duration-200 group w-full text-left"
                >
                  <div class="p-1 rounded-lg bg-red-50 group-hover:bg-red-100 transition-colors duration-200">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-5 w-5 text-red-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="m16 17 5-5-5-5"/>
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12H9"/>
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    </svg>
                  </div>
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      }
    </nav>
  `,
})
export class UserNavbar {
  private authService = inject(AuthService);
  isOpen = signal(false);

  toggleMenu() {
    this.isOpen.update(v => !v);
  }

  closeMenu() {
    this.isOpen.set(false);
  }

  logout() {
    this.authService.logout();
    this.closeMenu(); // Cerrar menú después del logout
    console.log('Logout clicked');
  }
}
