import { inject, Injectable } from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { UpdateUserDto, UserInterface } from '@features/user/interfaces/user.interface';
import { ApiResponse } from '@shared/interfaces/api-response';
import {PaginatedResponse, PaginationParams} from '@shared/interfaces/pagination.interface';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL;

  /**
   * Método alternativo si tu backend usa el endpoint principal con parámetros
   */
  getAllUsersPaginated(params: PaginationParams): Observable<ApiResponse<PaginatedResponse<UserInterface>>> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('limit', params.limit.toString());

    if (params.search && params.search.trim() !== '') {
      httpParams = httpParams.set('search', params.search.trim());
    }

    if (params.status && params.status !== 'all') {
      httpParams = httpParams.set('status', params.status);
    }

    return this.http.get<ApiResponse<PaginatedResponse<UserInterface>>>(
      `${this.API_URL}/v1/users`,
      { params: httpParams }
    );
  }

  /**
   * Perfil de usuario
   */
  getUserProfile(): Observable<ApiResponse<UserInterface>> {
    console.log('Obteniendo perfil de usuario');
    return this.http.get<ApiResponse<UserInterface>>(`${this.API_URL}/v1/users/me`);
  }

  /**
   * Obtener un usuario por ID
   */
  getUserById(id: string): Observable<ApiResponse<UserInterface>> {
    return this.http.get<ApiResponse<UserInterface>>(`${this.API_URL}/v1/users/${id}`);
  }

  /**
   * Actualizar un usuario por ID
   */
  updateUser(id: string, userData: UpdateUserDto): Observable<ApiResponse<UserInterface>> {
    return this.http.put<ApiResponse<UserInterface>>(`${this.API_URL}/v1/users/${id}`, userData);
  }

  /**
   * Eliminar un usuario por ID
   */
  deleteUser(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/v1/users/${id}`);
  }
}
