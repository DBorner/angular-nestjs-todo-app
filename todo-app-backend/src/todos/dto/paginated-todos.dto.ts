import { ApiProperty } from '@nestjs/swagger';
import { Todo } from '../entities/todo.entity';

export class PaginatedTodosMetaDto {
  @ApiProperty({ example: 10, description: 'Total number of items' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  page: number;

  @ApiProperty({ example: 5, description: 'Total number of pages' })
  lastPage: number;
}

export class PaginatedTodosResultDto {
  @ApiProperty({
    type: [Todo],
    description: 'Array of todos for the current page',
  })
  data: Todo[];

  @ApiProperty({
    type: PaginatedTodosMetaDto,
    description: 'Pagination metadata',
  })
  meta: PaginatedTodosMetaDto;
}
