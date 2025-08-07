import type { CreatePage } from '@velo/cms-api-dto';
import axios from 'axios';

describe('cms-api e2e', () => {
  describe('create a new page', () => {
    it('should get a success response from api', async () => {
      const body: CreatePage = {
        path: 'example/path',
      };

      const response = await axios.post('/edit-page/create', body);

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.id).toEqual(expect.any(String));
    });
  });
});
