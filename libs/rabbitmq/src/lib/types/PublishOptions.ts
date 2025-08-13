export type PublishOptions = {
  persistent?: boolean; // default true
  contentType?: string; // default application/json
  headers?: Record<string, unknown>;
  expiration?: string | number;
  messageId?: string;
};
