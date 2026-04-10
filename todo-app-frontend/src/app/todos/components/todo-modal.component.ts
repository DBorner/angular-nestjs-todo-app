import { Component, computed, effect, input, output, signal } from '@angular/core';
import { Todo } from '../../../interfaces/todo.interface';

@Component({
  selector: 'app-todo-modal',
  standalone: true,
  styleUrl: './todo-modal.component.css',
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h3 class="modal-header">{{ isEdit() ? 'Edit Todo' : 'Create Todo' }}</h3>

        <div class="form-group">
          <label for="name">Name</label>
          <input
            type="text"
            id="name"
            [value]="name()"
            (input)="updateName($event)"
            (keyup.enter)="save()"
            (keyup.escape)="close.emit()"
            [attr.aria-invalid]="!!nameError()"
            [class.input-error]="!!nameError()"
            autofocus
          />
          @if (nameError()) {
            <p class="field-error">{{ nameError() }}</p>
          }
        </div>

        <div class="form-group">
          <label for="dueDate">Due Date</label>
          <input
            type="datetime-local"
            id="dueDate"
            [value]="dueDate()"
            (input)="updateDueDate($event)"
          />
        </div>

        <div class="form-group">
          <label for="completionDate">Completed On</label>
          <input
            type="datetime-local"
            id="completionDate"
            [value]="completionDate()"
            (input)="updateCompletionDate($event)"
          />
        </div>

        @if (errorMessage()) {
          <div class="form-error" role="alert">{{ errorMessage() }}</div>
        }

        <div class="modal-actions">
          <button (click)="close.emit()" [disabled]="isSaving()">Cancel</button>
          <button class="primary" (click)="save()" [disabled]="isSaving()">
            {{ isSaving() ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class TodoModalComponent {
  todo = input<Todo | null>(null);
  isSaving = input<boolean>(false);
  errorMessage = input<string | null>(null);

  saveEvent = output<{ name: string; dueDate: Date | null; completionDate: Date | null }>();
  close = output<void>();

  name = signal('');
  dueDate = signal('');
  completionDate = signal('');
  hasAttemptedSave = signal(false);

  isEdit = signal(false);
  readonly nameError = computed(() =>
    this.hasAttemptedSave() && !this.name().trim() ? 'Name is required.' : null,
  );

  constructor() {
    effect(() => {
      const currentTodo = this.todo();
      if (currentTodo) {
        this.isEdit.set(true);
        this.hasAttemptedSave.set(false);
        this.name.set(currentTodo.name);

        if (currentTodo.dueDate) {
          const dateObj = new Date(currentTodo.dueDate);
          const formatted = new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
          this.dueDate.set(formatted);
        } else {
          this.dueDate.set('');
        }

        if (currentTodo.completionDate) {
          const dateObj = new Date(currentTodo.completionDate);
          const formatted = new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
          this.completionDate.set(formatted);
        } else {
          this.completionDate.set('');
        }
      } else {
        this.isEdit.set(false);
        this.hasAttemptedSave.set(false);
        this.name.set('');
        this.dueDate.set('');
        this.completionDate.set('');
      }
    });
  }

  updateName(event: Event) {
    this.name.set((event.target as HTMLInputElement).value);
  }

  updateDueDate(event: Event) {
    this.dueDate.set((event.target as HTMLInputElement).value);
  }

  updateCompletionDate(event: Event) {
    this.completionDate.set((event.target as HTMLInputElement).value);
  }

  save() {
    this.hasAttemptedSave.set(true);

    if (!this.name().trim()) return;

    this.saveEvent.emit({
      name: this.name().trim(),
      dueDate: this.dueDate() ? new Date(this.dueDate()) : null,
      completionDate: this.completionDate() ? new Date(this.completionDate()) : null,
    });
  }
}
