import { Injectable } from '@nestjs/common';
import packageJson from '../../package.json';

@Injectable()
export class AppService {
  getData() {
    return {
      app: 'cms-api',
      version: packageJson.version,
    };
  }
}
