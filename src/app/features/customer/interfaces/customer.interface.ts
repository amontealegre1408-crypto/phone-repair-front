import {Phone} from '@features/phone/interfaces/phone.interface';

export interface Customer {
  id: string;
  createdAt: string;
  updatedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  phones: Phone[];
}


export interface CreateCustomerDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

export interface UpdateCustomerDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

export interface CustomerResponse {
  data: Customer[];
  message: string;
  statusCode: number;
}


export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'firstName' | 'lastName' | 'email' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}


export interface PaginationMeta {
  totalItems: number;
  itemCount: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface CustomerPaginatedData {
  data: Customer[];
  meta: PaginationMeta;
}

export interface CustomerPaginatedResponse {
  data: CustomerPaginatedData;
  message: string;
  statusCode: number;
}
