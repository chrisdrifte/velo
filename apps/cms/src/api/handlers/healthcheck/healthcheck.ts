import { get } from '../../client/get';
import { queryOptions } from '@tanstack/react-query';

export const healthcheck = () =>
  get('/')
    .then(() => true)
    .catch(() => false);

export const healthcheckQueryOptions = queryOptions({
  queryKey: ['cms-api', 'healthcheck'],
  queryFn: () => healthcheck(),
});
