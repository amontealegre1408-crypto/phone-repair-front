import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '@environments/environment';
import {map, Observable} from 'rxjs';
import {tap} from 'rxjs/operators';
import {
  CreateCustomerDto,
  Customer, CustomerFilters, CustomerPaginatedData, CustomerPaginatedResponse,
  CustomerResponse,
  UpdateCustomerDto
} from '@features/customer/interfaces/customer.interface';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL;


  /**
   * Obtener todos los usuarios
   */
  getAllCustomers(): Observable<CustomerPaginatedData> {
    return this.http.get<CustomerPaginatedResponse>(`${this.API_URL}/v1/customers`).pipe(
      map(response => {
        const { data } = response;
        return data;
      })
    );
  }

  /**
   * Obtener un cliente por ID
   */
  getCustomerById(customerId: string): Observable<{data: Customer, message: string, statusCode: number}> {
    return this.http.get<{data: Customer, message: string, statusCode: number}>(`${this.API_URL}/v1/customers/${customerId}`).pipe(
      tap(response => {
        console.log('Cliente obtenido:', response.data);
      })
    );
  }

  /**
   * Obtener clientes paginados con filtros
   * @param filters - Filtros para la paginación
   */
  getCustomersPaginated(filters: CustomerFilters): Observable<CustomerPaginatedResponse> {
    const params = new HttpParams({ fromObject: filters as any });
    return this.http.get<CustomerPaginatedResponse>(`${this.API_URL}/v1/customers`, { params });
  }


  /**
   * Crear un nuevo cliente
   * @param customerData
   */
  createCustomer(customerData: CreateCustomerDto): Observable<CustomerResponse> {
    return this.http.post<CustomerResponse>(`${this.API_URL}/v1/customers`, customerData);
  }

  /**
    * Actualizar un cliente por ID
    * @param id - ID del cliente a actualizar
    * @param customerData - Datos del cliente a actualizar
   */
  updateCustomer(id: string, customerData: UpdateCustomerDto): Observable<CustomerResponse> {
    return this.http.put<CustomerResponse>(`${this.API_URL}/v1/customers/${id}`, customerData);
  }

  /**
   * eliminar un customer por ID
   * @param id - ID del customer a eliminar
   */
  deleteCustomer(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/v1/customers/${id}`).pipe(
      tap(response => {
        console.log('Usuario eliminado:', response);
        return response;
      })
    );
  }



}
