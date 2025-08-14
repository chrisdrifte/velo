import axios from 'axios';

export function setupBasePath(basePath: string) {
  const host = process.env.HOST ?? 'dev.shopvelo.io';
  const port = process.env.PORT ?? '3000';

  axios.defaults.baseURL = `http://${host}:${port}${basePath}`;

  if (process.env.DEBUG_AXIOS) {
    axios.interceptors.request.use((request) => {
      console.log('Request', request.method, request.url);
      console.dir(request, { depth: null });
      return request;
    });

    axios.interceptors.response.use((response) => {
      console.log('Response', response.status, response.config.url);
      console.dir(response.data, { depth: null });
      return response;
    });
  }
}
