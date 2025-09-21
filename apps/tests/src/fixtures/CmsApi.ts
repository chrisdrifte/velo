import type { APIRequestContext } from '@playwright/test';

export class CmsApi {
  constructor(
    private request: APIRequestContext,
    private base: string,
  ) {}

  async createPage(name: string, contentText: string) {
    const data = {
      name,
      data: {
        content: [
          {
            type: 'Heading',
            props: { children: contentText, id: 'hero' },
          },
        ],
        root: {},
      },
    };

    const res = await this.request.post(`${this.base}/pages`, {
      headers: { 'content-type': 'application/json' },
      data,
    });
    if (res.status() < 200 || res.status() >= 300) {
      throw new Error(
        `Failed to create page: HTTP ${res.status()} ${await res.text()}`,
      );
    }
    return res.json() as Promise<
      {
        id?: string;
      } & typeof data
    >;
  }

  async createPageRoute(language: string, path: string, pageId: string) {
    const data = {
      language,
      path,
      pageId,
    };

    const res = await this.request.post(`${this.base}/page-routes`, {
      headers: { 'content-type': 'application/json' },
      data,
    });
    if (res.status() < 200 || res.status() >= 300) {
      throw new Error(
        `Failed to create page: HTTP ${res.status()} ${await res.text()}`,
      );
    }
    return res.json() as Promise<
      {
        id?: string;
      } & typeof data
    >;
  }

  async createRedirect(
    language: string,
    path: string,
    url: string,
    httpCode: number,
  ) {
    const data = {
      language,
      path,
      url,
      httpCode,
    };

    const res = await this.request.post(`${this.base}/redirects`, {
      headers: { 'content-type': 'application/json' },
      data,
    });
    if (res.status() < 200 || res.status() >= 300) {
      throw new Error(
        `Failed to create page: HTTP ${res.status()} ${await res.text()}`,
      );
    }
    return res.json() as Promise<
      {
        id?: string;
      } & typeof data
    >;
  }
}
