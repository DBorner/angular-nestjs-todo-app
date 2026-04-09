import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, IsNull } from 'typeorm';
import { Todo } from './entities/todo.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { PaginatedTodosResultDto } from './dto/paginated-todos.dto';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) {}

  create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const todo = this.todosRepository.create(createTodoDto);
    return this.todosRepository.save(todo);
  }

  async findAll(
    excludeCompleted?: boolean,
    page: number = 1,
    limit: number = 10,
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

  async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const todo = await this.findOne(id);
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    const updatedTodo = this.todosRepository.merge(todo, updateTodoDto);
    return this.todosRepository.save(updatedTodo);
  }

  async remove(id: string): Promise<void> {
    await this.todosRepository.delete(id);
  }
}
