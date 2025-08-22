import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {Customer} from '@features/customer/interfaces/customer.interface';
import {tap} from 'rxjs/operators';
import {HttpClient} from '@angular/common/http';
import {environment} from '@environments/environment';
import {CreatePhoneDto, Phone} from '@features/phone/interfaces/phone.interface';

@Injectable({
  providedIn: 'root'
})
export class PhoneService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL;

  /**
   * Crear un nuevo teléfono
   * @param phoneData - Datos del teléfono a crear
   * @return Observable con la respuesta del servidor
   */
  createPhone(phoneData: CreatePhoneDto): Observable<{data: Phone, message: string, statusCode: number}> {
    return this.http.post<{data: Phone, message: string, statusCode: number}>(`${this.API_URL}/v1/phones`, phoneData);
  }

  /**
   * Obtener todos los teléfonos
   * @return Observable con la lista de teléfonos
   */
  getAllPhones(): Observable<{data: Phone[], message: string, statusCode: number
  }> {
    return this.http.get<{data: Phone[], message: string, statusCode: number}>(`${this.API_URL}/v1/phones`).pipe(
      tap(response => {
        console.log('Teléfonos obtenidos:', response.data);
      })
    );
  }

  /**
   * Actualizar un teléfono existente
   * @param phoneId - ID del teléfono a actualizar
   * @param phoneData - Nuevos datos del teléfono
   * @return Observable con la respuesta del servidor
   */
  updatePhone(phoneId: string, phoneData: CreatePhoneDto): Observable<{data: Phone, message: string, statusCode: number}> {
    return this.http.put<{data: Phone, message: string, statusCode: number}>(`${this.API_URL}/v1/phones/${phoneId}`, phoneData);
  }

  /**
   * Obtener un phone por ID
   * @param phoneId - ID del teléfono
   */
  getPhoneById(phoneId: string): Observable<{data: Phone, message: string, statusCode: number}> {
    return this.http.get<{data: Phone, message: string, statusCode: number}>(`${this.API_URL}/v1/phones/${phoneId}`)
  }
}
