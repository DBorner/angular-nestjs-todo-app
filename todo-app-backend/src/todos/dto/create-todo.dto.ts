import { IsString, IsNotEmpty, IsOptional, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTodoDto {
  @ApiProperty({
    description: 'The name/title of the todo',
    example: 'Buy groceries',
  })
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @ApiPropertyOptional({
    description: 'When the todo was completed',
    example: '2026-04-15T10:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  readonly completionDate?: Date;

  @ApiPropertyOptional({
    description: 'When the todo is due',
    example: '2026-04-20T20:00:00.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  readonly dueDate?: Date;
}
