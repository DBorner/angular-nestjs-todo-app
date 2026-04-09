import { Component, input, output, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Todo } from '../../../interfaces/todo.interface';
import { TodosService } from '../services/todos.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: '[app-todo-element]',
  standalone: true,
  imports: [DatePipe],
  styles: [
    `
      td {
        padding: 5px;
      }
      .actions {
        display: flex;
        gap: 8px;
        justify-content: center;
      }

      .icon-btn {
        background: none;
        border: none;
        cursor: pointer;
        padding: 6px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666;
        transition:
          background-color 0.2s,
          color 0.2s;
      }
      .icon-btn:hover:not(:disabled) {
        background-color: #f0f0f0;
        color: #333;
      }
      .icon-btn.edit-btn:hover:not(:disabled) {
        color: #007bff;
        background-color: #e6f2ff;
      }
      .icon-btn.delete-btn:hover:not(:disabled) {
        color: #dc3545;
        background-color: #fde8e9;
      }
      .icon-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .completed-text {
        text-decoration: line-through;
        color: #888;
      }
    `,
  ],
  template: `
    <td style="text-align: center;" [style.opacity]="isUpdating() ? 0.5 : 1">
      <input
        type="checkbox"
        [checked]="!!todo().completionDate"
        [disabled]="isUpdating()"
        (change)="toggleComplete()"
      />
    </td>
    <td [style.opacity]="isUpdating() ? 0.5 : 1">
      <span [class.completed-text]="todo().completionDate">{{ todo().name }}</span>
    </td>
    <td [style.opacity]="isUpdating() ? 0.5 : 1">
      <span [class.completed-text]="todo().completionDate">
        {{ todo().dueDate ? (todo().dueDate | date: 'medium') : '-' }}
      </span>
    </td>
    <td [style.opacity]="isUpdating() ? 0.5 : 1">
      {{ todo().completionDate ? (todo().completionDate | date: 'medium') : '-' }}
    </td>
    <td [style.opacity]="isUpdating() ? 0.5 : 1">
      <div class="actions">
        <button
          class="icon-btn edit-btn"
          (click)="editTodo.emit(todo())"
          [disabled]="isUpdating()"
          title="Edit"
        >
          <img [src]="editIconUrl" alt="Edit" width="18" height="18" />
        </button>
        <button
          class="icon-btn delete-btn"
          (click)="deleteTodo()"
          [disabled]="isUpdating()"
          title="Delete"
        >
          <img [src]="deleteIconUrl" alt="Delete" width="18" height="18" />
        </button>
      </div>
    </td>
  `,
})
export class TodoElementComponent {
  private readonly todosService = inject(TodosService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly editIconUrl = this.sanitizer.bypassSecurityTrustUrl('svgs/edit.svg');
  readonly deleteIconUrl = this.sanitizer.bypassSecurityTrustUrl('svgs/delete.svg');

  todo = input.required<Todo>();

  updated = output<Todo>();
  deleted = output<string>();
  editTodo = output<Todo>();

  isUpdating = signal(false);

  toggleComplete() {
    this.isUpdating.set(true);
    if (this.todo().completionDate) {
      this.todosService.updateTodo(this.todo().id, { completionDate: null }).subscribe({
        next: (updatedTodo) => {
          this.isUpdating.set(false);
          this.updated.emit(updatedTodo);
        },
        error: (err) => {
          this.isUpdating.set(false);
          console.error('Failed to uncomplete todo', err);
        },
      });
    } else {
      this.todosService.completeTodo(this.todo().id).subscribe({
        next: (updatedTodo) => {
          this.isUpdating.set(false);
          this.updated.emit(updatedTodo);
        },
        error: (err) => {
          this.isUpdating.set(false);
          console.error('Failed to complete todo', err);
        },
      });
    }
  }

  deleteTodo() {
    if (confirm('Are you sure you want to delete this todo?')) {
      this.isUpdating.set(true);
      this.todosService.deleteTodo(this.todo().id).subscribe({
        next: () => {
          this.isUpdating.set(false);
          this.deleted.emit(this.todo().id);
        },
        error: (err) => {
          this.isUpdating.set(false);
          console.error('Failed to delete todo', err);
        },
      });
    }
  }
}
