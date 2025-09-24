import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MenusService } from './menus.service';
import { Menu } from '../common/entities/menu.entity';
import { RABBIT_CLIENT } from '../pages/rabbit.tokens';

describe('MenusService', () => {
  let service: MenusService;
  let repository: Repository<Menu>;
  let rabbitClient: any;

  beforeEach(async () => {
    const mockRepository = {
      create: vi.fn(),
      save: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    const mockRabbitClient = {
      publishJson: vi.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        MenusService,
        {
          provide: getRepositoryToken(Menu),
          useValue: mockRepository,
        },
        {
          provide: RABBIT_CLIENT,
          useValue: mockRabbitClient,
        },
      ],
    }).compile();

    service = module.get<MenusService>(MenusService);
    repository = module.get<Repository<Menu>>(getRepositoryToken(Menu));
    rabbitClient = module.get(RABBIT_CLIENT);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a menu with auto-generated slug', async () => {
    const mockMenu = {
      id: '123',
      name: 'Test Menu',
      slug: 'test-menu',
      data: [],
      updatedAt: new Date(),
    };

    repository.findOne = vi.fn().mockResolvedValue(null); // no existing slug
    repository.create = vi.fn().mockReturnValue(mockMenu);
    repository.save = vi.fn().mockResolvedValue(mockMenu);

    const result = await service.createMenu({
      name: 'Test Menu',
      language: 'en',
      data: [],
    });

    expect(result.name).toBe('Test Menu');
    expect(result.slug).toBe('test-menu');
  });

  it('should publish a menu successfully', async () => {
    const mockMenu = {
      id: '123',
      name: 'Test Menu',
      slug: 'test-menu',
      data: [{ id: '1', label: 'Test', url: '/test' }],
    };

    repository.findOne = vi.fn().mockResolvedValue(mockMenu);
    rabbitClient.publishJson = vi.fn().mockResolvedValue(undefined);

    const result = await service.publishMenu('123');

    expect(result.type).toBe('CmsMenuPublished@v1');
    expect(result.slug).toBe('test-menu');
    expect(result.name).toBe('Test Menu');
    expect(rabbitClient.publishJson).toHaveBeenCalled();
  });
});