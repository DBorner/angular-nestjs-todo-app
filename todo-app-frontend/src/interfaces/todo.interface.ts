export interface Todo {
  id: string;
  name: string;
  completionDate?: Date | null;
  dueDate?: Date | null;
}

export interface PaginatedTodosMeta {
  total: number;
  page: number;
  lastPage: number;
}

export interface PaginatedTodosResult {
  data: Todo[];
  meta: PaginatedTodosMeta;
}
