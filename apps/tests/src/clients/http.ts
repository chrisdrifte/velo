import { AxiosResponse } from 'axios';

function previewBody(res: AxiosResponse): string {
  try {
    if (typeof res.data === 'string') {
      return res.data.length > 500
        ? res.data.slice(0, 500) + '…[truncated]'
        : res.data;
    }
    return JSON.stringify(res.data).slice(0, 500);
  } catch {
    return '';
  }
}

function ensureStatus(res: AxiosResponse, expected: number, ctx: string) {
  if (res.status !== expected) {
    const body = previewBody(res);
    throw new Error(
      `${ctx}: expected ${expected}, got ${res.status}. Body: ${body}`
    );
  }
}

export const http = {
  ensureStatus,
};
