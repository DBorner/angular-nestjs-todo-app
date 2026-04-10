import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedTodosResult, Todo } from '../../../interfaces/todo.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TodosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/todos`;

  getTodos(
    page: number,
    limit: number,
    excludeCompleted: boolean,
  ): Observable<PaginatedTodosResult> {
    const params: Record<string, string> = {
      page: page.toString(),
      limit: limit.toString(),
    };

    if (excludeCompleted) {
      params['excludeCompleted'] = 'true';
    }

    return this.http.get<PaginatedTodosResult>(this.apiUrl, { params });
  }

  createTodo(name: string): Observable<Todo> {
    return this.http.post<Todo>(this.apiUrl, { name });
  }

  updateTodo(id: string, updates: Partial<Todo>): Observable<Todo> {
    return this.http.patch<Todo>(`${this.apiUrl}/${id}`, updates);
  }

  completeTodo(id: string): Observable<Todo> {
    return this.http.patch<Todo>(`${this.apiUrl}/${id}/complete`, {});
  }

  deleteTodo(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
