import axios from 'axios';
import packageJson from '../../../package.json';
import { setupBasePath } from '../../helpers/setupBasePath';

describe('app', () => {
  setupBasePath('/storefront-api');

  describe('show version at root', () => {
    it('should return same version as package.json', async () => {
      const response = await axios.get('/');

      expect(response.status).toBe(200);
      expect(response.data.version).toBe(packageJson.version);
    });
  });
});
