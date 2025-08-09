import { Controller, Post, Body } from '@nestjs/common';
import { CreatePageDto } from './dto/create-page.dto';
import { PagesService } from './pages.service';
import { ApiBody } from '@nestjs/swagger';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  @ApiBody({
    required: true,
    type: CreatePageDto,
    examples: {
      sample: {
        summary: 'Minimal page',
        value: {
          name: 'Untitled',
          data: {
            content: [
              {
                props: { children: 'Hello, world', id: 'id' },
                type: 'HeadingBlock',
              },
            ],
            root: {},
          },
        },
      },
    },
  })
  createPage(@Body() body: CreatePageDto) {
    return this.pagesService.createPage(body.name, body.data);
  }
}
