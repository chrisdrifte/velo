import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenusService } from './menus.service';
import { Menu } from '../common/entities/menu.entity';
import { RABBIT_CLIENT } from './rabbit.tokens';
import { CreateMenuDto } from './dto/create-menu.dto';

describe('MenusService', () => {
  let service: MenusService;
  let repository: jest.Mocked<Repository<Menu>>;
  let rabbitClient: jest.Mocked<any>;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      delete: jest.fn(),
    };

    const mockRabbitClient = {
      publishJson: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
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
    repository = module.get(getRepositoryToken(Menu));
    rabbitClient = module.get(RABBIT_CLIENT);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createMenu', () => {
    it('should create a menu successfully', async () => {
      const dto: CreateMenuDto = {
        name: 'Header Menu',
        slug: 'header-menu',
        description: 'Main navigation',
        data: [{ id: 'home', label: 'Home', url: '/' }],
      };

      const savedMenu = {
        id: 'menu-id',
        ...dto,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      repository.create.mockReturnValue(savedMenu as any);
      repository.save.mockResolvedValue(savedMenu as any);

      const result = await service.createMenu(dto);

      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalled();
      expect(result.name).toBe(dto.name);
    });
  });

  describe('publishMenu', () => {
    it('should publish a menu and emit event', async () => {
      const menuId = 'menu-id';
      const menu = {
        id: menuId,
        name: 'Header Menu',
        slug: 'header-menu',
        data: [{ id: 'home', label: 'Home', url: '/' }],
      };

      repository.findOne.mockResolvedValue(menu as any);
      rabbitClient.publishJson.mockResolvedValue(undefined);

      const result = await service.publishMenu(menuId);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: menuId } });
      expect(rabbitClient.publishJson).toHaveBeenCalled();
      expect(result.type).toBe('CmsMenuPublished@v1');
      expect(result.slug).toBe(menu.slug);
    });
  });
});