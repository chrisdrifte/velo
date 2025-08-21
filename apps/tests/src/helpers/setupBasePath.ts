import axios from 'axios';

export function setupBaseUrl(baseUrl: string) {
  axios.defaults.baseURL = baseUrl;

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
