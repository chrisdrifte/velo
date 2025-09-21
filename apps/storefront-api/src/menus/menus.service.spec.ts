import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenusService } from './menus.service';
import { Menu } from '../common/entities/menu.entity';
import { InsertMenuDto } from './dto/insert-menu.dto';

describe('MenusService', () => {
  let service: MenusService;
  let repository: jest.Mocked<Repository<Menu>>;

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
      upsert: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenusService,
        {
          provide: getRepositoryToken(Menu),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<MenusService>(MenusService);
    repository = module.get(getRepositoryToken(Menu));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('insertFromEvent', () => {
    it('should skip if content hash already exists', async () => {
      const dto: InsertMenuDto = {
        eventId: 'event-123',
        occurredAt: '2023-01-01T00:00:00.000Z',
        id: 'menu-123',
        slug: 'header-menu',
        name: 'Header Menu',
        items: [],
        contentHash: 'hash123',
        publishedAt: '2023-01-01T00:00:00.000Z',
      };

      repository.findOne.mockResolvedValue({} as any);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 0, skipped: 1 });
    });

    it('should insert new menu', async () => {
      const dto: InsertMenuDto = {
        eventId: 'event-123',
        occurredAt: '2023-01-01T00:00:00.000Z',
        id: 'menu-123',
        slug: 'header-menu',
        name: 'Header Menu',
        items: [],
        contentHash: 'hash123',
        publishedAt: '2023-01-01T00:00:00.000Z',
      };

      repository.findOne.mockResolvedValue(null);
      repository.upsert.mockResolvedValue({} as any);

      const result = await service.insertFromEvent(dto);

      expect(result).toEqual({ inserted: 1, skipped: 0 });
      expect(repository.upsert).toHaveBeenCalled();
    });
  });

  describe('findBySlug', () => {
    it('should return menu by slug', async () => {
      const menu = {
        slug: 'header-menu',
        name: 'Header Menu',
        items: [],
        contentHash: 'hash123',
        publishedAt: new Date('2023-01-01T00:00:00.000Z'),
      };

      repository.findOne.mockResolvedValue(menu as any);

      const result = await service.findBySlug('header-menu');

      expect(result).toEqual({
        slug: 'header-menu',
        name: 'Header Menu',
        items: [],
        contentHash: 'hash123',
        publishedAt: '2023-01-01T00:00:00.000Z',
      });
    });
  });
});