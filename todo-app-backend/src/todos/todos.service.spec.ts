import { Test, TestingModule } from '@nestjs/testing';
import { TodosService } from './todos.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Todo } from './entities/todo.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

const mockTodoRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findAndCount: jest.fn(),
  findOneBy: jest.fn(),
  delete: jest.fn(),
  merge: jest.fn(),
});

describe('TodosService', () => {
  let service: TodosService;
  let repository: jest.Mocked<Repository<Todo>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: getRepositoryToken(Todo),
          useFactory: mockTodoRepository,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
    repository = module.get(getRepositoryToken(Todo));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return a paginated array of todos', async () => {
      const todos = [{ id: '1', name: 'Test Todo' }] as Todo[];
      repository.findAndCount.mockResolvedValue([todos, 1]);

      const result = await service.findAll();

      expect(result).toEqual({
        data: todos,
        meta: { total: 1, page: 1, lastPage: 1 }
      });
      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        order: { id: 'ASC' },
      });
    });

    it('should filter out completed todos when excludeCompleted is true', async () => {
      const todos = [{ id: '1', name: 'Test Todo' }] as Todo[];
      repository.findAndCount.mockResolvedValue([todos, 1]);

      const result = await service.findAll(true, 2, 5);

      expect(result).toEqual({
        data: todos,
        meta: { total: 1, page: 2, lastPage: 1 }
      });
      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: { completionDate: expect.anything() },
        skip: 5,
        take: 5,
        order: { id: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a single todo', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      repository.findOneBy.mockResolvedValue(todo);

      const result = await service.findOne('1');

      expect(result).toEqual(todo);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: '1' });
    });
  });

  describe('create', () => {
    it('should create and save a new todo', async () => {
      const createDto = { name: 'New Todo' };
      const todo = { id: '1', ...createDto } as Todo;

      repository.create.mockReturnValue(todo);
      repository.save.mockResolvedValue(todo);

      const result = await service.create(createDto);

      expect(result).toEqual(todo);
      expect(repository.create).toHaveBeenCalledWith(createDto);
      expect(repository.save).toHaveBeenCalledWith(todo);
    });
  });

  describe('update', () => {
    it('should update and return the todo if found', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      const updateDto = { name: 'Updated Todo' };
      const updatedTodo = { ...todo, ...updateDto } as Todo;

      repository.findOneBy.mockResolvedValue(todo);
      repository.merge.mockReturnValue(updatedTodo);
      repository.save.mockResolvedValue(updatedTodo);

      const result = await service.update('1', updateDto);

      expect(result).toEqual(updatedTodo);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: '1' });
      expect(repository.merge).toHaveBeenCalledWith(todo, updateDto);
      expect(repository.save).toHaveBeenCalledWith(updatedTodo);
    });

    it('should throw NotFoundException if todo is not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.update('1', {})).rejects.toThrow(NotFoundException);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: '1' });
    });
  });

  describe('remove', () => {
    it('should delete a todo', async () => {
      repository.delete.mockResolvedValue({ affected: 1, raw: [] });

      await service.remove('1');

      expect(repository.delete).toHaveBeenCalledWith('1');
    });
  });
});
