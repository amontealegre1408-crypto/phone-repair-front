import {RoleEnum} from '@features/user/enum/role.enum';

/**
 * Interface principal del usuario
 * Representa los datos completos de un usuario
 */
export interface UserInterface {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: RoleEnum ;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * DTO para crear un nuevo usuario
 * Solo incluye los campos necesarios para la creación
 */
export interface CreateUserDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: RoleEnum;
}

/**
 * DTO para actualizar un usuario existente
 * Todos los campos son opcionales para permitir actualizaciones parciales
 */
export interface UpdateUserDto {
  firstName: string;
  lastName: string;
  email?: string;
  password?: string;
  role?: RoleEnum;
  isActive?: boolean;
}

/**
 * Filtros para la búsqueda de usuarios
 * Se usa en el endpoint GET /users con query parameters
 */
export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;        // Buscar en name o email
  role?: string;
  isActive?: boolean;
  sortBy?: 'name' | 'email' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

