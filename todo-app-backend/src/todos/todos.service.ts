import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { PaginatedTodosResultDto } from './dto/paginated-todos.dto';
import { TODO_REPOSITORY, TodoRepository } from './todo.repository.interface';

@Injectable()
export class TodosService {
  constructor(
    @Inject(TODO_REPOSITORY)
    private readonly todosRepository: TodoRepository,
  ) {}

  create(createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosRepository.create(createTodoDto);
  }

  async findAll(
    excludeCompleted?: boolean,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedTodosResultDto> {
    return this.todosRepository.findAll(excludeCompleted ?? false, page, limit);
  }

  findOne(id: string): Promise<Todo | null> {
    return this.todosRepository.findOne(id);
  }

  async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const todo = await this.findOne(id);
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    return this.todosRepository.update(todo, updateTodoDto);
  }

  async remove(id: string): Promise<void> {
    await this.todosRepository.remove(id);
  }
}
