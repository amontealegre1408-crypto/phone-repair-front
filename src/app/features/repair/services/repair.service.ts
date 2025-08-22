// repair.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '@environments/environment';
import {
  Repair,
  RepairResponse,
  RepairSingleResponse,
  CreateRepairDto,
  UpdateRepairDto
} from '../interfaces/repair.interface';

@Injectable({
  providedIn: 'root'
})
export class RepairService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL;

  /**
   * Obtener todas las reparaciones (ordenadas por fecha)
   */
  getAllRepairs(): Observable<RepairResponse> {
    return this.http.get<RepairResponse>(`${this.API_URL}/v1/repairs?orderBy=createdAt&order=desc`).pipe(
      tap(response => {
        console.log('Reparaciones:', response.data);
      })
    );
  }

  /**
   * Obtener reparaciones de un teléfono específico
   */
  getRepairsByPhone(phoneId: string): Observable<RepairResponse> {
    return this.http.get<RepairResponse>(`${this.API_URL}/v1/phones/${phoneId}/repairs`).pipe(
      tap(response => {
        console.log('Reparaciones del teléfono:', response.data);
      })
    );
  }

  /**
   * Obtener una reparación por ID
   */
  getRepairById(repairId: string): Observable<RepairSingleResponse> {
    return this.http.get<RepairSingleResponse>(`${this.API_URL}/v1/repairs/${repairId}`).pipe(
      tap(response => {
        console.log('Reparación obtenida:', response.data);
      })
    );
  }

  /**
   * Crear una nueva reparación
   */
  createRepair(repairData: CreateRepairDto): Observable<RepairSingleResponse> {
    return this.http.post<RepairSingleResponse>(`${this.API_URL}/v1/repairs`, repairData).pipe(
      tap(response => {
        console.log('Reparación creada:', response.data);
      })
    );
  }

  /**
   * Actualizar una reparación
   */
  updateRepair(repairId: string, repairData: UpdateRepairDto): Observable<RepairSingleResponse> {
    return this.http.put<RepairSingleResponse>(`${this.API_URL}/v1/repairs/${repairId}`, repairData).pipe(
      tap(response => {
        console.log('Reparación actualizada:', response.data);
      })
    );
  }

  /**
   * Eliminar una reparación
   */
  deleteRepair(repairId: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/v1/repairs/${repairId}`).pipe(
      tap(response => {
        console.log('Reparación eliminada:', response);
      })
    );
  }

  /**
   * Actualizar solo el estado de una reparación
   */
  updateRepairStatus(repairId: string, status: string): Observable<RepairSingleResponse> {
    return this.http.patch<RepairSingleResponse>(`${this.API_URL}/v1/repairs/${repairId}/status`, { status }).pipe(
      tap(response => {
        console.log('Estado de reparación actualizado:', response.data);
      })
    );
  }

  /**
   * Obtener estadísticas de reparaciones
   */
  getRepairStats(): Observable<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    delivered: number;
    cancelled: number;
  }> {
    return this.http.get<any>(`${this.API_URL}/v1/repairs/stats`).pipe(
      tap(response => {
        console.log('Estadísticas de reparaciones:', response);
      })
    );
  }
}
