import axios from 'axios';
import { http } from '../clients/http';
import { rootUrl } from '../helpers/root';

export const cms = {
  async createPage(input: {
    name: string;
    data: unknown;
  }): Promise<{ id: string }> {
    const res = await axios.post(`${rootUrl()}/cms-api/pages`, input, {
      headers: { 'content-type': 'application/json' },
    });
    http.ensureStatus(res, 201, 'Create CMS page');

    let id: string | undefined =
      res.data &&
      typeof res.data === 'object' &&
      typeof (res.data as any).id === 'string'
        ? (res.data as any).id
        : undefined;

    if (!id) {
      const loc = res.headers['location'] ?? res.headers['Location'];
      if (loc && typeof loc === 'string') id = loc.split('/').pop();
    }
    if (!id)
      throw new Error(
        'CMS createPage: missing id (expected JSON {id} or Location header).'
      );
    return { id };
  },

  async createRoute(input: {
    language: string;
    path: string;
    pageId: string;
  }): Promise<void> {
    const res = await axios.post(`${rootUrl()}/cms-api/page-routes`, input, {
      headers: { 'content-type': 'application/json' },
    });
    http.ensureStatus(res, 201, 'Create CMS route');
  },

  async publishPage(pageId: string): Promise<void> {
    const res = await axios.post(
      `${rootUrl()}/cms-api/pages/${pageId}/publish`
    );
    http.ensureStatus(res, 201, 'Publish CMS page');
  },
};
