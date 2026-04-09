import { Routes } from '@angular/router';
import { TodoListComponent } from './todos/components/todo-list.component';

export const routes: Routes = [
  {
    title: 'Todos',
    component: TodoListComponent,
    path: '',
  },
];
