import { Component, signal, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { PaginatedTodosResult, Todo } from '../../../interfaces/todo.interface';
import { TodosService } from '../services/todos.service';

@Component({
  selector: 'todos',
  template: `
    <div style="font-family: sans-serif; padding: 20px; max-width: 600px;">
      <h1>Todo</h1>

      <div
        style="margin-bottom: 20px; display: flex; gap: 15px; align-items: center; background: #f5f5f5; padding: 10px; border-radius: 6px;"
      >
        <label style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
          <input
            type="checkbox"
            [checked]="excludeCompleted()"
            (change)="excludeCompleted.set($any($event.target).checked); page.set(1)"
          />
          Exclude Completed
        </label>
      </div>

      <div>
        <label>
          Page size:
          <select
            [value]="pageSize()"
            (change)="pageSize.set(+$any($event.target).value); page.set(1)"
          >
            @for (s of [5, 10, 20, 50]; track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
        </label>

        <label style="margin-left: 15px;">
          @if (pages().length > 0) {
            Page:
            <select [value]="page()" (change)="page.set(+$any($event.target).value)">
              @for (p of pages(); track p) {
                <option [value]="p">{{ p }}</option>
              } @empty {
                <option disabled>No pages available</option>
              }
            </select>
          } @else {
            <span>No pages</span>
          }
        </label>
      </div>

      <p style="font-weight: bold; margin-top: 15px; color: #555;">{{ range() }}</p>

      <ul style="min-height: 200px; list-style-type: none; padding: 0;">
        @if (data.isLoading()) {
          <li style="color: #666; padding: 10px;">Loading items…</li>
        } @else if (items().length > 0) {
          @for (item of items(); track item.id) {
            <li
              style="padding: 10px; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 10px;"
            >
              <input type="checkbox" [checked]="!!item.completionDate" disabled />
              <span [style.text-decoration]="item.completionDate ? 'line-through' : 'none'">
                {{ item.name }}
              </span>
            </li>
          } @empty {
            <li style="color: #666; font-style: italic; padding: 10px;">No items available</li>
          }
        } @else {
          <li style="color: #666; font-style: italic; padding: 10px;">No items available</li>
        }
      </ul>
    </div>
  `,
})
export class Todos {
  private readonly todosService = inject(TodosService);

  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly excludeCompleted = signal(false);

  readonly data = rxResource<
    PaginatedTodosResult,
    { page: number; size: number; exclude: boolean }
  >({
    params: () => ({
      page: this.page(),
      size: this.pageSize(),
      exclude: this.excludeCompleted(),
    }),
    stream: ({ params }) => this.todosService.getTodos(params.page, params.size, params.exclude),
    defaultValue: { data: [], meta: { total: 0, page: 1, lastPage: 1 } },
  });

  readonly items = computed(() => this.data.value()?.data ?? []);
  readonly total = computed(() => this.data.value()?.meta?.total ?? 0);
  readonly totalPages = computed(() => Math.ceil(this.total() / this.pageSize()));

  readonly pages = computed(() =>
    Array.from({ length: Math.max(1, this.totalPages()) }, (_, i) => i + 1),
  );

  readonly range = computed(() => {
    const p = this.page(),
      s = this.pageSize(),
      t = this.total();
    if (t === 0) return `Showing items 0–0 of 0`;
    const start = (p - 1) * s + 1;
    const end = Math.min(p * s, t);
    return `Showing items ${start}–${end} of ${t}`;
  });
}
