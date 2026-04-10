import { Test, TestingModule } from '@nestjs/testing';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { NotFoundException } from '@nestjs/common';
import { Todo } from './entities/todo.entity';

const mockTodosService = () => ({
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
});

describe('TodosController', () => {
  let controller: TodosController;
  let service: jest.Mocked<TodosService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [
        {
          provide: TodosService,
          useFactory: mockTodosService,
        },
      ],
    }).compile();

    controller = module.get<TodosController>(TodosController);
    service = module.get(TodosService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return a paginated array of todos', async () => {
      const paginatedResult = {
        data: [{ id: '1', name: 'Test Todo' }] as Todo[],
        meta: { total: 1, page: 1, lastPage: 1 },
      };
      service.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll();

      expect(result).toEqual(paginatedResult);
      expect(service.findAll).toHaveBeenCalledWith(false, 1, 10);
    });

    it('should pass excludeCompleted to the service', async () => {
      const paginatedResult = {
        data: [{ id: '1', name: 'Test Todo' }] as Todo[],
        meta: { total: 1, page: 1, lastPage: 1 },
      };
      service.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll('true', 2, 5);

      expect(result).toEqual(paginatedResult);
      expect(service.findAll).toHaveBeenCalledWith(true, 2, 5);
    });
  });

  describe('findOne', () => {
    it('should return a single todo if found', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      service.findOne.mockResolvedValue(todo);

      const result = await controller.findOne('1');

      expect(result).toEqual(todo);
      expect(service.findOne).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if not found', async () => {
      service.findOne.mockResolvedValue(null);

      await expect(controller.findOne('1')).rejects.toThrow(NotFoundException);
      expect(service.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('create', () => {
    it('should create and return a new todo', async () => {
      const createDto = { name: 'New Todo' };
      const todo = { id: '1', ...createDto } as Todo;

      service.create.mockResolvedValue(todo);

      const result = await controller.create(createDto);

      expect(result).toEqual(todo);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('update', () => {
    it('should update and return a todo', async () => {
      const updateDto = { name: 'Updated Todo' };
      const todo = { id: '1', name: 'Updated Todo' } as Todo;

      service.update.mockResolvedValue(todo);

      const result = await controller.update('1', updateDto);

      expect(result).toEqual(todo);
      expect(service.update).toHaveBeenCalledWith('1', updateDto);
    });
  });

  describe('complete', () => {
    it('should mark a todo as completed', async () => {
      const todo = {
        id: '1',
        name: 'Test Todo',
        completionDate: new Date(),
      } as Todo;

      service.update.mockResolvedValue(todo);

      const result = await controller.complete('1');

      expect(result).toEqual(todo);
      expect(service.update).toHaveBeenCalledWith('1', {
        completionDate: expect.any(Date),
      });
    });
  });

  describe('remove', () => {
    it('should remove a todo if found', async () => {
      const todo = { id: '1', name: 'Test Todo' } as Todo;
      service.findOne.mockResolvedValue(todo);
      service.remove.mockResolvedValue(undefined);

      await controller.remove('1');

      expect(service.findOne).toHaveBeenCalledWith('1');
      expect(service.remove).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if todo to remove is not found', async () => {
      service.findOne.mockResolvedValue(null);

      await expect(controller.remove('1')).rejects.toThrow(NotFoundException);
      expect(service.remove).not.toHaveBeenCalled();
    });
  });
});
