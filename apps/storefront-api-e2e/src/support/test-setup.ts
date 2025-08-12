import axios from 'axios';

const host = process.env.HOST ?? 'dev.shopvelo.io';
const port = process.env.PORT ?? '3000';
const basePath = process.env.BASE_PATH ?? '/storefront-api';
axios.defaults.baseURL = `http://${host}:${port}${basePath}`;
console.info(`🔧 Configured axios baseURL ${axios.defaults.baseURL}...`);
