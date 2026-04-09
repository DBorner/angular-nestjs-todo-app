import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  Query,
  NotFoundException,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('todos')
@Controller('api/todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new todo' })
  @ApiResponse({
    status: 201,
    description: 'The todo has been successfully created.',
    type: Todo,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  async create(@Body() createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosService.create(createTodoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all todos' })
  @ApiQuery({
    name: 'excludeCompleted',
    required: false,
    type: Boolean,
    description: 'Filter out completed todos',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns an array of todos.',
    type: [Todo],
  })
  async findAll(
    @Query('excludeCompleted') excludeCompleted?: string,
  ): Promise<Todo[]> {
    return this.todosService.findAll(excludeCompleted === 'true');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single todo' })
  @ApiParam({ name: 'id', description: 'The UUID of the todo' })
  @ApiResponse({
    status: 200,
    description: 'Returns the requested todo.',
    type: Todo,
  })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Todo> {
    const todo = await this.todosService.findOne(id);
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
    return todo;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a todo' })
  @ApiParam({ name: 'id', description: 'The UUID of the todo' })
  @ApiResponse({
    status: 204,
    description: 'The todo has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    const todo = await this.todosService.findOne(id);
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
    await this.todosService.remove(id);
  }
}
