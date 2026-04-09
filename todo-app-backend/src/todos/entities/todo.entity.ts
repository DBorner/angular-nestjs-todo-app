import { Entity, Column, PrimaryGeneratedColumn, Check } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity()
@Check(`"name" <> ''`)
export class Todo {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique UUID of the todo',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: 'Buy groceries',
    description: 'The name of the todo',
  })
  @Column({ nullable: false })
  name: string;

  @ApiPropertyOptional({
    example: '2026-04-15T10:00:00.000Z',
    description: 'When the todo was completed',
  })
  @Column({ type: 'timestamp', nullable: true })
  completionDate: Date;

  @ApiPropertyOptional({
    example: '2026-04-20T20:00:00.000Z',
    description: 'When the todo is due',
  })
  @Column({ type: 'timestamp', nullable: true })
  dueDate: Date;
}
