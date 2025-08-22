import {Component, inject, OnInit, signal, computed} from '@angular/core';
import {UserInterface} from '@features/user/interfaces/user.interface';
import {UserService} from '@features/user/services/user.service';
import {DatePipe, NgClass} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {take, tap, debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {catchError, finalize, of, Subject} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {FormsModule} from '@angular/forms';
import {PaginationParams} from '@shared/interfaces/pagination.interface';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    NgClass,
    RouterLink,
    DatePipe,
    FormsModule
  ],
  templateUrl: './user-list.html'
})
export class UserList implements OnInit {
  private userService = inject(UserService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  // Signals para el estado de la aplicación
  users = signal<UserInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  isDeleting = signal<string | null>(null);

  // Signals para paginación y filtros
  currentPage = signal(1);
  pageSize = signal(10);
  searchTerm = signal('');
  statusFilter = signal<'all' | 'active' | 'inactive'>('all');

  // Signals para información de paginación
  totalItems = signal(0);
  totalPages = signal(0);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);

  // Subject para debounce de búsqueda
  private searchSubject = new Subject<string>();

  // Computed signals
  paginatedUsers = computed(() => this.users());
  totalFilteredUsers = computed(() => this.totalItems());

  constructor() {
    // Configurar debounce para búsqueda
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm.set(term);
      this.currentPage.set(1); // Reset a primera página
      this.loadUsers();
    });
  }

  ngOnInit() {
    this.loadUsers();
  }

  private loadUsers() {
    this.loading.set(true);
    this.error.set(null);

    const params: PaginationParams = {
      page: this.currentPage(),
      limit: this.pageSize(),
      search: this.searchTerm(),
      status: this.statusFilter()
    };

    this.userService.getAllUsersPaginated(params).pipe(
      take(1),
      tap((response) => {
        const paginatedData = response.data;
        this.users.set(paginatedData.data);

        // Actualizar información de paginación
        this.totalItems.set(paginatedData.pagination.totalItems);
        this.totalPages.set(paginatedData.pagination.totalPages);
        this.hasNextPage.set(paginatedData.pagination.hasNextPage);
        this.hasPreviousPage.set(paginatedData.pagination.hasPreviousPage);
      }),
      catchError(err => {
        this.error.set('Error al cargar usuarios');
        console.error('Error loading users:', err);
        this.users.set([]);
        this.totalItems.set(0);
        this.totalPages.set(0);
        return of(null);
      }),
      finalize(() => {
        this.loading.set(false);
      })
    ).subscribe();
  }

  // Métodos de paginación
  nextPage() {
    if (this.hasNextPage()) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadUsers();
    }
  }

  previousPage() {
    if (this.hasPreviousPage()) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadUsers();
    }
  }

  // Métodos de filtrado
  onPageSizeChange() {
    this.currentPage.set(1); // Reset a primera página
    this.loadUsers();
  }

  onFilterChange() {
    this.currentPage.set(1); // Reset a primera página
    this.loadUsers();
  }

  onSearchChange() {
    // Usar el subject para debounce
    this.searchSubject.next(this.searchTerm());
  }

  // Métodos auxiliares para la paginación
  getStartIndex(): number {
    return ((this.currentPage() - 1) * this.pageSize()) + 1;
  }

  getEndIndex(): number {
    const end = this.currentPage() * this.pageSize();
    return Math.min(end, this.totalItems());
  }

  // Método mejorado de eliminación
  onDelete(userId: string, userName?: string) {
    const confirmMessage = userName
      ? `¿Estás seguro de eliminar al usuario "${userName}"?`
      : '¿Estás seguro de eliminar este usuario?';

    if (!confirm(confirmMessage)) {
      return;
    }

    this.clearMessages();
    this.isDeleting.set(userId);

    this.userService.deleteUser(userId).pipe(
      take(1),
      tap((response) => {
        this.toastr.success('Usuario eliminado exitosamente', 'Éxito');

        // Recargar la página actual después de eliminar
        // Si era el último elemento de la página, ir a la página anterior
        if (this.users().length === 1 && this.currentPage() > 1) {
          this.currentPage.set(this.currentPage() - 1);
        }
        this.loadUsers();
      }),
      catchError(err => {
        let errorMessage = 'Error al eliminar usuario';

        if (err.status === 404) {
          errorMessage = 'Usuario no encontrado';
        } else if (err.status === 403) {
          errorMessage = 'No tienes permisos para eliminar este usuario';
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        }

        this.error.set(errorMessage);
        this.toastr.error(errorMessage, 'Error');
        console.error('Error eliminando usuario:', err);
        return of(null);
      }),
      finalize(() => {
        this.isDeleting.set(null);
        setTimeout(() => this.clearMessages(), 5000);
      })
    ).subscribe();
  }

  clearMessages(): void {
    this.error.set(null);
  }

  onEdit(user: UserInterface) {
    this.router.navigate(['/user/user-edit', user.id]).then(
      () => console.log('Navegación a editar usuario exitosa'),
      (error) => console.error('Error al navegar a editar usuario:', error)
    );
  }
}
