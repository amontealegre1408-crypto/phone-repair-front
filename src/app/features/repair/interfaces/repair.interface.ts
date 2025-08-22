export interface Repair {
  id: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  problem: string;
  solution?: string;
  cost: number;
  status: 'pending' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';
  startDate: string;
  endDate?: string;
  deliveryDate?: string;
  notes?: string;
  phoneId: string;
  // Información del teléfono (para las vistas de lista)
  phone?: {
    id: string;
    brand: string;
    model: string;
    imei: string;
    customer: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
    };
  };
}

export interface RepairResponse {
  data: Repair[];
  message: string;
  statusCode: number;
}

export interface RepairSingleResponse {
  data: Repair;
  message: string;
  statusCode: number;
}

export interface CreateRepairDto {
  description: string;
  problem: string;
  solution?: string;
  cost: number;
  status: 'pending' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';
  startDate: string;
  endDate?: string;
  deliveryDate?: string;
  notes?: string;
  phoneId: string;
}

export interface UpdateRepairDto {
  description?: string;
  problem?: string;
  solution?: string;
  cost?: number;
  status?: 'pending' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';
  startDate?: string;
  endDate?: string;
  deliveryDate?: string;
  notes?: string;
}

// Enum para los estados de reparación
export enum RepairStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

// Labels para mostrar en la UI
export const RepairStatusLabels: Record<RepairStatus, string> = {
  [RepairStatus.PENDING]: 'Pendiente',
  [RepairStatus.IN_PROGRESS]: 'En Progreso',
  [RepairStatus.COMPLETED]: 'Completada',
  [RepairStatus.DELIVERED]: 'Entregada',
  [RepairStatus.CANCELLED]: 'Cancelada'
};

// Colores para los badges de estado
export const RepairStatusColors: Record<RepairStatus, string> = {
  [RepairStatus.PENDING]: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
  [RepairStatus.IN_PROGRESS]: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  [RepairStatus.COMPLETED]: 'bg-green-50 text-green-700 ring-green-600/20',
  [RepairStatus.DELIVERED]: 'bg-gray-50 text-gray-700 ring-gray-600/20',
  [RepairStatus.CANCELLED]: 'bg-red-50 text-red-700 ring-red-600/20'
};
