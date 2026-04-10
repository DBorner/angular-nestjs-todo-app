import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';
import { PaginatedTodosResultDto } from './dto/paginated-todos.dto';
import { TodoRepository } from './todo.repository.interface';

@Injectable()
export class TypeOrmTodoRepository implements TodoRepository {
  constructor(
    @InjectRepository(Todo)
    private readonly todosRepository: Repository<Todo>,
  ) {}

  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const todo = this.todosRepository.create(createTodoDto);
    return this.todosRepository.save(todo);
  }

  async findAll(
    excludeCompleted: boolean,
    page: number,
    limit: number,
  ): Promise<PaginatedTodosResultDto> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.todosRepository.findAndCount({
      where: excludeCompleted ? { completionDate: IsNull() } : {},
      skip,
      take: limit,
      order: { id: 'ASC' },
    });

    return {
      data,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: string): Promise<Todo | null> {
    return this.todosRepository.findOneBy({ id });
  }

  async update(todo: Todo, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const updatedTodo = this.todosRepository.merge(todo, updateTodoDto);
    return this.todosRepository.save(updatedTodo);
  }

  async remove(id: string): Promise<void> {
    await this.todosRepository.delete(id);
  }
}
