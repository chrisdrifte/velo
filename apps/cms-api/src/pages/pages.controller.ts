import { Controller, Post } from '@nestjs/common';

import type { ResponseCreated } from '@velo/cms-api-dto';
import { randomUUID } from 'crypto';

@Controller('pages')
export class PagesController {
  @Post('create')
  createPage(): ResponseCreated {
    return {
      success: true,
      id: randomUUID(),
    };
  }
}
