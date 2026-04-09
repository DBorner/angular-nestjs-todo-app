import { Injectable } from '@nestjs/common';
import { Repository, IsNull } from 'typeorm';
import { Todo } from './entities/todo.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';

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

  findAll(excludeCompleted?: boolean): Promise<Todo[]> {
    if (excludeCompleted) {
      return this.todosRepository.find({
        where: {
          completionDate: IsNull(),
        },
      });
    }
    return this.todosRepository.find();
  }

  findOne(id: string): Promise<Todo | null> {
    return this.todosRepository.findOneBy({ id });
  }

  async remove(id: string): Promise<void> {
    await this.todosRepository.delete(id);
  }
}
