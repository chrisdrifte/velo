import { Injectable } from '@nestjs/common';
import packageJson from '../../package.json';

@Injectable()
export class AppService {
  getData() {
    return {
      version: packageJson['version'],
    };
  }
}
