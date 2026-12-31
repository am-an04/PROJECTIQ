export interface PaginationQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  search?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  order: 'asc' | 'desc';
  search: string;
}

export const getPaginationParams = (query: PaginationQuery): PaginationParams => {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10', 10)));
  const skip = (page - 1) * limit;
  const sortBy = query.sortBy || 'createdAt';
  const order = query.order === 'asc' ? 'asc' : 'desc';
  const search = (query.search || '').trim();

  return { page, limit, skip, sortBy, order, search };
};
