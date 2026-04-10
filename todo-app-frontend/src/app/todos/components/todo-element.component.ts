import { Component, input, output, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Todo } from '../../../interfaces/todo.interface';
import { TodosService } from '../services/todos.service';
import { DomSanitizer } from '@angular/platform-browser';
import { getTodoErrorMessage } from '../utils/todo-error-message';

@Component({
  selector: '[app-todo-element]',
  standalone: true,
  imports: [DatePipe],
  styleUrl: './todo-element.component.css',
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
  actionError = output<string>();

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
          this.actionError.emit(getTodoErrorMessage(err, 'Failed to update the todo status.'));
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
          this.actionError.emit(getTodoErrorMessage(err, 'Failed to update the todo status.'));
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
          this.actionError.emit(getTodoErrorMessage(err, 'Failed to delete the todo.'));
        },
      });
    }
  }
}
