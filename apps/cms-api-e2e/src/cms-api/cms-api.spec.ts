import type { CreatePage } from '@velo/cms-api-dto';
import axios from 'axios';
import packageJson from '../../package.json';

describe('cms-api e2e', () => {
  describe('show version at root', () => {
    it('should return same version as package.json', async () => {
      const response = await axios.get('/');

      expect(response.status).toBe(200);
      expect(response.data.version).toBe(packageJson.version);
    });
  });

  describe('create a new page', () => {
    it('should get a success response from api', async () => {
      const body: CreatePage = {
        name: 'Draft',
        data: {},
      };

      const response = await axios.post('/pages', body);

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.id).toEqual(expect.any(String));
    });
  });
});
