import axios from 'axios';
import packageJson from '../../../package.json';
import { setupBaseUrl } from '../../helpers/setupBasePath';

describe('app', async () => {
  setupBaseUrl('http://cms-api.velo.localhost');

  describe('show version at root', () => {
    it('should return same version as package.json', async () => {
      const response = await axios.get('/');

      expect(response.status).toBe(200);
      expect(response.data.version).toBe(packageJson.version);
    });
  });
});
