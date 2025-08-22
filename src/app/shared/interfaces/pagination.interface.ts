export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  status?: 'all' | 'active' | 'inactive';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
