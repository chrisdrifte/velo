import { Controller, Post, Body } from '@nestjs/common';
import { CreatePageDto } from './dto/create-page.dto';
import { PagesService } from './pages.service';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  createPage(@Body() body: CreatePageDto) {
    return this.pagesService.createPage(body.name, body.data);
  }
}
