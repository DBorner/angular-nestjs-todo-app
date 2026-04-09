import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  Query,
  NotFoundException,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { PaginatedTodosResultDto } from './dto/paginated-todos.dto';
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
  @ApiOperation({ summary: 'Get all todos (paginated)' })
  @ApiQuery({
    name: 'excludeCompleted',
    required: false,
    type: Boolean,
    description: 'Filter out completed todos',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default 10)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a paginated array of todos.',
    type: PaginatedTodosResultDto,
  })
  async findAll(
    @Query('excludeCompleted') excludeCompleted?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ): Promise<PaginatedTodosResultDto> {
    return this.todosService.findAll(excludeCompleted === 'true', page, limit);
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

  @Patch(':id')
  @ApiOperation({ summary: 'Update a todo' })
  @ApiParam({ name: 'id', description: 'The UUID of the todo' })
  @ApiResponse({
    status: 200,
    description: 'The todo has been successfully updated.',
    type: Todo,
  })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTodoDto: UpdateTodoDto,
  ): Promise<Todo> {
    return this.todosService.update(id, updateTodoDto);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark a todo as completed' })
  @ApiParam({ name: 'id', description: 'The UUID of the todo' })
  @ApiResponse({
    status: 200,
    description: 'The todo has been successfully marked as completed.',
    type: Todo,
  })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  async complete(@Param('id', ParseUUIDPipe) id: string): Promise<Todo> {
    return this.todosService.update(id, { completionDate: new Date() });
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
