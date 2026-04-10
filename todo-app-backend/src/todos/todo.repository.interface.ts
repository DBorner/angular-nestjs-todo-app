import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';
import { PaginatedTodosResultDto } from './dto/paginated-todos.dto';

export const TODO_REPOSITORY = 'TODO_REPOSITORY';

export interface TodoRepository {
  create(createTodoDto: CreateTodoDto): Promise<Todo>;
  findAll(
    excludeCompleted: boolean,
    page: number,
    limit: number,
  ): Promise<PaginatedTodosResultDto>;
  findOne(id: string): Promise<Todo | null>;
  update(todo: Todo, updateTodoDto: UpdateTodoDto): Promise<Todo>;
  remove(id: string): Promise<void>;
}
