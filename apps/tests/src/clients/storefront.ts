import axios from 'axios';
import { rootUrl } from '../helpers/root';

export const storefront = {
  async resolves(language: string, path: string): Promise<boolean> {
    const res = await axios.get(`${rootUrl()}/storefront-api/pages/resolve`, {
      // accept any status; instance already does validateStatus: () => true
      params: { language, path },
    });
    return res.status === 200;
  },

  async fetchPage(path: string) {
    // Do not follow redirects automatically to mirror the old fetch({ redirect: "manual" })
    return axios.get(new URL(path, rootUrl()).toString(), { maxRedirects: 0 });
  },
};
