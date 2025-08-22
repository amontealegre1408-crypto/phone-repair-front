import {Customer} from '@features/customer/interfaces/customer.interface';

export interface Phone {
  id: string;
  brand: string;
  model: string;
  imei: string;
  color: string;
  notes: string;
  customerId: string;
  customer?: Customer;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePhoneDto {
  brand: string;
  model: string;
  imei: string;
  color: string;
  notes: string;
  customerId: string;
}
