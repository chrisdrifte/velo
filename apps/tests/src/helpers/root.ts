import axios from 'axios';

export function rootUrl() {
  return axios.defaults.baseURL
    ? new URL(axios.defaults.baseURL).origin
    : undefined;
}
