import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PagesService } from './pages.service';
import { InsertPagesDto } from './dto/insert-pages.dto';

@ApiTags('pages')
@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  @HttpCode(200)
  @ApiBody({ type: InsertPagesDto })
  @ApiOkResponse({
    description: 'Inserted versioned rows into storefront_pages',
    schema: {
      type: 'object',
      properties: {
        inserted: { type: 'integer', example: 1 },
        skipped: { type: 'integer', example: 0 },
      },
      required: ['inserted', 'skipped'],
      additionalProperties: false,
    },
  })
  insert(@Body() body: InsertPagesDto) {
    return this.pagesService.insertFromEvent(body);
  }

  @Get('resolve')
  @ApiQuery({ name: 'language', example: 'en-GB' })
  @ApiQuery({ name: 'path', example: '/About' })
  resolve(@Query('language') language: string, @Query('path') path: string) {
    return this.pagesService.resolveLatest(language, path);
  }

  @Get('sitemap/:language')
  @ApiParam({ name: 'language', example: 'en-GB' })
  sitemap(@Param('language') language: string) {
    return this.pagesService.listCanonical(language);
  }
}
