import type { APIRequestContext } from '@playwright/test';

export class DamApi {
  constructor(
    private request: APIRequestContext,
    private base: string,
  ) {}

  async createImage(imageAsset: {
    language: string;
    file: {
      name: string;
      mimeType: string;
      buffer: Buffer<ArrayBuffer>;
    };
  }) {
    const multipart = new FormData();

    multipart.append(
      'file',
      new Blob([imageAsset.file.buffer], { type: imageAsset.file.mimeType }),
      imageAsset.file.name,
    );

    multipart.append('language', imageAsset.language);

    const res = await this.request.post(`${this.base}/assets`, {
      multipart,
    });
    return res.json();
  }
}
