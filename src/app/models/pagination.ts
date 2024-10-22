export interface Pagination<T> {
  page: string;
  pageSize: string;
  count: number;
  data: T[];
}
