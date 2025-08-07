import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getData() {
    return {
      content: [
        {
          props: { children: 'Hello, world', id: 'id' },
          type: 'HeadingBlock',
        },
      ],
      root: {},
    };
  }
}
