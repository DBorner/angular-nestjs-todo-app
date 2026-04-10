import { Test, TestingModule } from '@nestjs/testing';
import { TodosService } from './todos.service';
import { Todo } from './entities/todo.entity';
import { NotFoundException } from '@nestjs/common';
import { TODO_REPOSITORY, TodoRepository } from './todo.repository.interface';

const mockTodoRepository = () => ({
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
});

describe('TodosService', () => {
  let service: TodosService;
  let repository: jest.Mocked<TodoRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: TODO_REPOSITORY,
          useFactory: mockTodoRepository,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
    repository = module.get(TODO_REPOSITORY);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return a paginated array of todos', async () => {
      const todos = [{ id: '1', name: 'Test Todo' }] as Todo[];
      repository.findAll.mockResolvedValue({
        data: todos,
        meta: { total: 1, page: 1, lastPage: 1 },
      });

      const result = await service.findAll();

      expect(result).toEqual({
        data: todos,
        meta: { total: 1, page: 1, lastPage: 1 },
      });
      expect(repository.findAll).toHaveBeenCalledWith(false, 1, 10);
    });

    it('should filter out completed todos when excludeCompleted is true', async () => {
      const todos = [{ id: '1', name: 'Test Todo' }] as Todo[];
      repository.findAll.mockResolvedValue({
        data: todos,
        meta: { total: 1, page: 2, lastPage: 1 },
      });

      const result = await service.findAll(true, 2, 5);

      expect(result).toEqual({
        data: todos,
        meta: { total: 1, page: 2, lastPage: 1 },
      });
      expect(repository.findAll).toHaveBeenCalledWith(true, 2, 5);
    });
  });

  describe('findOne', () => {
    it('should return a single todo', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      repository.findOne.mockResolvedValue(todo);

      const result = await service.findOne('1');

      expect(result).toEqual(todo);
      expect(repository.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('create', () => {
    it('should create and save a new todo', async () => {
      const createDto = { name: 'New Todo' };
      const todo = { id: '1', ...createDto } as Todo;

      repository.create.mockResolvedValue(todo);

      const result = await service.create(createDto);

      expect(result).toEqual(todo);
      expect(repository.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('update', () => {
    it('should update and return the todo if found', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      const updateDto = { name: 'Updated Todo' };
      const updatedTodo = { ...todo, ...updateDto } as Todo;

      repository.findOne.mockResolvedValue(todo);
      repository.update.mockResolvedValue(updatedTodo);

      const result = await service.update('1', updateDto);

      expect(result).toEqual(updatedTodo);
      expect(repository.findOne).toHaveBeenCalledWith('1');
      expect(repository.update).toHaveBeenCalledWith(todo, updateDto);
    });

    it('should throw NotFoundException if todo is not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.update('1', {})).rejects.toThrow(NotFoundException);
      expect(repository.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('remove', () => {
    it('should delete a todo', async () => {
      repository.remove.mockResolvedValue();

      await service.remove('1');

      expect(repository.remove).toHaveBeenCalledWith('1');
    });
  });
});
