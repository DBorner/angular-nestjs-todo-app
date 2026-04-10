import { Module } from '@nestjs/common';
import { TodosService } from './todos.service';
import { TodosController } from './todos.controller';
import { Todo } from './entities/todo.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmTodoRepository } from './todo.repository';
import { TODO_REPOSITORY } from './todo.repository.interface';

@Module({
  imports: [TypeOrmModule.forFeature([Todo])],
  providers: [
    TodosService,
    TypeOrmTodoRepository,
    {
      provide: TODO_REPOSITORY,
      useExisting: TypeOrmTodoRepository,
    },
  ],
  controllers: [TodosController],
})
export class TodosModule {}
