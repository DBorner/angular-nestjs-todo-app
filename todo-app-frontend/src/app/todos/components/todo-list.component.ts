import { Component, signal, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PaginatedTodosResult, Todo } from '../../../interfaces/todo.interface';
import { TodosService } from '../services/todos.service';
import { TodoElementComponent } from './todo-element.component';
import { TodoModalComponent } from './todo-modal.component';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [TodoElementComponent, TodoModalComponent],
  styleUrl: './todo-list.component.css',
  template: `
    <div class="container">
      <div class="header-box">
        <h1 class="header-title">My great TODO list</h1>

        <div class="header-controls">
          <label style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
            <input
              type="checkbox"
              [checked]="excludeCompleted()"
              (change)="excludeCompleted.set($any($event.target).checked); page.set(1)"
            />
            Hide completed items
          </label>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 50px; text-align: center;">Done</th>
            <th>Name</th>
            <th>Due</th>
            <th>Completed</th>
            <th style="width: 120px; text-align: center;">Actions</th>
          </tr>
        </thead>
        <tbody>
          @if (data.isLoading()) {
            <tr>
              <td colspan="5" class="empty-state">Loading items…</td>
            </tr>
          } @else if (items().length > 0) {
            @for (item of items(); track item.id) {
              <tr
                app-todo-element
                [todo]="item"
                (updated)="updateTodoLocally($event)"
                (deleted)="removeTodoLocally($event)"
                (editTodo)="openEditModal($event)"
              ></tr>
            }
          } @else {
            <tr>
              <td colspan="5" class="empty-state">No items available</td>
            </tr>
          }
        </tbody>
      </table>

      <div class="add-btn-container">
        <button class="primary" (click)="openCreateModal()">+ Add New Item</button>
      </div>

      @if (total() > pageSize) {
        <div class="pagination-bar">
          <p style="color: #555; font-size: 14px; margin: 0;">{{ range() }}</p>

          <div class="pagination-links">
            <button (click)="setPage(page() - 1)" [disabled]="page() === 1">Prev</button>

            @for (p of pages(); track p) {
              <button [class.active]="p === page()" (click)="setPage(p)">
                {{ p }}
              </button>
            }

            <button (click)="setPage(page() + 1)" [disabled]="page() === totalPages()">Next</button>
          </div>
        </div>
      }

      @if (isModalOpen()) {
        <app-todo-modal
          [todo]="editingTodo()"
          [isSaving]="isModalSaving()"
          (close)="closeModal()"
          (saveEvent)="saveTodo($event)"
        ></app-todo-modal>
      }
    </div>
  `,
})
export class TodoListComponent {
  private readonly todosService = inject(TodosService);

  readonly page = signal(1);
  readonly pageSize = 10;
  readonly excludeCompleted = signal(true);

  readonly isModalOpen = signal(false);
  readonly isModalSaving = signal(false);
  readonly editingTodo = signal<Todo | null>(null);

  readonly data = rxResource<
    PaginatedTodosResult,
    { page: number; size: number; exclude: boolean }
  >({
    params: () => ({
      page: this.page(),
      size: this.pageSize,
      exclude: this.excludeCompleted(),
    }),
    stream: ({ params }) => this.todosService.getTodos(params.page, params.size, params.exclude),
    defaultValue: { data: [], meta: { total: 0, page: 1, lastPage: 1 } },
  });

  readonly items = computed(() => this.data.value()?.data ?? []);
  readonly total = computed(() => this.data.value()?.meta?.total ?? 0);
  readonly totalPages = computed(() => Math.ceil(this.total() / this.pageSize));

  readonly pages = computed(() =>
    Array.from({ length: Math.max(1, this.totalPages()) }, (_, i) => i + 1),
  );

  readonly range = computed(() => {
    const p = this.page(),
      s = this.pageSize,
      t = this.total();
    if (t === 0) return `Showing items 0–0 of 0`;
    const start = (p - 1) * s + 1;
    const end = Math.min(p * s, t);
    return `Showing items ${start}–${end} of ${t}`;
  });

  setPage(newPage: number) {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.page.set(newPage);
    }
  }

  refreshList() {
    this.data.reload();
  }

  openCreateModal() {
    this.editingTodo.set(null);
    this.isModalOpen.set(true);
  }

  openEditModal(todo: Todo) {
    this.editingTodo.set(todo);
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.editingTodo.set(null);
  }

  updateTodoLocally(updatedTodo: Todo) {
    if (this.excludeCompleted() && updatedTodo.completionDate) {
      // If we are hiding completed items and this item is now completed,
      // it should disappear from the list. Reloading ensures pagination stays accurate.
      this.refreshList();
      return;
    }

    this.data.update((current) => {
      if (!current) return current;

      return {
        ...current,
        data: current.data.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)),
      };
    });
  }

  removeTodoLocally(deletedId: string) {
    // When an item is deleted, it shifts the entire pagination.
    // We should reload to pull the next item from the next page.
    this.refreshList();
  }

  saveTodo(data: { name: string; dueDate: Date | null; completionDate?: Date | null }) {
    this.isModalSaving.set(true);
    const currentTodo = this.editingTodo();

    if (currentTodo) {
      this.todosService.updateTodo(currentTodo.id, data).subscribe({
        next: (updatedTodo) => {
          this.isModalSaving.set(false);
          this.closeModal();
          this.updateTodoLocally(updatedTodo);
        },
        error: (err) => {
          this.isModalSaving.set(false);
          console.error('Failed to update todo', err);
        },
      });
    } else {
      this.todosService.createTodo(data.name).subscribe({
        next: (createdTodo) => {
          if (data.dueDate || data.completionDate !== undefined) {
            const updates: Partial<Todo> = {};
            if (data.dueDate) updates.dueDate = data.dueDate;
            if (data.completionDate !== undefined) updates.completionDate = data.completionDate;

            this.todosService.updateTodo(createdTodo.id, updates).subscribe({
              next: () => {
                this.isModalSaving.set(false);
                this.closeModal();
                this.refreshList();
              },
              error: (err) => {
                this.isModalSaving.set(false);
                console.error('Failed to update newly created todo', err);
              },
            });
          } else {
            this.isModalSaving.set(false);
            this.closeModal();
            this.refreshList();
          }
        },
        error: (err) => {
          this.isModalSaving.set(false);
          console.error('Failed to create todo', err);
        },
      });
    }
  }
}
